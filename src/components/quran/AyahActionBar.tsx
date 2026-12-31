'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Copy,
  Heart,
  Share2,
  Bookmark,
  Check,
  BookOpen,
  MoreHorizontal,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import { AyahAudioPlayer } from './AyahAudioPlayer'
import { TafsirView } from './TafsirView'
import { QURAN_TRANSLATIONS } from '@/types/quran.types'
import type {
  QuranReciterId,
  QuranTranslationId,
  QuranFavoriteData,
  BookmarkData,
} from '@/types/quran.types'

interface AyahActionsProps {
  surahNumber: number
  surahName: string
  ayahNumber: number
  globalNumber: number
  arabicText: string
  translationText: string
  /** Translation the text came from. Saved with favorites and added to copy/share. */
  translationId?: QuranTranslationId
  reciter: QuranReciterId
  isFavorited: (ayahNumber: number) => boolean
  addFavorite: (data: QuranFavoriteData) => Promise<boolean>
  removeFavorite: (ayahNumber: number) => Promise<boolean>
  getBookmark: (surahNumber: number) => BookmarkData | undefined
  getLatestBookmark?: (surahNumber: number) => BookmarkData | undefined
  saveBookmark: (surahNumber: number, ayahNumber: number) => Promise<boolean>
  deleteBookmark: (surahNumber: number) => Promise<boolean>
}

// Shared visual treatment for every control in the action group: a ghost icon
// toggle with a 44x44 touch target. Matches AyahAudioPlayer so the whole group
// reads as one coherent set rather than a row of outline pills.
const targetClasses = 'min-h-11 min-w-11'

export function AyahActionBar({
  surahNumber,
  surahName,
  ayahNumber,
  globalNumber,
  arabicText,
  translationText,
  translationId = 'en.asad',
  reciter,
  isFavorited,
  addFavorite,
  removeFavorite,
  getBookmark,
  getLatestBookmark,
  saveBookmark,
  deleteBookmark,
}: AyahActionsProps) {
  const [copied, setCopied] = useState(false)
  const [tafsirOpen, setTafsirOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [notice, setNotice] = useState<{ text: string; undo?: () => void } | null>(null)
  const isDesktop = useIsDesktop()

  // Notices clear themselves after 5s.
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  const showNotice = (text: string, undo?: () => void) => setNotice({ text, undo })
  const translatorName =
    QURAN_TRANSLATIONS.find((t) => t.id === translationId)?.name ?? translationId

  const isFav = isFavorited(globalNumber)

  // Check if this specific ayah is bookmarked
  const bookmark = getBookmark(surahNumber)
  const isBookmarked = bookmark?.ayah_number === ayahNumber

  // --- Handlers: logic preserved verbatim from AyahActions ---

  const handleCopy = async () => {
    const textToCopy = `${arabicText}\n\n${translationText}\n\n— Quran ${surahNumber}:${ayahNumber} (${surahName})`

    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleFavorite = async () => {
    if (isFav) {
      await removeFavorite(globalNumber)
    } else {
      await addFavorite({
        ayahNumber: globalNumber,
        numberInSurah: ayahNumber,
        surahNumber,
        surahName,
        arabicText,
        translationText,
        translationId,
      })
    }
  }

  const handleBookmark = async () => {
    if (isBookmarked) {
      // Remove bookmark if clicking on the currently bookmarked ayah
      await deleteBookmark(surahNumber)
    } else {
      // One bookmark per surah: tell the reader when it replaces an older one.
      const previous = (getLatestBookmark ?? getBookmark)(surahNumber)?.ayah_number
      const saved = await saveBookmark(surahNumber, ayahNumber)
      if (saved && previous) {
        showNotice(`Bookmark moved from ayah ${previous} to ${ayahNumber}.`, () => {
          setNotice(null)
          void saveBookmark(surahNumber, previous)
        })
      }
    }
  }

  const handleShare = async () => {
    const shareData = {
      title: `Quran ${surahNumber}:${ayahNumber}`,
      text: `${arabicText}\n\n${translationText}\n\nTranslation: ${translatorName}`,
      url: `${window.location.origin}/quran/${surahNumber}?ayah=${ayahNumber}`,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (err) {
        console.error('Share failed:', err)
      }
    } else {
      // Fallback: copy link
      try {
        await navigator.clipboard.writeText(shareData.url)
        showNotice('Link copied.')
      } catch (err) {
        console.error('Copy link failed:', err)
        showNotice('Copy failed. Select the text and copy it by hand.')
      }
    }
  }

  const openTafsir = () => setTafsirOpen(true)

  // --- Accessible labels; toggle actions reflect their current state ---
  const favoriteLabel = isFav ? 'Favorited' : 'Favorite'
  const copyLabel = copied ? 'Copied' : 'Copy ayah'
  const tafsirLabel = 'Read tafsir'
  const shareLabel = 'Share ayah'

  // Inline: Play (labelled, see AyahAudioPlayer) and Save. Everything else lives in More.
  const bookmarkButton = (
    <Button
      type="button"
      variant="ghost"
      onClick={handleBookmark}
      className={cn(targetClasses, 'gap-2 px-3', isBookmarked && 'text-primary')}
      aria-pressed={isBookmarked}
    >
      <Bookmark
        className={cn('h-4 w-4 transition-transform duration-150', isBookmarked && 'scale-105 fill-current motion-reduce:scale-100')}
        aria-hidden="true"
      />
      <span>{isBookmarked ? 'Saved' : 'Save'}</span>
    </Button>
  )
  // Overflow actions. `keepOpen` keeps the menu up so toggle feedback (Favorited, Copied) stays visible.
  const moreItems = [
    { key: 'favorite', Icon: Heart, label: favoriteLabel, run: handleFavorite, keepOpen: true, active: isFav },
    { key: 'copy', Icon: copied ? Check : Copy, label: copyLabel, run: handleCopy, keepOpen: true, active: false },
    { key: 'tafsir', Icon: BookOpen, label: tafsirLabel, run: openTafsir, keepOpen: false, active: false },
    { key: 'share', Icon: Share2, label: shareLabel, run: handleShare, keepOpen: false, active: false },
  ]
  return (
    <div className="border-t pt-4">
    <div className="flex items-center gap-1">
      <AyahAudioPlayer globalAyahNumber={globalNumber} reciter={reciter} showLabel />
      {bookmarkButton}
      {isDesktop ? (
        <DropdownMenu open={moreOpen} onOpenChange={setMoreOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(targetClasses)}
              title="More actions"
              aria-label="More actions"
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {moreItems.map(({ key, Icon, label, run, keepOpen, active }) => (
              <DropdownMenuItem
                key={key}
                onSelect={(e) => {
                  if (keepOpen) e.preventDefault()
                  run()
                }}
              >
                <Icon className={cn('h-4 w-4', active && 'fill-current text-primary')} aria-hidden="true" />
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMoreOpen(true)}
            className={cn(targetClasses)}
            title="More actions"
            aria-label="More actions"
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </Button>
          <SheetContent side="bottom" className="pb-8">
            <SheetHeader>
              <SheetTitle>More actions</SheetTitle>
              <SheetDescription>
                Actions for ayah {surahNumber}:{ayahNumber}
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-col px-4">
              {moreItems.map(({ key, Icon, label, run, keepOpen, active }) => (
                <Button
                  key={key}
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    if (!keepOpen) setMoreOpen(false)
                    run()
                  }}
                  className={cn('min-h-11 justify-start gap-3', active && 'text-primary')}
                >
                  <Icon className={cn('h-4 w-4', active && 'fill-current')} aria-hidden="true" />
                  {label}
                </Button>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      )}
      {/* Only mount TafsirView when opened to avoid per-ayah API calls */}
      {tafsirOpen && (
        <TafsirView
          open={tafsirOpen}
          onOpenChange={setTafsirOpen}
          surahNumber={surahNumber}
          surahName={surahName}
          ayahNumber={ayahNumber}
        />
      )}
    </div>
      <p role="status" aria-live="polite" className={notice ? 'mt-2 flex items-center gap-3 type-caption text-text-secondary' : 'sr-only'}>
        {notice?.text}
        {notice?.undo && (
          <button
            type="button"
            onClick={notice.undo}
            className="min-h-11 px-2 font-semibold text-primary underline"
          >
            Undo
          </button>
        )}
      </p>
    </div>
  )
}

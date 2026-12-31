'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { SelectionSheet } from '@/components/ui/selection-sheet'
import { useTafsir } from '@/hooks/useTafsir'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import type { TafsirResource } from '@/types/quran.types'

interface TafsirViewProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  surahNumber: number
  surahName: string
  ayahNumber: number
}

/**
 * Groups tafsirs by language with English first
 */
function groupTafsirsByLanguage(tafsirs: TafsirResource[]) {
  const grouped = new Map<string, TafsirResource[]>()

  tafsirs.forEach((tafsir) => {
    const lang = tafsir.language_name
    if (!grouped.has(lang)) {
      grouped.set(lang, [])
    }
    grouped.get(lang)!.push(tafsir)
  })

  // Sort languages: English first, then alphabetically
  const sortedLanguages = Array.from(grouped.keys()).sort((a, b) => {
    if (a === 'english') return -1
    if (b === 'english') return 1
    return a.localeCompare(b)
  })

  return sortedLanguages.map((lang) => ({
    language: lang,
    tafsirs: grouped.get(lang)!,
  }))
}

export function TafsirView({
  open,
  onOpenChange,
  surahNumber,
  surahName,
  ayahNumber,
}: TafsirViewProps) {
  const isDesktop = useIsDesktop()

  const {
    tafsirs,
    tafsirLoading,
    tafsirError,
    selectedTafsirId,
    setSelectedTafsirId,
    tafsirContent,
    contentLoading,
    contentError,
    fetchTafsirContent,
    clearContent,
    syncFromStorage,
  } = useTafsir()

  // Sync tafsir selection from sessionStorage when the view opens
  // This ensures the selection is consistent across all ayah views
  useEffect(() => {
    if (open) {
      syncFromStorage()
    }
  }, [open, syncFromStorage])

  // Fetch tafsir content when the view opens or tafsir selection changes
  useEffect(() => {
    if (open) {
      fetchTafsirContent(surahNumber, ayahNumber)
    } else {
      clearContent()
    }
  }, [open, selectedTafsirId, surahNumber, ayahNumber, fetchTafsirContent, clearContent])

  // Group tafsirs by language
  const groupedTafsirs = useMemo(() => {
    if (!tafsirs.length) return []
    return groupTafsirsByLanguage(tafsirs)
  }, [tafsirs])

  // Get current tafsir name for display
  const title = `Tafsir: ${surahName} ${surahNumber}:${ayahNumber}`

  // Shared inner body used by both the desktop Dialog and mobile Sheet
  const body = (
    <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 pb-4 md:px-0 md:pb-0">
      {/* Tafsir Selector */}
      <div className="space-y-2">
        <SelectionSheet
          label="Select Tafsir"
          value={selectedTafsirId.toString()}
          onValueChange={(value) => setSelectedTafsirId(parseInt(value))}
          disabled={tafsirLoading}
          searchable
          searchPlaceholder="Search tafsir sources…"
          emptyText="No tafsir sources found"
          description="Choose a commentary source. Search by title, author, or language."
          options={groupedTafsirs.flatMap((group) =>
            group.tafsirs.map((tafsir) => ({
              value: tafsir.id.toString(),
              title: tafsir.name,
              subtitle: `${tafsir.author_name} · ${group.language}`,
              searchText: `${tafsir.author_name} ${group.language}`,
            }))
          )}
        />
        {tafsirError && (
          <p role="alert" className="type-caption text-destructive">
            Tafsir sources could not be loaded. Try again shortly.
          </p>
        )}
      </div>

      {/* Tafsir Content */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-grouped border border-border-subtle bg-surface-grouped p-4">
        {contentLoading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Loading tafsir...</p>
          </div>
        ) : contentError ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center space-y-3">
            <p className="text-muted-foreground font-medium">
              Tafsir Unavailable
            </p>
            <p className="text-sm text-muted-foreground max-w-md">
              This tafsir is not available for this ayah. Please select a different tafsir above.
            </p>
            <p className="type-caption text-muted-foreground/70">
              Try: Ibn Kathir (default), Ma&apos;arif al-Qur&apos;an, or Tafsir Muyassar
            </p>
          </div>
        ) : tafsirContent ? (
          <div
            className="tafsir-content text-sm"
            dangerouslySetInnerHTML={{ __html: tafsirContent.text }}
          />
        ) : (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">
              Select a tafsir to view commentary
            </p>
          </div>
        )}
      </div>
    </div>
  )

  // Desktop: centered Dialog
  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              Commentary and explanation of the ayah
            </DialogDescription>
          </DialogHeader>
          {body}
        </DialogContent>
      </Dialog>
    )
  }

  // Mobile: bottom Sheet
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[85dvh] overflow-hidden flex flex-col"
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>
            Commentary and explanation of the ayah
          </SheetDescription>
        </SheetHeader>
        {body}
      </SheetContent>
    </Sheet>
  )
}

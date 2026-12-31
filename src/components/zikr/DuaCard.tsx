'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Dua } from '@/types/zikr.types'

interface DuaCardProps {
  dua: Dua
}

export function DuaCard({ dua }: DuaCardProps) {
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)

  const handleCopy = async () => {
    const text = `${dua.arabic}\n\n${dua.transliteration}\n\n${dua.translation}\n\nReference: ${dua.reference}`
    
    try {
      await navigator.clipboard.writeText(text)
      setCopyFailed(false)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
      setCopyFailed(true)
      setTimeout(() => setCopyFailed(false), 2000)
    }
  }

  return (
    <Card variant="grouped" className="h-full gap-0 py-0">
      <CardContent className="flex-1 space-y-4 py-5">
        {/* Arabic Text */}
        <div className="flex items-start gap-2">
          <p
            className="type-arabic flex-1 text-text-primary"
            dir="rtl"
            lang="ar"
          >
            {dua.arabic}
          </p>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="-mr-2 -mt-2 min-w-touch shrink-0"
            aria-label="Copy dua"
          >
            {copied ? (
              <Check className="size-4 text-success" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
          </Button>
          <span className="sr-only" role="status">
            {copied ? 'Dua copied' : copyFailed ? 'Copy failed' : ''}
          </span>
        </div>
        {copyFailed && <p className="type-caption text-destructive">Copy failed</p>}

        {/* Transliteration */}
        <div>
          <p className="type-body-secondary font-medium italic text-text-primary">
            {dua.transliteration}
          </p>
        </div>

        {/* Translation */}
        <div>
          <p className="type-body-secondary text-text-secondary">
            {dua.translation}
          </p>
        </div>

        {/* Reference */}
        <div className="border-t border-border-subtle pt-3">
          <p className="type-caption text-text-secondary">
            <span className="font-medium">Reference:</span> {dua.reference}
            {dua.grading && (
              <>
                {' · '}
                <span className="font-medium">Grading:</span> {dua.grading}
              </>
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

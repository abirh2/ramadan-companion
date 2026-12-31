import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface RemovedNoticeProps {
  label: string
  onUndo: () => void
}

/** Shown in place of a favorite during its undo window. */
export function RemovedNotice({ label, onUndo }: RemovedNoticeProps) {
  return (
    <Card variant="grouped" className="gap-0 py-0">
      <CardContent className="flex items-center justify-between gap-3 p-4" role="status">
        <p className="type-body-secondary text-text-secondary">{label} removed from favorites.</p>
        <Button variant="outline" size="sm" onClick={onUndo}>
          Undo
        </Button>
      </CardContent>
    </Card>
  )
}

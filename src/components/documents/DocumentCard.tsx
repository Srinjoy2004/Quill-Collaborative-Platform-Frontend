import { FileText, Link2, MoreHorizontal, SquareArrowOutUpRight, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { RoleBadge } from '@/components/ui/RoleBadge'
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui/Dropdown'
import { copyToClipboard, formatRelativeTime } from '@/lib/utils'
import type { DocumentSummary } from '@/types'

interface DocumentCardProps {
  doc: DocumentSummary
  onDelete: (doc: DocumentSummary) => void
}

export function DocumentCard({ doc, onDelete }: DocumentCardProps) {
  const navigate = useNavigate()

  const handleCopyLink = async () => {
    try {
      await copyToClipboard(`${window.location.origin}/d/${doc.id}`)
      toast.success('Document link copied')
    } catch {
      toast.error('Could not copy the link')
    }
  }

  return (
    <div className="group relative rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md">
      <Link to={`/d/${doc.id}`} className="block p-5 pr-14">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <FileText className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold text-slate-900">{doc.title}</h3>
            <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-slate-500">
              {doc.previewText?.trim() || 'No content yet. Open the document to start writing.'}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs text-slate-400">
            Edited {formatRelativeTime(doc.updatedAt)}
          </span>
          <RoleBadge role={doc.role} />
        </div>
      </Link>

      <div className="absolute right-3 top-3 opacity-60 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        <Dropdown
          trigger={<MoreHorizontal className="h-4 w-4" />}
          triggerClassName="h-8 w-8 bg-white/80"
          triggerLabel={`Actions for ${doc.title}`}
        >
          {(close) => (
            <>
              <DropdownItem
                onClick={() => {
                  close()
                  navigate(`/d/${doc.id}`)
                }}
              >
                <SquareArrowOutUpRight className="h-4 w-4" />
                Open document
              </DropdownItem>
              <DropdownItem
                onClick={() => {
                  close()
                  void handleCopyLink()
                }}
              >
                <Link2 className="h-4 w-4" />
                Copy link
              </DropdownItem>
              {doc.role === 'owner' && (
                <>
                  <DropdownSeparator />
                  <DropdownItem
                    destructive
                    onClick={() => {
                      close()
                      onDelete(doc)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </DropdownItem>
                </>
              )}
            </>
          )}
        </Dropdown>
      </div>
    </div>
  )
}

export function DocumentCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex animate-pulse items-start gap-3">
        <div className="h-10 w-10 rounded-lg bg-slate-100" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-2/3 rounded bg-slate-100" />
          <div className="h-3 w-full rounded bg-slate-100" />
          <div className="h-3 w-4/5 rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-4 flex animate-pulse items-center justify-between border-t border-slate-100 pt-3">
        <div className="h-3 w-24 rounded bg-slate-100" />
        <div className="h-4 w-14 rounded-full bg-slate-100" />
      </div>
    </div>
  )
}

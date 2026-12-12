import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Editor } from '@tiptap/react'
import DOMPurify from 'dompurify'
import {
  Clock3,
  Eye,
  History,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react'
import { createPortal } from 'react-dom'
import { toast } from 'sonner'

import { versionsApi } from '@/api/versions'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Dialog } from '@/components/ui/Dialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { getErrorMessage } from '@/lib/api'
import { queryKeys } from '@/lib/queryClient'
import { formatDateTime } from '@/lib/utils'
import type { DocumentDetail, VersionSummary } from '@/types'

interface HistoryPanelProps {
  docId: string
  open: boolean
  onClose: () => void
  canEdit: boolean
  canManage: boolean
  currentUserId: string
  editor: Editor | null
}

function defaultVersionName(): string {
  return `Version — ${formatDateTime(new Date())}`
}

export function HistoryPanel({
  docId,
  open,
  onClose,
  canEdit,
  canManage,
  currentUserId,
  editor,
}: HistoryPanelProps) {
  const queryClient = useQueryClient()

  const [createOpen, setCreateOpen] = useState(false)
  const [versionName, setVersionName] = useState('')
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [restoreTarget, setRestoreTarget] = useState<VersionSummary | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<VersionSummary | null>(null)

  const versionsQuery = useQuery({
    queryKey: queryKeys.versions(docId),
    queryFn: () => versionsApi.list(docId),
    enabled: open,
  })

  const previewQuery = useQuery({
    queryKey: queryKeys.version(docId, previewId ?? ''),
    queryFn: () => versionsApi.get(docId, previewId as string),
    enabled: open && Boolean(previewId),
  })

  const createMutation = useMutation({
    mutationFn: () => {
      if (!editor) throw new Error('The editor is still loading')
      return versionsApi.create(docId, {
        name: versionName.trim() || defaultVersionName(),
        previewHtml: editor.getHTML(),
        previewText: editor.getText().slice(0, 2000),
        contentJSON: editor.getJSON(),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.versions(docId) })
      setCreateOpen(false)
      toast.success('Version saved')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not save this version')),
  })

  const restoreMutation = useMutation({
    mutationFn: async (versionId: string) => {
      if (!editor) throw new Error('The editor is still loading')

      // The server validates access and returns the stored content. Applying it
      // inside the collaborative editor is a normal Yjs transaction, so every
      // connected peer converges and the change is persisted like any edit.
      const result = await versionsApi.restore(docId, versionId)
      const content = result.version.contentJSON ?? result.version.previewHtml
      if (!content) throw new Error('This version has no restorable content')

      editor.commands.setContent(content as never, true)
      return result
    },
    onSuccess: ({ doc, version }) => {
      queryClient.setQueryData<DocumentDetail>(queryKeys.doc(docId), (current) =>
        current ? { ...current, ...doc } : current,
      )
      queryClient.invalidateQueries({ queryKey: ['docs'], refetchType: 'none' })
      setRestoreTarget(null)
      setPreviewId(null)
      toast.success(`Restored “${version.name}”`)
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not restore this version')),
  })

  const deleteMutation = useMutation({
    mutationFn: (versionId: string) => versionsApi.remove(docId, versionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.versions(docId) })
      setDeleteTarget(null)
      toast.success('Version deleted')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not delete this version')),
  })

  const hasNestedDialog =
    createOpen || Boolean(previewId) || Boolean(restoreTarget) || Boolean(deleteTarget)

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !hasNestedDialog) onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose, hasNestedDialog])

  const handleClose = () => {
    setCreateOpen(false)
    setPreviewId(null)
    setRestoreTarget(null)
    setDeleteTarget(null)
    onClose()
  }

  const openCreateDialog = () => {
    setVersionName(defaultVersionName())
    setCreateOpen(true)
  }

  const versions = versionsQuery.data ?? []
  const safePreviewHtml = useMemo(
    () => DOMPurify.sanitize(previewQuery.data?.previewHtml ?? ''),
    [previewQuery.data],
  )

  if (!open) return null

  return createPortal(
    <>
      <div className="fixed inset-0 z-40">
        <div
          className="animate-fade-in absolute inset-0 bg-slate-900/30 backdrop-blur-[1px]"
          onClick={handleClose}
          aria-hidden="true"
        />
        <aside
          className="animate-slide-in absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl"
          aria-label="Version history"
        >
          <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Version history</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Snapshots you can preview or restore at any time.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close version history"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="border-b border-slate-100 px-5 py-3">
            <Button
              className="w-full"
              onClick={openCreateDialog}
              disabled={!canEdit || !editor}
              title={!canEdit ? 'Only editors can save versions' : undefined}
            >
              <Plus className="h-4 w-4" />
              Save current version
            </Button>
            {!canEdit && (
              <p className="mt-2 text-center text-xs text-slate-400">
                You need edit access to save versions.
              </p>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            {versionsQuery.isPending && (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-xl border border-slate-200 p-4"
                  >
                    <div className="h-3.5 w-1/2 rounded bg-slate-100" />
                    <div className="mt-2 h-2.5 w-2/3 rounded bg-slate-100" />
                    <div className="mt-2 h-2.5 w-full rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            )}

            {versionsQuery.isError && (
              <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-500">
                {getErrorMessage(versionsQuery.error, 'Could not load versions.')}{' '}
                <button
                  type="button"
                  onClick={() => versionsQuery.refetch()}
                  className="font-medium text-brand-600 hover:underline"
                >
                  Retry
                </button>
              </div>
            )}

            {!versionsQuery.isPending && !versionsQuery.isError && versions.length === 0 && (
              <EmptyState
                icon={<History className="h-6 w-6" />}
                title="No versions yet"
                description="Save a named snapshot before big edits. You can preview or restore it later."
                className="border-slate-200 bg-slate-50/60 py-12"
              />
            )}

            {versions.length > 0 && (
              <ul className="space-y-3">
                {versions.map((version) => (
                  <li key={version.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Clock3 className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {version.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {version.createdBy.name} · {formatDateTime(version.createdAt)}
                        </p>
                        {version.previewText && (
                          <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
                            {version.previewText}
                          </p>
                        )}
                        <div className="mt-3 flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setPreviewId(version.id)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Preview
                          </Button>
                          {canEdit && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setRestoreTarget(version)}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restore
                            </Button>
                          )}
                          {(canManage || version.createdBy.id === currentUserId) && (
                            <Button
                              size="iconSm"
                              variant="dangerGhost"
                              className="ml-auto"
                              onClick={() => setDeleteTarget(version)}
                              title="Delete version"
                              aria-label={`Delete version ${version.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>

      <Dialog
        open={createOpen}
        onClose={() => {
          if (!createMutation.isPending) setCreateOpen(false)
        }}
        title="Save a version"
        description="Capture the current state so you can preview or restore it later."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setCreateOpen(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending}
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save version
            </Button>
          </>
        }
      >
        <label className="text-sm font-medium text-slate-700" htmlFor="version-name">
          Version name
        </label>
        <Input
          id="version-name"
          value={versionName}
          onChange={(event) => setVersionName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !createMutation.isPending) createMutation.mutate()
          }}
          placeholder="e.g. Before the launch rewrite"
          className="mt-1.5"
          autoFocus
          maxLength={120}
        />
      </Dialog>

      <Dialog
        open={Boolean(previewId)}
        onClose={() => setPreviewId(null)}
        title={previewQuery.data?.name ?? 'Version preview'}
        description={
          previewQuery.data
            ? `${previewQuery.data.createdBy.name} · ${formatDateTime(previewQuery.data.createdAt)}`
            : 'Loading this version…'
        }
        className="sm:max-w-2xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPreviewId(null)}>
              Close
            </Button>
            {canEdit && previewQuery.data && (
              <Button
                onClick={() => {
                  if (previewQuery.data) setRestoreTarget(previewQuery.data)
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Restore this version
              </Button>
            )}
          </>
        }
      >
        {previewQuery.isPending && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
          </div>
        )}

        {previewQuery.isError && (
          <p className="py-8 text-center text-sm text-slate-500">
            {getErrorMessage(previewQuery.error, 'Could not load this version.')}
          </p>
        )}

        {previewQuery.data && (
          safePreviewHtml ? (
            <div
              className="tiptap version-preview"
              dangerouslySetInnerHTML={{ __html: safePreviewHtml }}
            />
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">
              No preview is available for this version.
            </p>
          )
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title="Restore this version?"
        message={`The current content will be replaced with “${restoreTarget?.name ?? ''}” for everyone editing this document. The current content is not saved automatically.`}
        confirmLabel="Restore version"
        loading={restoreMutation.isPending}
        onClose={() => {
          if (!restoreMutation.isPending) setRestoreTarget(null)
        }}
        onConfirm={() => {
          if (restoreTarget) restoreMutation.mutate(restoreTarget.id)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this version?"
        message={`“${deleteTarget?.name ?? ''}” will be permanently removed from the history.`}
        confirmLabel="Delete version"
        destructive
        loading={deleteMutation.isPending}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteTarget(null)
        }}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id)
        }}
      />
    </>,
    document.body,
  )
}

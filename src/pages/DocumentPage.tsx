import { useCallback, useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Editor } from '@tiptap/react'
import {
  ArrowLeft,
  CloudOff,
  FileWarning,
  History,
  Link2,
  Loader2,
  Lock,
  MoreHorizontal,
  RotateCw,
  Share2,
  Trash2,
} from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { docsApi } from '@/api/docs'
import { ConnectionBadge } from '@/components/editor/ConnectionBadge'
import { DocumentEditor } from '@/components/editor/DocumentEditor'
import { EditorSkeleton } from '@/components/editor/EditorSkeleton'
import { ExportMenu } from '@/components/editor/ExportMenu'
import { HistoryPanel } from '@/components/editor/HistoryPanel'
import { PresenceBar } from '@/components/editor/PresenceBar'
import { ShareModal } from '@/components/editor/ShareModal'
import { AppHeader } from '@/components/layout/AppHeader'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui/Dropdown'
import { Logo } from '@/components/ui/Logo'
import { RoleBadge } from '@/components/ui/RoleBadge'
import { useAuth } from '@/context/AuthContext'
import { useCollabSession } from '@/hooks/useCollabSession'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { ApiError, getErrorMessage } from '@/lib/api'
import { queryKeys } from '@/lib/queryClient'
import { copyToClipboard } from '@/lib/utils'
import type { DocumentDetail, User } from '@/types'

function DocumentError({ error }: { error: unknown }) {
  const navigate = useNavigate()
  const status = error instanceof ApiError ? error.status : 0

  const title =
    status === 404
      ? 'Document not found'
      : status === 403
        ? 'You do not have access'
        : 'Could not open this document'

  const description =
    status === 404
      ? 'It may have been deleted, or the link might be incorrect.'
      : status === 403
        ? 'Ask the owner to invite you, then try again.'
        : getErrorMessage(error, 'Check your connection and try again.')

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <AppHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <FileWarning className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-semibold text-slate-900">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">{description}</p>
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="secondary" onClick={() => window.location.reload()}>
              <RotateCw className="h-4 w-4" />
              Retry
            </Button>
            <Button onClick={() => navigate('/')}>Back to documents</Button>
          </div>
        </div>
      </main>
    </div>
  )
}

function ConnectingSheet() {
  return (
    <main className="flex-1 px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-[900px]">
        <div className="min-h-[65vh] animate-pulse rounded-xl bg-white px-5 py-9 shadow-sm ring-1 ring-slate-200 sm:px-12 sm:py-14">
          <div className="space-y-4">
            <div className="h-7 w-1/2 rounded bg-slate-100" />
            <div className="h-3.5 w-full rounded bg-slate-100" />
            <div className="h-3.5 w-11/12 rounded bg-slate-100" />
            <div className="h-3.5 w-4/5 rounded bg-slate-100" />
            <div className="h-3.5 w-full rounded bg-slate-100" />
          </div>
        </div>
        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Setting up real-time collaboration…
        </p>
      </div>
    </main>
  )
}

function DocumentWorkspace({ doc, user }: { doc: DocumentDetail; user: User }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const online = useOnlineStatus()
  const { session, error: sessionError } = useCollabSession(doc.id, user)

  const [title, setTitle] = useState(doc.title)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const previewTimer = useRef<number | null>(null)

  const canEdit = doc.role === 'owner' || doc.role === 'editor'
  const canManage = doc.role === 'owner'

  useEffect(() => {
    setTitle(doc.title)
  }, [doc.id, doc.title])

  useEffect(
    () => () => {
      if (previewTimer.current) window.clearTimeout(previewTimer.current)
    },
    [],
  )

  const titleMutation = useMutation({
    mutationFn: (nextTitle: string) => docsApi.update(doc.id, { title: nextTitle }),
    onSuccess: (updated) => {
      queryClient.setQueryData<DocumentDetail>(queryKeys.doc(doc.id), (current) =>
        current ? { ...current, ...updated, members: current.members } : current,
      )
      queryClient.invalidateQueries({ queryKey: ['docs'], refetchType: 'none' })
    },
    onError: (error) => {
      setTitle(doc.title)
      toast.error(getErrorMessage(error, 'Could not rename the document'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => docsApi.remove(doc.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['docs'] })
      queryClient.removeQueries({ queryKey: queryKeys.doc(doc.id) })
      toast.success('Document deleted')
      navigate('/', { replace: true })
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not delete the document')),
  })

  const commitTitle = () => {
    if (!canEdit) return
    const next = title.trim()
    if (!next) {
      setTitle(doc.title)
      return
    }
    if (next === doc.title) {
      setTitle(next)
      return
    }
    titleMutation.mutate(next)
  }

  const handleEditorReady = useCallback((instance: Editor | null) => {
    setEditor(instance)
  }, [])

  const handleEditorUpdate = useCallback(
    (instance: Editor) => {
      if (!canEdit) return
      if (previewTimer.current) window.clearTimeout(previewTimer.current)
      previewTimer.current = window.setTimeout(() => {
        const text = instance
          .getText()
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 600)
        docsApi
          .update(doc.id, { previewText: text })
          .then(() => queryClient.invalidateQueries({ queryKey: ['docs'], refetchType: 'none' }))
          .catch(() => undefined)
      }, 1500)
    },
    [canEdit, doc.id, queryClient],
  )

  const handleCopyLink = async () => {
    try {
      await copyToClipboard(`${window.location.origin}/d/${doc.id}`)
      toast.success('Document link copied')
    } catch {
      toast.error('Could not copy the link')
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-5">
          <Link
            to="/"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            title="Back to documents"
            aria-label="Back to documents"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="hidden sm:block">
            <Logo size="sm" />
          </div>

          <div className="min-w-0 flex-1">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              onBlur={commitTitle}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  event.currentTarget.blur()
                }
                if (event.key === 'Escape') {
                  setTitle(doc.title)
                  event.currentTarget.blur()
                }
              }}
              readOnly={!canEdit}
              maxLength={200}
              aria-label="Document title"
              className="w-full max-w-xl truncate rounded-md border-0 bg-transparent px-1.5 py-0.5 text-base font-semibold text-slate-900 outline-none transition-colors focus:bg-slate-50 focus:ring-1 focus:ring-slate-200"
            />
            <div className="flex items-center gap-2 px-1.5">
              <ConnectionBadge provider={session?.provider ?? null} />
              <span className="hidden h-3 w-px bg-slate-200 sm:block" />
              <RoleBadge role={doc.role} className="hidden sm:inline-flex" />
              {!canEdit && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400 sm:hidden">
                  <Lock className="h-3 w-3" />
                  View only
                </span>
              )}
              {titleMutation.isPending && (
                <span className="hidden items-center gap-1 text-xs text-slate-400 sm:flex">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving…
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <PresenceBar
              provider={session?.provider ?? null}
              currentUserId={user.id}
              className="mr-1 hidden md:block"
            />

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShareOpen(true)}
              title="Share document"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden lg:inline">Share</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setHistoryOpen(true)}
              title="Version history"
            >
              <History className="h-4 w-4" />
              <span className="hidden lg:inline">History</span>
            </Button>

            <ExportMenu docId={doc.id} title={title || doc.title} />

            <Dropdown
              trigger={<MoreHorizontal className="h-4 w-4" />}
              triggerLabel="More actions"
              triggerClassName="h-8 w-8"
            >
              {(close) => (
                <>
                  <DropdownItem
                    onClick={() => {
                      close()
                      void handleCopyLink()
                    }}
                  >
                    <Link2 className="h-4 w-4" />
                    Copy document link
                  </DropdownItem>
                  {canManage && (
                    <>
                      <DropdownSeparator />
                      <DropdownItem
                        destructive
                        onClick={() => {
                          close()
                          setDeleteOpen(true)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete document
                      </DropdownItem>
                    </>
                  )}
                </>
              )}
            </Dropdown>
          </div>
        </div>
      </header>

      {!online && (
        <div className="flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800">
          <CloudOff className="h-3.5 w-3.5" />
          You are offline. Changes are saved locally and will sync when you reconnect.
        </div>
      )}

      {sessionError ? (
        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white px-6 py-8 text-center shadow-sm">
            <h1 className="text-base font-semibold text-slate-900">
              Could not start collaboration
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {sessionError.message || 'The realtime connection could not be created.'}
            </p>
            <Button className="mt-5" onClick={() => window.location.reload()}>
              <RotateCw className="h-4 w-4" />
              Reload
            </Button>
          </div>
        </main>
      ) : session ? (
        <DocumentEditor
          key={session.ydoc.guid}
          session={session}
          user={user}
          role={doc.role}
          canEdit={canEdit}
          onReady={handleEditorReady}
          onUpdate={handleEditorUpdate}
        />
      ) : (
        <ConnectingSheet />
      )}

      <ShareModal
        docId={doc.id}
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        canManage={canManage}
      />

      <HistoryPanel
        docId={doc.id}
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        canEdit={canEdit}
        canManage={canManage}
        currentUserId={user.id}
        editor={editor}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete this document?"
        message={`“${doc.title}” and its version history will be permanently deleted for everyone. This cannot be undone.`}
        confirmLabel="Delete document"
        destructive
        loading={deleteMutation.isPending}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteOpen(false)
        }}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  )
}

export function DocumentPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()

  const docQuery = useQuery({
    queryKey: queryKeys.doc(id ?? ''),
    queryFn: () => docsApi.get(id as string),
    enabled: Boolean(id),
  })

  if (!id) {
    return <Navigate to="/" replace />
  }

  if (docQuery.isPending) {
    return <EditorSkeleton />
  }

  if (docQuery.isError) {
    return <DocumentError error={docQuery.error} />
  }

  if (!user) {
    return <EditorSkeleton />
  }

  const doc = docQuery.data as DocumentDetail
  return <DocumentWorkspace key={doc.id} doc={doc} user={user} />
}

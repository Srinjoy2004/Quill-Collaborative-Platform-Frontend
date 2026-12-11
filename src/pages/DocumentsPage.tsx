import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  FilePlus2,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'

import { docsApi } from '@/api/docs'
import { DocumentCard, DocumentCardSkeleton } from '@/components/documents/DocumentCard'
import { AppHeader } from '@/components/layout/AppHeader'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/context/AuthContext'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { getErrorMessage } from '@/lib/api'
import { queryKeys } from '@/lib/queryClient'
import type { DocumentSummary } from '@/types'

export function DocumentsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 300)
  const [docToDelete, setDocToDelete] = useState<DocumentSummary | null>(null)

  const docsQuery = useQuery({
    queryKey: queryKeys.docs(debouncedSearch),
    queryFn: () => docsApi.list(debouncedSearch),
    placeholderData: keepPreviousData,
  })

  const createMutation = useMutation({
    mutationFn: () => docsApi.create(),
    onSuccess: (doc) => {
      queryClient.invalidateQueries({ queryKey: ['docs'] })
      navigate(`/d/${doc.id}`)
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not create a document')),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => docsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['docs'] })
      toast.success('Document deleted')
      setDocToDelete(null)
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not delete the document')),
  })

  const documents = docsQuery.data ?? []
  const isInitialLoading = docsQuery.isPending && !docsQuery.data
  const hasSearch = debouncedSearch.trim().length > 0

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-brand-600">
              {user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Welcome back'}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Your documents
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Create, share and edit documents together in real time.
            </p>
          </div>

          <Button
            size="lg"
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending}
            className="w-full sm:w-auto"
          >
            {createMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            New document
          </Button>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title or content…"
              className="pl-9 pr-9"
              aria-label="Search documents"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {!isInitialLoading && !docsQuery.isError && (
            <p className="text-xs text-slate-400">
              {documents.length} {documents.length === 1 ? 'document' : 'documents'}
              {hasSearch ? ' found' : ''}
            </p>
          )}
        </div>

        <div className="mt-6">
          {isInitialLoading && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <DocumentCardSkeleton key={index} />
              ))}
            </div>
          )}

          {docsQuery.isError && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-500">
                <FileText className="h-6 w-6" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">
                Could not load your documents
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                {getErrorMessage(docsQuery.error, 'Please check your connection and try again.')}
              </p>
              <Button variant="secondary" className="mt-5" onClick={() => docsQuery.refetch()}>
                <RefreshCw className="h-4 w-4" />
                Try again
              </Button>
            </div>
          )}

          {!isInitialLoading && !docsQuery.isError && documents.length === 0 && (
            <EmptyState
              icon={<FilePlus2 className="h-6 w-6" />}
              title={hasSearch ? 'No documents match your search' : 'Create your first document'}
              description={
                hasSearch
                  ? 'Try a different title or keyword.'
                  : 'Start with a blank page, then invite teammates to write with you.'
              }
              action={
                hasSearch ? (
                  <Button variant="secondary" onClick={() => setSearch('')}>
                    Clear search
                  </Button>
                ) : (
                  <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
                    <Plus className="h-4 w-4" />
                    New document
                  </Button>
                )
              }
            />
          )}

          {documents.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {documents.map((doc) => (
                <DocumentCard key={doc.id} doc={doc} onDelete={setDocToDelete} />
              ))}
            </div>
          )}
        </div>
      </main>

      <ConfirmDialog
        open={Boolean(docToDelete)}
        title="Delete this document?"
        message={`“${docToDelete?.title ?? ''}” and its version history will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete document"
        destructive
        loading={deleteMutation.isPending}
        onClose={() => {
          if (!deleteMutation.isPending) setDocToDelete(null)
        }}
        onConfirm={() => {
          if (docToDelete) deleteMutation.mutate(docToDelete.id)
        }}
      />
    </div>
  )
}

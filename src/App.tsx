import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'

import { EditorSkeleton } from '@/components/editor/EditorSkeleton'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { DocumentsPage } from '@/pages/DocumentsPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RegisterPage } from '@/pages/RegisterPage'

// The editor pulls in Tiptap, Yjs and y-websocket — load it only when needed.
const DocumentPage = lazy(() =>
  import('@/pages/DocumentPage').then((module) => ({ default: module.DocumentPage })),
)

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<DocumentsPage />} />
        <Route
          path="/d/:id"
          element={
            <Suspense fallback={<EditorSkeleton />}>
              <DocumentPage />
            </Suspense>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

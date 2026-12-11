import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-50 px-6 text-center">
      <Logo size="lg" />
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">404</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          This page does not exist
        </h1>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          The link may be broken, or the page may have been moved. Head back to your documents to
          keep writing.
        </p>
      </div>
      <Button size="lg" onClick={() => navigate('/')}>
        Back to documents
      </Button>
    </div>
  )
}

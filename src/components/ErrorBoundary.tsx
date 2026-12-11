import { Component, type ErrorInfo, type ReactNode } from 'react'

import { Logo } from '@/components/ui/Logo'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message?: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled application error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-slate-50 px-6 text-center">
          <Logo size="lg" />
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Something went wrong</h1>
            <p className="mt-2 max-w-md text-sm text-slate-500">
              The editor hit an unexpected error. Reload the page to continue — your document is
              safely stored on the server.
            </p>
            {this.state.message && (
              <p className="mt-3 rounded-lg bg-slate-100 px-3 py-2 font-mono text-xs text-slate-500">
                {this.state.message}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Reload page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

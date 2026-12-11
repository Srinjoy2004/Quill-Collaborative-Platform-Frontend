import { Logo } from '@/components/ui/Logo'

export function EditorSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="flex h-16 animate-pulse items-center gap-3 px-4 sm:px-6">
          <div className="h-8 w-8 rounded-lg bg-slate-100" />
          <div className="h-5 w-48 rounded bg-slate-100" />
          <div className="ml-auto flex gap-2">
            <div className="h-8 w-20 rounded-lg bg-slate-100" />
            <div className="h-8 w-20 rounded-lg bg-slate-100" />
            <div className="h-8 w-8 rounded-full bg-slate-100" />
          </div>
        </div>
      </header>

      <main className="flex-1 px-3 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto w-full max-w-[900px]">
          <div className="min-h-[65vh] animate-pulse rounded-xl bg-white px-5 py-10 shadow-sm ring-1 ring-slate-200 sm:px-12 sm:py-14">
            <div className="space-y-4">
              <div className="h-8 w-1/2 rounded bg-slate-100" />
              <div className="h-3.5 w-full rounded bg-slate-100" />
              <div className="h-3.5 w-11/12 rounded bg-slate-100" />
              <div className="h-3.5 w-4/5 rounded bg-slate-100" />
              <div className="h-3.5 w-full rounded bg-slate-100" />
              <div className="h-3.5 w-3/4 rounded bg-slate-100" />
            </div>
          </div>
        </div>
      </main>

      <div className="flex items-center justify-center gap-2 border-t border-slate-200 bg-white py-3 text-xs text-slate-400">
        <Logo size="sm" />
        Connecting to your document…
      </div>
    </div>
  )
}

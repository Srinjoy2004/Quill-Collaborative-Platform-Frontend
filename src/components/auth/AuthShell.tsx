import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock3, CloudOff, Sparkles, Users } from 'lucide-react'

import { Logo } from '@/components/ui/Logo'

interface AuthShellProps {
  children: ReactNode
}

const features = [
  {
    icon: Users,
    title: 'Edit together, in real time',
    description: 'Live cursors, presence and conflict-free merging powered by Yjs.',
  },
  {
    icon: Clock3,
    title: 'History that never loses a draft',
    description: 'Create named versions and restore them whenever you need to.',
  },
  {
    icon: CloudOff,
    title: 'Works when the network does not',
    description: 'Keep writing offline; changes merge automatically when you reconnect.',
  },
]

export function AuthShell({ children }: AuthShellProps) {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-slate-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 20%, rgba(99,102,241,.35), transparent 45%), radial-gradient(circle at 85% 80%, rgba(139,92,246,.28), transparent 45%)',
          }}
        />
        <div className="relative flex items-center gap-2.5">
          <Logo size="md" />
          <span className="text-lg font-semibold tracking-tight text-white">Quill</span>
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-indigo-200">
            <Sparkles className="h-3.5 w-3.5" />
            Built on Yjs CRDTs
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.15] tracking-tight text-white">
            Documents that move at the speed of your team.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            A collaborative editor where every keystroke lands instantly — no merge dialogs, no
            conflicts, no lost work.
          </p>

          <ul className="mt-8 space-y-4">
            {features.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-indigo-300">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{title}</p>
                  <p className="mt-0.5 text-sm text-slate-400">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
            <div className="space-y-2.5">
              <div className="h-2.5 w-2/3 rounded-full bg-white/25" />
              <div className="h-2.5 w-full rounded-full bg-white/15" />
              <div className="h-2.5 w-5/6 rounded-full bg-white/15" />
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-1/2 rounded-full bg-white/15" />
                <span className="relative inline-flex">
                  <span className="h-4 w-0.5 rounded bg-emerald-400" />
                  <span className="absolute -top-4 left-0 whitespace-nowrap rounded bg-emerald-500 px-1 py-px text-[9px] font-semibold text-white">
                    Maya
                  </span>
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex -space-x-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-semibold text-white ring-2 ring-slate-950">
                  AR
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-semibold text-white ring-2 ring-slate-950">
                  MK
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-[10px] font-semibold text-white ring-2 ring-slate-950">
                  JL
                </span>
              </div>
              <span className="text-[11px] text-slate-400">3 people editing</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-8 sm:px-8">
        <div className="flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5"
            aria-label="Quill home"
          >
            <Logo size="sm" />
            <span className="text-lg font-semibold tracking-tight text-slate-900">Quill</span>
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>

        <p className="text-center text-xs text-slate-400">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-slate-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
        </p>
      </main>
    </div>
  )
}

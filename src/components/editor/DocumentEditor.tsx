import { useEffect, useRef, useState } from 'react'
import Collaboration from '@tiptap/extension-collaboration'
import CollaborationCursor from '@tiptap/extension-collaboration-cursor'
import Placeholder from '@tiptap/extension-placeholder'
import { EditorContent, useEditor, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Eye, Lock } from 'lucide-react'

import { EditorToolbar } from '@/components/editor/EditorToolbar'
import type { CollabSession } from '@/hooks/useCollabSession'
import { getUserColor } from '@/lib/utils'
import type { Role, User } from '@/types'

interface DocumentEditorProps {
  session: CollabSession
  user: User
  role: Role
  canEdit: boolean
  onReady: (editor: Editor | null) => void
  onUpdate: (editor: Editor) => void
}

function WordCount({ editor }: { editor: Editor | null }) {
  const [words, setWords] = useState(0)

  useEffect(() => {
    if (!editor) {
      setWords(0)
      return
    }

    const update = () => {
      const text = editor.getText().trim()
      setWords(text ? text.split(/\s+/).length : 0)
    }

    update()
    editor.on('update', update)
    return () => {
      editor.off('update', update)
    }
  }, [editor])

  return (
    <span>
      {words.toLocaleString()} {words === 1 ? 'word' : 'words'}
    </span>
  )
}

function ReadOnlyNotice({ role }: { role: Role }) {
  const message =
    role === 'commenter'
      ? 'You have commenting access. Editing is disabled in this version.'
      : 'You have view-only access. Ask the owner for edit access to make changes.'

  return (
    <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
      {role === 'commenter' ? <Eye className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
      {message}
    </div>
  )
}

export function DocumentEditor({
  session,
  user,
  role,
  canEdit,
  onReady,
  onUpdate,
}: DocumentEditorProps) {
  const onUpdateRef = useRef(onUpdate)
  onUpdateRef.current = onUpdate

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({
          history: false,
        }),
        Placeholder.configure({
          placeholder: 'Start writing. Your changes sync as you type…',
        }),
        Collaboration.configure({
          document: session.ydoc,
          field: 'default',
        }),
        CollaborationCursor.configure({
          provider: session.provider,
          user: {
            id: user.id,
            name: user.name,
            color: getUserColor(user.id),
            avatarUrl: user.avatarUrl ?? null,
          },
        }),
      ],
      editable: canEdit,
      autofocus: false,
      editorProps: {
        attributes: {
          class: 'tiptap',
          spellcheck: 'true',
        },
      },
      onUpdate: ({ editor: instance }) => {
        onUpdateRef.current(instance)
      },
    },
    [session.ydoc],
  )

  useEffect(() => {
    editor?.setEditable(canEdit)
  }, [editor, canEdit])

  useEffect(() => {
    onReady(editor)
    return () => onReady(null)
  }, [editor, onReady])

  return (
    <>
      {canEdit && editor && <EditorToolbar editor={editor} />}

      <main className="flex-1 px-3 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto w-full max-w-[900px]">
          {!canEdit && <ReadOnlyNotice role={role} />}

          <div className="min-h-[65vh] rounded-xl bg-white px-5 py-9 shadow-sm ring-1 ring-slate-200 sm:px-12 sm:py-14">
            {editor ? (
              <EditorContent editor={editor} />
            ) : (
              <div className="animate-pulse space-y-4" aria-label="Loading editor">
                <div className="h-7 w-2/3 rounded bg-slate-100" />
                <div className="h-3.5 w-full rounded bg-slate-100" />
                <div className="h-3.5 w-11/12 rounded bg-slate-100" />
                <div className="h-3.5 w-4/5 rounded bg-slate-100" />
                <div className="h-3.5 w-full rounded bg-slate-100" />
                <div className="h-3.5 w-3/5 rounded bg-slate-100" />
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[900px] items-center justify-between gap-3 px-4 py-2 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <WordCount editor={editor} />
            <span className="hidden sm:inline">Changes save automatically</span>
          </div>
          <span className="hidden items-center gap-1.5 sm:flex">
            <Lock className="h-3 w-3" />
            Only people with access can open this document
          </span>
        </div>
      </footer>
    </>
  )
}

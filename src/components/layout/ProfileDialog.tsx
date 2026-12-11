import { useEffect, useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { authApi } from '@/api/auth'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage } from '@/lib/api'

interface ProfileDialogProps {
  open: boolean
  onClose: () => void
}

export function ProfileDialog({ open, onClose }: ProfileDialogProps) {
  const { user, setUser } = useAuth()

  const [name, setName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setName(user?.name ?? '')
    setAvatarUrl(user?.avatarUrl ?? '')
    setError(null)
  }, [open, user])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!user) return

    setSaving(true)
    setError(null)

    try {
      const updated = await authApi.updateProfile({
        name: name.trim(),
        avatarUrl: avatarUrl.trim() || null,
      })
      setUser(updated)
      toast.success('Profile updated')
      onClose()
    } catch (cause) {
      setError(getErrorMessage(cause, 'Could not update your profile.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Your profile"
      description="Update how your name and avatar appear to collaborators."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="profile-form" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save changes
          </Button>
        </>
      }
    >
      <form id="profile-form" className="space-y-5" onSubmit={handleSubmit}>
        {error && (
          <div className="rounded-lg border border-red-100 bg-red-50 px-3.5 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3">
          <Avatar
            name={name || user?.name || '?'}
            src={avatarUrl.trim() || undefined}
            size="lg"
          />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Display name
            </label>
            <Input
              id="profile-name"
              required
              maxLength={80}
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ada Lovelace"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-avatar"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Avatar URL
          </label>
          <Input
            id="profile-avatar"
            type="url"
            autoComplete="off"
            value={avatarUrl}
            onChange={(event) => setAvatarUrl(event.target.value)}
            placeholder="https://example.com/avatar.png"
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Optional. Leave empty to use your initials.
          </p>
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Email address
          </label>
          <Input id="profile-email" type="email" value={user?.email ?? ''} disabled />
          <p className="mt-1.5 text-xs text-slate-500">
            Email changes aren&apos;t supported yet.
          </p>
        </div>
      </form>
    </Dialog>
  )
}

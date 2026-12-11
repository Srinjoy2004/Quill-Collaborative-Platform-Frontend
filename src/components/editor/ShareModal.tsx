import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Copy, Loader2, Mail, RefreshCw, ShieldCheck, UserPlus, X } from 'lucide-react'
import { toast } from 'sonner'

import { docsApi } from '@/api/docs'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Dialog } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { RoleBadge } from '@/components/ui/RoleBadge'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage } from '@/lib/api'
import { queryKeys } from '@/lib/queryClient'
import { cn, copyToClipboard } from '@/lib/utils'
import { ASSIGNABLE_ROLES, type Member, type Role } from '@/types'

interface ShareModalProps {
  docId: string
  open: boolean
  onClose: () => void
  canManage: boolean
}

const roleDescriptions: Record<Role, string> = {
  owner: 'Full control',
  editor: 'Can edit',
  commenter: 'Can comment',
  viewer: 'Can view',
}

function MemberRow({
  member,
  canManage,
  isCurrentUser,
  updating,
  onRoleChange,
  onRemove,
}: {
  member: Member
  canManage: boolean
  isCurrentUser: boolean
  updating: boolean
  onRoleChange: (role: Role) => void
  onRemove: () => void
}) {
  const editable = canManage && member.role !== 'owner'

  return (
    <li className="flex items-center gap-3 py-3">
      <Avatar name={member.name} src={member.avatarUrl} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-900">
          {member.name}
          {isCurrentUser && <span className="ml-1.5 text-xs font-normal text-slate-400">(you)</span>}
        </p>
        <p className="truncate text-xs text-slate-500">{member.email}</p>
      </div>

      {editable ? (
        <div className="flex items-center gap-1.5">
          <select
            value={member.role}
            disabled={updating}
            onChange={(event) => onRoleChange(event.target.value as Role)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:opacity-60"
            aria-label={`Role for ${member.name}`}
          >
            {ASSIGNABLE_ROLES.map((role) => (
              <option key={role} value={role}>
                {roleDescriptions[role]}
              </option>
            ))}
          </select>
          <Button
            variant="dangerGhost"
            size="iconSm"
            onClick={onRemove}
            title={`Remove ${member.name}`}
            aria-label={`Remove ${member.name}`}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : (
        <RoleBadge role={member.role} />
      )}
    </li>
  )
}

export function ShareModal({ docId, open, onClose, canManage }: ShareModalProps) {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('editor')
  const [copied, setCopied] = useState(false)
  const [memberToRemove, setMemberToRemove] = useState<Member | null>(null)

  const link = `${window.location.origin}/d/${docId}`

  const membersQuery = useQuery({
    queryKey: queryKeys.members(docId),
    queryFn: () => docsApi.members(docId),
    enabled: open,
    // Delivery happens in the background; poll briefly while an invitation is
    // still marked as sending.
    refetchInterval: (query) =>
      query.state.data?.invites.some((invite) => invite.emailStatus === 'pending')
        ? 4000
        : false,
  })

  const inviteMutation = useMutation({
    mutationFn: () => docsApi.invite(docId, email.trim(), role),
    onSuccess: (access) => {
      queryClient.setQueryData(queryKeys.members(docId), access)
      const invitedEmail = email.trim().toLowerCase()
      const pending = access.invites.some((invite) => invite.email === invitedEmail)
      setEmail('')
      toast.success(
        pending
          ? 'Invitation saved — it activates when they sign up.'
          : 'Access granted',
      )
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not invite this person')),
  })

  const roleMutation = useMutation({
    mutationFn: (variables: { userId: string; role: Role }) =>
      docsApi.updateMember(docId, variables.userId, variables.role),
    onSuccess: (access) => {
      queryClient.setQueryData(queryKeys.members(docId), access)
      toast.success('Access updated')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not update access')),
  })

  const revokeMutation = useMutation({
    mutationFn: (inviteId: string) => docsApi.revokeInvite(docId, inviteId),
    onSuccess: (access) => {
      queryClient.setQueryData(queryKeys.members(docId), access)
      toast.success('Invitation revoked')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not revoke this invitation')),
  })

  const resendMutation = useMutation({
    mutationFn: (inviteId: string) => docsApi.resendInvite(docId, inviteId),
    onSuccess: (access) => {
      queryClient.setQueryData(queryKeys.members(docId), access)
      const failed = access.invites.some(
        (invite) => invite.emailStatus === 'failed',
      )
      toast.success(
        failed ? 'Email still could not be sent' : 'Invitation email resent',
      )
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not resend the email')),
  })

  const removeMutation = useMutation({
    mutationFn: (userId: string) => docsApi.removeMember(docId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.members(docId) })
      setMemberToRemove(null)
      toast.success('Access removed')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not remove this person')),
  })

  useEffect(() => {
    if (!open) {
      setEmail('')
      setCopied(false)
      setMemberToRemove(null)
    }
  }, [open])

  const handleCopy = async () => {
    try {
      await copyToClipboard(link)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy the link')
    }
  }

  const handleInvite = (event: React.FormEvent) => {
    event.preventDefault()
    const value = email.trim()
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      toast.error('Enter a valid email address')
      return
    }
    inviteMutation.mutate()
  }

  const members = membersQuery.data?.members ?? []
  const invites = membersQuery.data?.invites ?? []

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title="Share document"
        description="Invite teammates by email and choose what they can do."
        className="sm:max-w-xl"
        footer={
          <Button variant="secondary" onClick={onClose}>
            Done
          </Button>
        }
      >
        <div className="space-y-6">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Document link
            </label>
            <div className="mt-1.5 flex gap-2">
              <Input readOnly value={link} onFocus={(event) => event.currentTarget.select()} />
              <Button variant="secondary" className="shrink-0" onClick={handleCopy}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Anyone with access can open this link after signing in.
            </p>
          </div>

          {canManage && (
            <form onSubmit={handleInvite} className="flex flex-col gap-2 sm:flex-row">
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="teammate@company.com"
                aria-label="Email address"
                className="flex-1"
              />
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as Role)}
                aria-label="Invite role"
                className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {ASSIGNABLE_ROLES.map((value) => (
                  <option key={value} value={value}>
                    {roleDescriptions[value]}
                  </option>
                ))}
              </select>
              <Button
                type="submit"
                className="shrink-0"
                disabled={inviteMutation.isPending || !email.trim()}
              >
                {inviteMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                Invite
              </Button>
            </form>
          )}

          {!canManage && (
            <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-3.5 py-3 text-xs text-slate-500">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              Only the document owner can invite people or change their access.
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                People with access
              </h3>
              {members.length > 0 && (
                <span className="text-xs text-slate-400">{members.length}</span>
              )}
            </div>

            {membersQuery.isPending && (
              <div className="mt-2 animate-pulse space-y-3">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-3 py-2">
                    <div className="h-8 w-8 rounded-full bg-slate-100" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-32 rounded bg-slate-100" />
                      <div className="h-2.5 w-44 rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {membersQuery.isError && (
              <p className="mt-3 text-sm text-slate-500">
                {getErrorMessage(membersQuery.error, 'Could not load members.')}{' '}
                <button
                  type="button"
                  className="font-medium text-brand-600 hover:underline"
                  onClick={() => membersQuery.refetch()}
                >
                  Retry
                </button>
              </p>
            )}

            {!membersQuery.isPending && !membersQuery.isError && (
              <ul className="mt-1 divide-y divide-slate-100">
                {members.map((member) => (
                  <MemberRow
                    key={member.userId}
                    member={member}
                    canManage={canManage}
                    isCurrentUser={member.userId === user?.id}
                    updating={roleMutation.isPending}
                    onRoleChange={(nextRole) =>
                      roleMutation.mutate({ userId: member.userId, role: nextRole })
                    }
                    onRemove={() => setMemberToRemove(member)}
                  />
                ))}
              </ul>
            )}
          </div>

          {invites.length > 0 && (
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Pending invitations
                </h3>
                <span className="text-xs text-slate-400">{invites.length}</span>
              </div>
              <ul className="mt-1 divide-y divide-slate-100">
                {invites.map((invite) => (
                  <li key={invite.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {invite.email}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {invite.emailStatus === 'failed'
                          ? 'Email could not be sent'
                          : invite.emailStatus === 'sent'
                            ? 'Invitation email sent'
                            : 'Sending invitation email…'}
                        {invite.invitedBy ? ` · invited by ${invite.invitedBy.name}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <RoleBadge role={invite.role} />
                      {canManage && (
                        <Button
                          variant="ghost"
                          size="iconSm"
                          onClick={() => resendMutation.mutate(invite.id)}
                          disabled={resendMutation.isPending}
                          title={`Resend invitation email to ${invite.email}`}
                          aria-label={`Resend invitation email to ${invite.email}`}
                        >
                          <RefreshCw
                            className={cn(
                              'h-3.5 w-3.5',
                              resendMutation.isPending && 'animate-spin',
                            )}
                          />
                        </Button>
                      )}
                      {canManage && (
                        <Button
                          variant="dangerGhost"
                          size="iconSm"
                          onClick={() => revokeMutation.mutate(invite.id)}
                          disabled={revokeMutation.isPending}
                          title={`Revoke invitation for ${invite.email}`}
                          aria-label={`Revoke invitation for ${invite.email}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Dialog>

      <ConfirmDialog
        open={Boolean(memberToRemove)}
        title="Remove access?"
        message={`${memberToRemove?.name ?? 'This person'} will immediately lose access to this document.`}
        confirmLabel="Remove access"
        destructive
        loading={removeMutation.isPending}
        onClose={() => {
          if (!removeMutation.isPending) setMemberToRemove(null)
        }}
        onConfirm={() => {
          if (memberToRemove) removeMutation.mutate(memberToRemove.userId)
        }}
      />
    </>
  )
}

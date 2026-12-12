export type Role = 'owner' | 'editor' | 'commenter' | 'viewer'

export const ASSIGNABLE_ROLES: Role[] = ['editor', 'commenter', 'viewer']

export interface User {
  id: string
  name: string
  email: string
  avatarUrl?: string | null
}

export interface DocumentSummary {
  id: string
  title: string
  role: Role
  previewText?: string | null
  createdAt: string
  updatedAt: string
  owner?: { id: string; name: string } | null
}

export interface Member {
  userId: string
  name: string
  email: string
  role: Role
  avatarUrl?: string | null
}

export interface DocumentInvite {
  id: string
  email: string
  role: Role
  invitedBy?: { id: string; name: string } | null
  emailStatus: 'pending' | 'sent' | 'failed'
  emailSentAt?: string | null
  createdAt: string
}

export interface DocumentAccess {
  members: Member[]
  invites: DocumentInvite[]
}

export interface DocumentDetail extends DocumentSummary {
  members?: Member[]
  invites?: DocumentInvite[]
}

export interface VersionSummary {
  id: string
  name: string
  createdAt: string
  createdBy: { id: string; name: string }
  previewText?: string | null
}

export interface VersionDetail extends VersionSummary {
  previewHtml?: string | null
  contentJSON?: unknown | null
}

export interface RestoreVersionResult {
  doc: DocumentSummary
  version: VersionDetail
}

export interface AwarenessUser {
  id: string
  name: string
  color: string
  avatarUrl?: string | null
}

export interface AwarenessState {
  user?: AwarenessUser
}

export interface ConnectionState {
  status: 'connecting' | 'connected' | 'disconnected'
}

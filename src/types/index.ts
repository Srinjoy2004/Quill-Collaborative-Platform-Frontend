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

export interface DocumentDetail extends DocumentSummary {
  members?: Member[]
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

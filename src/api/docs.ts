import { request } from '@/lib/api'
import type { DocumentAccess, DocumentDetail, DocumentSummary, Role } from '@/types'

export interface UpdateDocumentInput {
  title?: string
  previewText?: string
}

export const docsApi = {
  async list(search: string): Promise<DocumentSummary[]> {
    const query = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''
    const data = await request<{ docs: DocumentSummary[] }>(`/api/docs${query}`)
    return data.docs
  },

  async create(title = 'Untitled document'): Promise<DocumentSummary> {
    const data = await request<{ doc: DocumentSummary }>('/api/docs', {
      method: 'POST',
      body: JSON.stringify({ title }),
    })
    return data.doc
  },

  async get(id: string): Promise<DocumentDetail> {
    const data = await request<{ doc: DocumentDetail }>(`/api/docs/${id}`)
    return data.doc
  },

  async update(id: string, input: UpdateDocumentInput): Promise<DocumentSummary> {
    const data = await request<{ doc: DocumentSummary }>(`/api/docs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    })
    return data.doc
  },

  async remove(id: string): Promise<void> {
    await request<void>(`/api/docs/${id}`, { method: 'DELETE' })
  },

  async members(id: string): Promise<DocumentAccess> {
    return request<DocumentAccess>(`/api/docs/${id}/members`)
  },

  async invite(id: string, email: string, role: Role): Promise<DocumentAccess> {
    return request<DocumentAccess>(`/api/docs/${id}/members`, {
      method: 'POST',
      body: JSON.stringify({ email, role }),
    })
  },

  async updateMember(id: string, userId: string, role: Role): Promise<DocumentAccess> {
    return request<DocumentAccess>(`/api/docs/${id}/members/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    })
  },

  async revokeInvite(id: string, inviteId: string): Promise<DocumentAccess> {
    return request<DocumentAccess>(`/api/docs/${id}/invites/${inviteId}`, {
      method: 'DELETE',
    })
  },

  async resendInvite(id: string, inviteId: string): Promise<DocumentAccess> {
    return request<DocumentAccess>(`/api/docs/${id}/invites/${inviteId}/resend`, {
      method: 'POST',
    })
  },

  async removeMember(id: string, userId: string): Promise<void> {
    await request<void>(`/api/docs/${id}/members/${userId}`, { method: 'DELETE' })
  },
}

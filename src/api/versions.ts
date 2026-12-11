import { request } from '@/lib/api'
import type { DocumentSummary, VersionDetail, VersionSummary } from '@/types'

export interface CreateVersionInput {
  name: string
  previewHtml?: string
  previewText?: string
  contentJSON?: unknown
}

export const versionsApi = {
  async list(docId: string): Promise<VersionSummary[]> {
    const data = await request<{ versions: VersionSummary[] }>(`/api/docs/${docId}/versions`)
    return data.versions
  },

  async get(docId: string, versionId: string): Promise<VersionDetail> {
    const data = await request<{ version: VersionDetail }>(
      `/api/docs/${docId}/versions/${versionId}`,
    )
    return data.version
  },

  async create(docId: string, input: CreateVersionInput): Promise<VersionSummary> {
    const data = await request<{ version: VersionSummary }>(`/api/docs/${docId}/versions`, {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return data.version
  },

  async restore(docId: string, versionId: string): Promise<DocumentSummary> {
    const data = await request<{ doc: DocumentSummary }>(
      `/api/docs/${docId}/versions/${versionId}/restore`,
      { method: 'POST' },
    )
    return data.doc
  },

  async remove(docId: string, versionId: string): Promise<void> {
    await request<void>(`/api/docs/${docId}/versions/${versionId}`, { method: 'DELETE' })
  },
}

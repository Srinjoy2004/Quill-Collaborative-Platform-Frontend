import {
  Download,
  FileCode2,
  FileDown,
  FileText,
  FileType,
  Loader2,
  Text,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Dropdown, DropdownItem } from '@/components/ui/Dropdown'
import { downloadFile } from '@/lib/api'
import { slugify } from '@/lib/utils'

type ExportFormat = 'html' | 'txt' | 'md' | 'pdf' | 'docx'

export function ExportMenu({ docId, title }: { docId: string; title: string }) {
  const [pending, setPending] = useState<ExportFormat | null>(null)

  const handleExport = async (format: ExportFormat) => {
    setPending(format)
    try {
      await downloadFile(
        `/api/docs/${docId}/export?format=${format}`,
        `${slugify(title)}.${format}`,
      )
      toast.success('Export ready')
    } catch {
      toast.error('Could not export this document')
    } finally {
      setPending(null)
    }
  }

  return (
    <Dropdown
      trigger={
        pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />
      }
      triggerLabel="Export document"
      triggerClassName="h-8 w-8"
    >
      {(close) => (
        <>
          <DropdownItem
            onClick={() => {
              close()
              void handleExport('html')
            }}
          >
            <FileCode2 className="h-4 w-4" />
            Export as HTML
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close()
              void handleExport('txt')
            }}
          >
            <FileText className="h-4 w-4" />
            Export as plain text
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close()
              void handleExport('md')
            }}
          >
            <Text className="h-4 w-4" />
            Export as Markdown
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close()
              void handleExport('pdf')
            }}
          >
            <FileDown className="h-4 w-4" />
            Export as PDF
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close()
              void handleExport('docx')
            }}
          >
            <FileType className="h-4 w-4" />
            Export as Word (.docx)
          </DropdownItem>
        </>
      )}
    </Dropdown>
  )
}

import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Avatar } from '@/components/ui/Avatar'
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui/Dropdown'
import { useAuth } from '@/context/AuthContext'

export function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  const handleLogout = async () => {
    await logout()
    toast.success('Signed out')
    navigate('/login', { replace: true })
  }

  return (
    <Dropdown
      trigger={<Avatar name={user.name} src={user.avatarUrl} size="sm" />}
      triggerClassName="rounded-full"
      triggerLabel="Account menu"
      className="shrink-0"
    >
      <div className="px-3 py-2">
        <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
        <p className="truncate text-xs text-slate-500">{user.email}</p>
      </div>
      <DropdownSeparator />
      <DropdownItem onClick={handleLogout}>
        <LogOut className="h-4 w-4" />
        Sign out
      </DropdownItem>
    </Dropdown>
  )
}

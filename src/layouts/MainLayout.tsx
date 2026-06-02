import { Outlet } from 'react-router-dom'
import { cn } from '@/utils'
import { useCRMStore } from '@/store/crmStore'
import { Sidebar } from '@/components/Sidebar'
import { TopNav } from '@/components/TopNav'

export function MainLayout() {
  const { sidebarCollapsed } = useCRMStore()

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <TopNav />
      <main
        className={cn(
          'min-h-screen pt-16 transition-all duration-300',
          sidebarCollapsed ? 'pl-16' : 'pl-64'
        )}
      >
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

import { SidebarProvider, SidebarTrigger, Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarFooter } from "@/components/ui/sidebar"
import { Link, useLocation } from 'react-router-dom'

export default function SidebarLayout({ children }) {
  const location = useLocation()
  
  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/upload', label: 'Upload' },
    { path: '/search', label: 'Search' },
    { path: '/documents', label: 'Documents' }
  ]

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <h2 className="text-lg font-semibold">RAG OCR</h2>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <nav className="space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block px-3 py-2 rounded-md text-sm ${
                    location.pathname === item.path
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter />
      </Sidebar>
      
      <main className="flex-1 p-6">
        {children}
      </main>
    </SidebarProvider>
  )
}


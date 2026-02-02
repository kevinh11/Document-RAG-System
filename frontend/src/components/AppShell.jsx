import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { 
  Upload, 
  Library, 
  MessageSquare, 
  FileText,
  Circle,
  User,
  LogOut
} from 'lucide-react'

const navigation = [
  { name: 'Upload Documents', href: '/upload', icon: Upload },
  { name: 'Document Library', href: '/documents', icon: Library },
  { name: 'Ask Questions', href: '/ask', icon: MessageSquare },
  { name: 'Results', href: '/results', icon: FileText },
]

const statusConfig = {
  idle: { label: 'Idle', variant: 'secondary' },
  processing: { label: 'Processing', variant: 'default' },
  error: { label: 'Error', variant: 'destructive' },
}

export default function AppShell({ children }) {
  const location = useLocation()
  const [systemStatus, setSystemStatus] = useState('idle')

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Fixed Left Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-lg font-semibold text-gray-900">RAG OCR System</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href
            const Icon = item.icon
            
            return (
              <Link key={item.name} to={item.href}>
                <Button
                  variant={isActive ? 'secondary' : 'ghost'}
                  className={cn(
                    'w-full justify-start',
                    isActive && 'bg-gray-100 text-gray-900 hover:bg-gray-100'
                  )}
                >
                  <Icon className="mr-3 h-4 w-4" />
                  {item.name}
                </Button>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Slim Top Header */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500">Internal Dashboard</span>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* System Status Badge */}
            <div className="flex items-center space-x-2">
              <Circle className="h-2 w-2 fill-current text-green-500" />
              <Badge variant={statusConfig[systemStatus].variant}>
                {statusConfig[systemStatus].label}
              </Badge>
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* User Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>User</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

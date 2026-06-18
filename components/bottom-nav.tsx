'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  Home, 
  Sprout, 
  Users, 
  ShoppingBasket, 
  User,
  Search,
  ListOrdered,
  MessageCircle,
  Settings
} from 'lucide-react'
import { useAuthStore } from '@/lib/store'

const farmerNav = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/crops', label: 'Crops', icon: Sprout },
  { href: '/livestock', label: 'Livestock', icon: Users },
  { href: '/marketplace', label: 'Market', icon: ShoppingBasket },
  { href: '/profile', label: 'Profile', icon: User },
]

const buyerNav = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/marketplace', label: 'Browse', icon: Search },
  { href: '/orders', label: 'Orders', icon: ListOrdered },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/profile', label: 'Profile', icon: User },
]

const expertNav = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/consultations', label: 'Consults', icon: MessageCircle },
  { href: '/farmers', label: 'Farmers', icon: Users },
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '/profile', label: 'Profile', icon: User },
]

const adminNav = [
  { href: '/admin', label: 'Home', icon: Home },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/marketplace', label: 'Listings', icon: ShoppingBasket },
  { href: '/admin/reports', label: 'Reports', icon: ListOrdered },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export function BottomNav() {
  const pathname = usePathname()
  const { user } = useAuthStore()

  let navItems = farmerNav
  if (user?.role === 'buyer') navItems = buyerNav
  else if (user?.role === 'expert') navItems = expertNav
  else if (user?.role === 'admin') navItems = adminNav

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 w-full h-full transition-colors',
                isActive 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <item.icon className={cn('h-5 w-5', isActive && 'stroke-[2.5]')} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
      {/* Safe area padding for iOS */}
      <div className="h-safe-area-inset-bottom bg-card" />
    </nav>
  )
}

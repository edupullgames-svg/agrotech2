'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { BottomNav } from '@/components/bottom-nav'
import { useAuthStore } from '@/lib/store'
import { Loader2 } from 'lucide-react'

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, setUser, setFarmerProfile, setBuyerProfile, setExpertProfile, setLoading, isLoading } = useAuthStore()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/session')
        const data = await res.json()

        if (!data.user) {
          router.push('/auth/login')
          return
        }

        setUser(data.user)

        if (data.profile) {
          if (data.user.role === 'farmer') {
            setFarmerProfile(data.profile)
          } else if (data.user.role === 'buyer') {
            setBuyerProfile(data.profile)
          } else if (data.user.role === 'expert') {
            setExpertProfile(data.profile)
          }
        } else if (pathname !== '/onboarding') {
          // User hasn't completed onboarding
          router.push('/onboarding')
          return
        }
      } catch (error) {
        console.error('Session check failed:', error)
        router.push('/auth/login')
      } finally {
        setIsChecking(false)
        setLoading(false)
      }
    }

    checkSession()
  }, [router, pathname, setUser, setFarmerProfile, setBuyerProfile, setExpertProfile, setLoading])

  if (isChecking || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {children}
      <BottomNav />
    </div>
  )
}

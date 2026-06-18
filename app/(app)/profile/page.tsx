'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { 
  User, 
  Phone, 
  MapPin, 
  LogOut, 
  ChevronRight,
  Settings,
  Bell,
  HelpCircle,
  Shield,
  Loader2,
  Crown,
  Check,
  Sprout,
  PawPrint,
  Star,
  Zap
} from 'lucide-react'
import { useAuthStore } from '@/lib/store'
import { SUBSCRIPTION_PLANS, type SubscriptionTier } from '@/lib/types'

const tierIcons: Record<SubscriptionTier, React.ElementType> = {
  free: User,
  standard: Star,
  premium: Crown,
}

const tierColors: Record<SubscriptionTier, string> = {
  free: 'bg-gray-100 text-gray-700 border-gray-200',
  standard: 'bg-blue-100 text-blue-700 border-blue-200',
  premium: 'bg-amber-100 text-amber-700 border-amber-200',
}

const tierBadgeColors: Record<SubscriptionTier, string> = {
  free: 'bg-gray-500',
  standard: 'bg-blue-500',
  premium: 'bg-amber-500',
}

export default function ProfilePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const defaultTab = searchParams.get('tab') || 'profile'
  const { user, farmerProfile, buyerProfile, expertProfile, logout: clearStore, updateSubscription } = useAuthStore()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isUpgrading, setIsUpgrading] = useState<SubscriptionTier | null>(null)
  
  // Mock usage data - will be fetched from API in real implementation
  const [currentCropCount] = useState(3)
  const [currentLivestockCount] = useState(5)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      clearStore()
      toast.success('Logged out successfully')
      router.push('/auth/login')
    } catch {
      toast.error('Logout failed')
    } finally {
      setIsLoggingOut(false)
    }
  }

  const handleUpgrade = async (tier: SubscriptionTier) => {
    if (tier === 'free') return
    
    setIsUpgrading(tier)
    
    // Simulate API call - in real implementation, this would integrate with payment system
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Update local state
      const expiresAt = new Date()
      expiresAt.setMonth(expiresAt.getMonth() + 1)
      updateSubscription(tier, expiresAt)
      
      toast.success(`Successfully upgraded to ${SUBSCRIPTION_PLANS[tier].name} plan!`)
    } catch {
      toast.error('Failed to upgrade subscription')
    } finally {
      setIsUpgrading(null)
    }
  }

  if (!user) return null

  const currentTier = user.subscription_tier || 'free'
  const currentPlan = SUBSCRIPTION_PLANS[currentTier]
  
  const profile = user.role === 'farmer' ? farmerProfile : 
                  user.role === 'buyer' ? buyerProfile : 
                  user.role === 'expert' ? expertProfile : null

  const menuItems = [
    { icon: Settings, label: 'Settings', href: '/settings' },
    { icon: Bell, label: 'Notifications', href: '/notifications' },
    { icon: Shield, label: 'Privacy & Security', href: '/privacy' },
    { icon: HelpCircle, label: 'Help & Support', href: '/help' },
  ]

  const cropUsagePercent = currentPlan.maxCrops === Infinity 
    ? 0 
    : (currentCropCount / currentPlan.maxCrops) * 100
  
  const livestockUsagePercent = currentPlan.maxLivestock === Infinity 
    ? 0 
    : (currentLivestockCount / currentPlan.maxLivestock) * 100

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-6 pb-12 rounded-b-3xl">
        <h1 className="text-xl font-bold text-center mb-6">Profile</h1>
        
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border-4 border-white/30">
              {user.profile_image ? (
                <Image 
                  src={user.profile_image} 
                  alt={user.name} 
                  width={96} 
                  height={96} 
                  className="object-cover"
                />
              ) : (
                <span className="text-3xl font-bold">{user.name.charAt(0)}</span>
              )}
            </div>
            {currentTier === 'premium' && (
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center border-2 border-white">
                <Crown className="h-4 w-4 text-white" />
              </div>
            )}
          </div>
          <h2 className="text-xl font-bold mt-4">{user.name}</h2>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="secondary" className="bg-white/20 text-primary-foreground">
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </Badge>
            <Badge className={tierBadgeColors[currentTier]}>
              {currentPlan.name}
            </Badge>
          </div>
        </div>
      </header>

      <main className="px-4 -mt-6">
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            {/* Contact Info */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {user.phone && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Phone className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{user.phone}</p>
                    </div>
                  </div>
                )}
                {user.email && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{user.email}</p>
                    </div>
                  </div>
                )}
                {profile && 'region' in profile && profile.region && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-medium">{profile.region}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Farmer-specific info */}
            {user.role === 'farmer' && farmerProfile && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Farm Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Farm Name</span>
                    <span className="font-medium">{farmerProfile.farm_name || 'Not set'}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Farming Type</span>
                    <span className="font-medium capitalize">{farmerProfile.farming_type}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Farm Size</span>
                    <span className="font-medium">{farmerProfile.farm_size_hectares} hectares</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Experience</span>
                    <span className="font-medium">{farmerProfile.years_experience} years</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Menu Items */}
            <Card>
              <CardContent className="p-0">
                {menuItems.map((item, index) => (
                  <button
                    key={item.label}
                    onClick={() => router.push(item.href)}
                    className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="h-5 w-5 text-muted-foreground" />
                      <span>{item.label}</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    {index < menuItems.length - 1 && <Separator className="absolute bottom-0 left-16 right-0" />}
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Logout Button */}
            <Button 
              variant="destructive" 
              className="w-full h-12"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Logging out...
                </>
              ) : (
                <>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log Out
                </>
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground pt-4">
              AgroTech Mobile v1.0.0
            </p>
          </TabsContent>

          <TabsContent value="subscription" className="space-y-4">
            {/* Current Plan Usage */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Current Plan</CardTitle>
                  <Badge className={tierBadgeColors[currentTier]}>
                    {currentPlan.name}
                  </Badge>
                </div>
                {currentPlan.price > 0 && (
                  <CardDescription>
                    N${currentPlan.price}/month
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Crop Usage */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Sprout className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Crops</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {currentCropCount} / {currentPlan.maxCrops === Infinity ? 'Unlimited' : currentPlan.maxCrops}
                    </span>
                  </div>
                  {currentPlan.maxCrops !== Infinity && (
                    <Progress value={cropUsagePercent} className="h-2" />
                  )}
                </div>

                {/* Livestock Usage */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <PawPrint className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Livestock</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {currentLivestockCount} / {currentPlan.maxLivestock === Infinity ? 'Unlimited' : currentPlan.maxLivestock}
                    </span>
                  </div>
                  {currentPlan.maxLivestock !== Infinity && (
                    <Progress value={livestockUsagePercent} className="h-2" />
                  )}
                </div>

                {/* Features */}
                <div className="pt-2">
                  <p className="text-sm font-medium mb-2">Included Features</p>
                  <ul className="space-y-2">
                    {currentPlan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Upgrade Options */}
            <div className="space-y-3">
              <h3 className="font-semibold">Available Plans</h3>
              
              {(['free', 'standard', 'premium'] as SubscriptionTier[]).map((tier) => {
                const plan = SUBSCRIPTION_PLANS[tier]
                const Icon = tierIcons[tier]
                const isCurrentPlan = tier === currentTier
                const isUpgrade = tier !== 'free' && 
                  (currentTier === 'free' || (currentTier === 'standard' && tier === 'premium'))
                const isDowngrade = !isCurrentPlan && !isUpgrade && tier !== 'free'

                return (
                  <Card 
                    key={tier} 
                    className={`relative overflow-hidden ${
                      isCurrentPlan ? 'border-primary ring-1 ring-primary' : ''
                    } ${tier === 'premium' ? 'border-amber-300' : ''}`}
                  >
                    {tier === 'premium' && (
                      <div className="absolute top-0 right-0 bg-amber-500 text-white text-xs px-3 py-1 rounded-bl-lg font-medium">
                        Best Value
                      </div>
                    )}
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${tierColors[tier]}`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{plan.name}</h4>
                            {isCurrentPlan && (
                              <Badge variant="secondary" className="text-xs">Current</Badge>
                            )}
                          </div>
                          <p className="text-2xl font-bold mt-1">
                            {plan.price === 0 ? 'Free' : `N$${plan.price}`}
                            {plan.price > 0 && <span className="text-sm font-normal text-muted-foreground">/month</span>}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Sprout className="h-3 w-3" />
                              {plan.maxCrops === Infinity ? 'Unlimited' : plan.maxCrops} crops
                            </span>
                            <span className="flex items-center gap-1">
                              <PawPrint className="h-3 w-3" />
                              {plan.maxLivestock === Infinity ? 'Unlimited' : plan.maxLivestock} livestock
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {!isCurrentPlan && isUpgrade && (
                        <Button 
                          className="w-full mt-4"
                          onClick={() => handleUpgrade(tier)}
                          disabled={isUpgrading !== null}
                        >
                          {isUpgrading === tier ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <Zap className="mr-2 h-4 w-4" />
                              Upgrade to {plan.name}
                            </>
                          )}
                        </Button>
                      )}
                      
                      {isDowngrade && (
                        <p className="text-xs text-muted-foreground text-center mt-4">
                          Contact support to downgrade your plan
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Payment Info */}
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium">Secure Payments</p>
                    <p className="text-muted-foreground mt-1">
                      All payments are processed securely. You can cancel anytime from your account settings.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

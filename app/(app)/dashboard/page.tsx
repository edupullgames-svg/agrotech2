'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import useSWR from 'swr'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  Sprout, 
  ShoppingBasket, 
  Bell, 
  ChevronRight,
  Sun,
  Cloud,
  CloudRain,
  Thermometer,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Beef,
  Bird,
  Rabbit,
  Dog,
  Cat,
  Crown,
  Zap,
  BookOpen,
  ArrowRight
} from 'lucide-react'
import { useAuthStore, useNotificationStore } from '@/lib/store'
import { format } from 'date-fns'
import { SUBSCRIPTION_PLANS, CROP_STAGE_LABELS, type CropPlanting, type Animal } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then(res => res.json())

// Livestock type icons (replacing emojis)
const livestockIcons: Record<string, React.ElementType> = {
  cattle: Beef,
  goat: Rabbit,
  sheep: Dog,
  pig: Cat,
  poultry: Bird,
  donkey: Dog,
  horse: Dog,
}

interface DashboardData {
  crops: {
    active: number
    total: number
    plantings: (CropPlanting & { crop_name: string })[]
  }
  livestock: {
    active: number
    total: number
    animals: Animal[]
  }
  marketplace: {
    listings: number
    pendingOrders: number
  }
  notifications: {
    unread: number
  }
}

export default function DashboardPage() {
  const { user, farmerProfile, buyerProfile } = useAuthStore()
  const { unreadCount } = useNotificationStore()
  const [greeting, setGreeting] = useState('')

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good morning')
    else if (hour < 17) setGreeting('Good afternoon')
    else setGreeting('Good evening')
  }, [])

  if (user?.role === 'farmer') {
    return <FarmerDashboard greeting={greeting} user={user} profile={farmerProfile} notifications={unreadCount} />
  }

  if (user?.role === 'buyer') {
    return <BuyerDashboard greeting={greeting} user={user} profile={buyerProfile} notifications={unreadCount} />
  }

  if (user?.role === 'expert') {
    return <ExpertDashboard greeting={greeting} user={user} notifications={unreadCount} />
  }

  return <AdminDashboard greeting={greeting} user={user} notifications={unreadCount} />
}

function FarmerDashboard({ 
  greeting, 
  user, 
  profile, 
  notifications 
}: { 
  greeting: string
  user: any
  profile: any
  notifications: number
}) {
  // Fetch real data from APIs
  const { data: plantingsData, isLoading: plantingsLoading } = useSWR('/api/plantings', fetcher)
  const { data: animalsData, isLoading: animalsLoading } = useSWR('/api/livestock/animals', fetcher)
  const { data: ordersData, isLoading: ordersLoading } = useSWR('/api/marketplace/orders', fetcher)
  const { data: listingsData } = useSWR('/api/marketplace/listings?type=mine', fetcher)
  
  const isLoading = plantingsLoading || animalsLoading || ordersLoading
  
  // Process data
  const plantings = plantingsData?.plantings || []
  const activePlantings = plantings.filter((p: CropPlanting) => p.status === 'active')
  const animals = animalsData?.animals || []
  const activeAnimals = animals.filter((a: Animal) => a.status === 'active')
  const pendingOrders = ordersData?.orders?.filter((o: { status: string }) => o.status === 'pending') || []
  const activeListings = (listingsData?.listings || []).filter((l: { status: string }) => l.status === 'active')
  
  // Subscription info
  const subscriptionTier = (user?.subscription_tier || 'free') as keyof typeof SUBSCRIPTION_PLANS
  const plan = SUBSCRIPTION_PLANS[subscriptionTier]
  const cropUsagePercent = plan.maxCrops === Infinity ? 0 : (activePlantings.length / plan.maxCrops) * 100
  const livestockUsagePercent = plan.maxLivestock === Infinity ? 0 : (activeAnimals.length / plan.maxLivestock) * 100

  // Real weather data from Open-Meteo, keyed on the farmer's region
  const region = profile?.region || 'Khomas'
  const { data: weatherData } = useSWR(`/api/weather?region=${encodeURIComponent(region)}`, fetcher, {
    revalidateOnFocus: false,
    refreshInterval: 1800000,
  })
  const weatherGroupIcons: Record<string, React.ElementType> = {
    clear: Sun,
    cloudy: Cloud,
    rain: CloudRain,
    storm: CloudRain,
  }
  const weather = {
    temp: weatherData?.current?.temp ?? null,
    condition: weatherData?.current?.condition ?? 'Loading…',
    humidity: weatherData?.current?.humidity ?? null,
    rainfall: weatherData?.current?.precipitation ?? null,
    icon: weatherGroupIcons[weatherData?.current?.group] || Sun,
  }

  // Check if user is new (no crops or livestock)
  const isNewUser = activePlantings.length === 0 && activeAnimals.length === 0

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 pb-8 rounded-b-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                {user.profile_image ? (
                  <Image src={user.profile_image} alt={user.name} width={48} height={48} className="object-cover" />
                ) : (
                  <span className="text-lg font-bold">{user.name.charAt(0)}</span>
                )}
              </div>
              {subscriptionTier === 'premium' && (
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center">
                  <Crown className="h-3 w-3 text-white" />
                </div>
              )}
            </div>
            <div>
              <p className="text-sm text-primary-foreground/80">{greeting}</p>
              <h1 className="text-lg font-bold">{user.name}</h1>
            </div>
          </div>
          <Link href="/notifications" className="relative p-2">
            <Bell className="h-6 w-6" />
            {notifications > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                {notifications}
              </span>
            )}
          </Link>
        </div>

        {/* Weather Card */}
        <Card className="bg-white/10 border-0 text-primary-foreground">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <weather.icon className="h-10 w-10" />
                <div>
                  <p className="text-2xl font-bold">{weather.temp !== null ? `${weather.temp}°C` : '—'}</p>
                  <p className="text-sm text-primary-foreground/80">{weather.condition}</p>
                </div>
              </div>
              <div className="text-right text-sm">
                <div className="flex items-center gap-1 justify-end">
                  <Thermometer className="h-4 w-4" />
                  <span>Humidity: {weather.humidity !== null ? `${weather.humidity}%` : '—'}</span>
                </div>
                <div className="flex items-center gap-1 justify-end mt-1">
                  <CloudRain className="h-4 w-4" />
                  <span>Rain: {weather.rainfall !== null ? `${weather.rainfall}mm` : '—'}</span>
                </div>
              </div>
            </div>
            <p className="text-xs mt-3 text-primary-foreground/80">
              {profile?.region || 'Namibia'} - {format(new Date(), 'EEEE, MMMM d')}
            </p>
          </CardContent>
        </Card>
      </header>

      <main className="px-4 -mt-4 space-y-6 pb-24">
        {/* Welcome Message for New Users */}
        {isNewUser && !isLoading && (
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Sprout className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">Welcome to AgroTech!</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Start by adding your first crop or livestock to begin tracking your farm activities.
                  </p>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" asChild>
                      <Link href="/crops/new">
                        <Sprout className="mr-2 h-4 w-4" />
                        Add First Crop
                      </Link>
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <Link href="/livestock/new">
                        <Beef className="mr-2 h-4 w-4" />
                        Add Livestock
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Subscription Usage */}
        {subscriptionTier !== 'premium' && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Badge variant={subscriptionTier === 'standard' ? 'default' : 'secondary'}>
                    {plan.name} Plan
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/profile?tab=subscription" className="text-xs">
                    <Zap className="mr-1 h-3 w-3" />
                    Upgrade
                  </Link>
                </Button>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Crops</span>
                    <span>{activePlantings.length}/{plan.maxCrops}</span>
                  </div>
                  <Progress value={cropUsagePercent} className="h-1.5" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Livestock</span>
                    <span>{activeAnimals.length}/{plan.maxLivestock}</span>
                  </div>
                  <Progress value={livestockUsagePercent} className="h-1.5" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-5 w-5 mb-2" />
                  <Skeleton className="h-8 w-16 mb-1" />
                  <Skeleton className="h-3 w-20" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Link href="/crops">
              <Card className="hover:shadow-md transition-shadow h-full">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <Sprout className="h-5 w-5 text-green-600" />
                    {activePlantings.length > 0 && (
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-2">{activePlantings.length}</p>
                  <p className="text-xs text-muted-foreground">Active Crops</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/livestock">
              <Card className="hover:shadow-md transition-shadow h-full">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <Beef className="h-5 w-5 text-amber-600" />
                    {activeAnimals.length > 0 && (
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-2">{activeAnimals.length}</p>
                  <p className="text-xs text-muted-foreground">Livestock</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/marketplace">
              <Card className="hover:shadow-md transition-shadow h-full">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <ShoppingBasket className="h-5 w-5 text-blue-600" />
                    {activeListings.length > 0 && (
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-2">{activeListings.length}</p>
                  <p className="text-xs text-muted-foreground">Listings</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/orders">
              <Card className="hover:shadow-md transition-shadow h-full">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <TrendingUp className="h-5 w-5 text-purple-600" />
                    {pendingOrders.length > 0 && (
                      <Badge className="text-xs bg-purple-500">+{pendingOrders.length}</Badge>
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-2">{pendingOrders.length}</p>
                  <p className="text-xs text-muted-foreground">Pending Orders</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        )}

        {/* Quick Actions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-2">
            <Button variant="outline" className="flex-col h-auto py-3" asChild>
              <Link href="/crops/new">
                <Sprout className="h-5 w-5 mb-1 text-primary" />
                <span className="text-xs">Add Crop</span>
              </Link>
            </Button>
            <Button variant="outline" className="flex-col h-auto py-3" asChild>
              <Link href="/livestock/new">
                <Beef className="h-5 w-5 mb-1 text-primary" />
                <span className="text-xs">Add Animal</span>
              </Link>
            </Button>
            <Button variant="outline" className="flex-col h-auto py-3" asChild>
              <Link href="/marketplace/new">
                <Plus className="h-5 w-5 mb-1 text-primary" />
                <span className="text-xs">New Listing</span>
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Active Crops Section */}
        {activePlantings.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Active Crops</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/crops" className="text-xs text-primary">
                    View All <ChevronRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {activePlantings.slice(0, 3).map((planting: CropPlanting & { crop_name: string }) => (
                <Link key={planting.id} href={`/crops/${planting.id}`}>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                    <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center">
                      <Sprout className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{planting.crop_name}</p>
                      <p className="text-xs text-muted-foreground">{planting.field_name}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {CROP_STAGE_LABELS[planting.current_stage]}
                    </Badge>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Active Livestock Section */}
        {activeAnimals.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Livestock</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/livestock" className="text-xs text-primary">
                    View All <ChevronRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeAnimals.slice(0, 3).map((animal: Animal & { breed_name?: string }) => {
                const Icon = livestockIcons[animal.type] || Beef
                return (
                  <Link key={animal.id} href={`/livestock/${animal.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-amber-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{animal.name || animal.tag_number}</p>
                        <p className="text-xs text-muted-foreground capitalize">{animal.type} - {animal.breed_name || 'Unknown breed'}</p>
                      </div>
                      <Badge variant={animal.gender === 'male' ? 'default' : 'secondary'} className="text-xs">
                        {animal.gender}
                      </Badge>
                    </div>
                  </Link>
                )
              })}
            </CardContent>
          </Card>
        )}

        {/* Farming Guides Card - Show for new users */}
        {isNewUser && !isLoading && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <BookOpen className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Farming Guides</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    When you add a crop, you&apos;ll get access to comprehensive farming guides with step-by-step instructions.
                  </p>
                  <Button variant="link" className="px-0 h-auto mt-2" asChild>
                    <Link href="/crops/new">
                      Get Started <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}

function BuyerDashboard({ 
  greeting, 
  user, 
  profile, 
  notifications 
}: { 
  greeting: string
  user: any
  profile: any
  notifications: number
}) {
  return (
    <div className="min-h-screen">
      <header className="bg-primary text-primary-foreground p-4 pb-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-lg font-bold">{user.name.charAt(0)}</span>
            </div>
            <div>
              <p className="text-sm text-primary-foreground/80">{greeting}</p>
              <h1 className="text-lg font-bold">{user.name}</h1>
            </div>
          </div>
          <Link href="/notifications" className="relative p-2">
            <Bell className="h-6 w-6" />
            {notifications > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                {notifications}
              </span>
            )}
          </Link>
        </div>
        <p className="text-sm text-primary-foreground/80">
          {profile?.business_name || 'Individual Buyer'} - {profile?.region || 'Namibia'}
        </p>
      </header>

      <main className="px-4 py-6 space-y-6 pb-24">
        <Card>
          <CardHeader>
            <CardTitle>Browse Fresh Produce</CardTitle>
            <CardDescription>
              Discover fresh crops and livestock directly from local farmers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/marketplace">
                <ShoppingBasket className="mr-2 h-4 w-4" />
                Browse Marketplace
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">My Orders</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/orders" className="text-xs text-primary">
                  View All <ChevronRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <ShoppingBasket className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No orders yet</p>
              <p className="text-sm">Your pre-orders will appear here</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

function ExpertDashboard({ 
  greeting, 
  user, 
  notifications 
}: { 
  greeting: string
  user: any
  notifications: number
}) {
  return (
    <div className="min-h-screen">
      <header className="bg-primary text-primary-foreground p-4 pb-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-lg font-bold">{user.name.charAt(0)}</span>
            </div>
            <div>
              <p className="text-sm text-primary-foreground/80">{greeting}</p>
              <h1 className="text-lg font-bold">{user.name}</h1>
            </div>
          </div>
          <Link href="/notifications" className="relative p-2">
            <Bell className="h-6 w-6" />
            {notifications > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-destructive text-xs rounded-full flex items-center justify-center">
                {notifications}
              </span>
            )}
          </Link>
        </div>
        <Badge variant="secondary" className="bg-white/20 text-primary-foreground">
          Agricultural Expert
        </Badge>
      </header>

      <main className="px-4 py-6 space-y-6 pb-24">
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-primary">0</p>
              <p className="text-sm text-muted-foreground">Consultations</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-primary">0</p>
              <p className="text-sm text-muted-foreground">Farmers Helped</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Consultation Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <p>No pending requests</p>
              <p className="text-sm">New consultation requests will appear here</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

function AdminDashboard({ 
  greeting, 
  user, 
  notifications 
}: { 
  greeting: string
  user: any
  notifications: number
}) {
  return (
    <div className="min-h-screen">
      <header className="bg-primary text-primary-foreground p-4 pb-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-lg font-bold">{user.name.charAt(0)}</span>
            </div>
            <div>
              <p className="text-sm text-primary-foreground/80">{greeting}</p>
              <h1 className="text-lg font-bold">{user.name}</h1>
            </div>
          </div>
          <Link href="/notifications" className="relative p-2">
            <Bell className="h-6 w-6" />
            {notifications > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-destructive text-xs rounded-full flex items-center justify-center">
                {notifications}
              </span>
            )}
          </Link>
        </div>
        <Badge variant="secondary" className="bg-white/20 text-primary-foreground">
          Administrator
        </Badge>
      </header>

      <main className="px-4 py-6 space-y-6 pb-24">
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-primary">0</p>
              <p className="text-sm text-muted-foreground">Total Users</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-primary">0</p>
              <p className="text-sm text-muted-foreground">Active Listings</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Admin Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/admin">Go to Admin Panel</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

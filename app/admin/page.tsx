'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  Users, 
  Sprout, 
  PawPrint,
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Activity,
  DollarSign,
  Eye,
  UserPlus,
  Package,
  AlertCircle,
  CheckCircle2,
  Clock
} from 'lucide-react'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts'

interface DashboardStats {
  totalUsers: number
  totalFarmers: number
  totalBuyers: number
  totalExperts: number
  totalCrops: number
  totalLivestock: number
  activeListings: number
  pendingOrders: number
  totalRevenue: number
  monthlyGrowth: number
}

interface RecentUser {
  id: number
  name: string
  email: string
  role: string
  created_at: string
  profile_image?: string
}

interface RecentOrder {
  id: number
  buyer_name: string
  listing_title: string
  total_price: number
  status: string
  created_at: string
}

const userGrowthData = [
  { month: 'Jan', users: 120, farmers: 80, buyers: 40 },
  { month: 'Feb', users: 150, farmers: 95, buyers: 55 },
  { month: 'Mar', users: 200, farmers: 130, buyers: 70 },
  { month: 'Apr', users: 280, farmers: 180, buyers: 100 },
  { month: 'May', users: 350, farmers: 220, buyers: 130 },
  { month: 'Jun', users: 450, farmers: 290, buyers: 160 },
]

const cropDistribution = [
  { name: 'Grains', value: 35, color: '#22c55e' },
  { name: 'Vegetables', value: 28, color: '#3b82f6' },
  { name: 'Fruits', value: 20, color: '#f59e0b' },
  { name: 'Legumes', value: 12, color: '#8b5cf6' },
  { name: 'Root Crops', value: 5, color: '#ec4899' },
]

const regionActivity = [
  { region: 'Khomas', farmers: 120, listings: 45 },
  { region: 'Erongo', farmers: 85, listings: 32 },
  { region: 'Oshana', farmers: 95, listings: 28 },
  { region: 'Omusati', farmers: 78, listings: 24 },
  { region: 'Kavango', farmers: 65, listings: 20 },
]

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalFarmers: 0,
    totalBuyers: 0,
    totalExperts: 0,
    totalCrops: 0,
    totalLivestock: 0,
    activeListings: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    monthlyGrowth: 0,
  })
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([])
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await fetch('/api/admin/dashboard')
        if (res.ok) {
          const data = await res.json()
          setStats(data.stats)
          setRecentUsers(data.recentUsers || [])
          setRecentOrders(data.recentOrders || [])
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
        // Use mock data for demo
        setStats({
          totalUsers: 456,
          totalFarmers: 312,
          totalBuyers: 98,
          totalExperts: 45,
          totalCrops: 12,
          totalLivestock: 892,
          activeListings: 67,
          pendingOrders: 23,
          totalRevenue: 125000,
          monthlyGrowth: 12.5,
        })
        setRecentUsers([
          { id: 1, name: 'John Farmer', email: 'john@farm.com', role: 'farmer', created_at: new Date().toISOString() },
          { id: 2, name: 'Sarah Buyer', email: 'sarah@market.com', role: 'buyer', created_at: new Date().toISOString() },
          { id: 3, name: 'Mike Expert', email: 'mike@agro.com', role: 'expert', created_at: new Date().toISOString() },
        ])
        setRecentOrders([
          { id: 1, buyer_name: 'Market Co', listing_title: 'Fresh Tomatoes', total_price: 2500, status: 'pending', created_at: new Date().toISOString() },
          { id: 2, buyer_name: 'Food Ltd', listing_title: 'Organic Maize', total_price: 8500, status: 'accepted', created_at: new Date().toISOString() },
        ])
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const statCards = [
    { 
      label: 'Total Users', 
      value: stats.totalUsers, 
      icon: Users, 
      trend: '+12%',
      trendUp: true,
      color: 'bg-blue-500',
      href: '/admin/users'
    },
    { 
      label: 'Active Farmers', 
      value: stats.totalFarmers, 
      icon: Sprout, 
      trend: '+8%',
      trendUp: true,
      color: 'bg-green-500',
      href: '/admin/users?role=farmer'
    },
    { 
      label: 'Total Livestock', 
      value: stats.totalLivestock, 
      icon: PawPrint, 
      trend: '+15%',
      trendUp: true,
      color: 'bg-amber-500',
      href: '/admin/livestock'
    },
    { 
      label: 'Active Listings', 
      value: stats.activeListings, 
      icon: Package, 
      trend: '+5%',
      trendUp: true,
      color: 'bg-purple-500',
      href: '/admin/marketplace'
    },
    { 
      label: 'Pending Orders', 
      value: stats.pendingOrders, 
      icon: ShoppingCart, 
      trend: '-3%',
      trendUp: false,
      color: 'bg-orange-500',
      href: '/admin/orders'
    },
    { 
      label: 'Revenue (NAD)', 
      value: `N$${(stats.totalRevenue / 1000).toFixed(0)}k`, 
      icon: DollarSign, 
      trend: '+18%',
      trendUp: true,
      color: 'bg-emerald-500',
      href: '/admin/reports'
    },
  ]

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'farmer': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'buyer': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'expert': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      case 'admin': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' }
      case 'accepted': return { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' }
      case 'rejected': return { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10' }
      default: return { icon: Clock, color: 'text-gray-500', bg: 'bg-gray-500/10' }
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-24 mb-4" />
                <div className="h-8 bg-muted rounded w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold mb-1">Welcome to AgroTech Admin</h2>
              <p className="text-primary-foreground/80">
                Manage your farming platform efficiently with real-time insights
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" asChild>
                <Link href="/admin/users">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add User
                </Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link href="/admin/reports">
                  <Activity className="mr-2 h-4 w-4" />
                  View Reports
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="hover:shadow-lg transition-all hover:scale-[1.02] cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-xl ${stat.color}`}>
                    <stat.icon className="h-5 w-5 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 text-sm font-medium ${
                    stat.trendUp ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.trendUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {stat.trend}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">User Growth</CardTitle>
            <CardDescription>Monthly user registrations by type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userGrowthData}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorFarmers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="users" 
                    stroke="#3b82f6" 
                    fillOpacity={1} 
                    fill="url(#colorUsers)" 
                    strokeWidth={2}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="farmers" 
                    stroke="#22c55e" 
                    fillOpacity={1} 
                    fill="url(#colorFarmers)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Crop Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Crop Distribution</CardTitle>
            <CardDescription>Active crops by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-8">
              <div className="h-[200px] w-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={cropDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {cropDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {cropDistribution.map((item) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-muted-foreground">{item.name}</span>
                    <span className="text-sm font-medium ml-auto">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Region Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Regional Activity</CardTitle>
          <CardDescription>Farmer distribution and marketplace listings by region</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionActivity} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="#6b7280" fontSize={12} />
                <YAxis dataKey="region" type="category" stroke="#6b7280" fontSize={12} width={80} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }} 
                />
                <Bar dataKey="farmers" fill="#22c55e" radius={[0, 4, 4, 0]} name="Farmers" />
                <Bar dataKey="listings" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Listings" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Recent Users</CardTitle>
              <CardDescription>Latest user registrations</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/users">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No recent users</p>
              ) : (
                recentUsers.map((user) => (
                  <div key={user.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.profile_image} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <Badge className={cn("capitalize", getRoleBadgeColor(user.role))}>
                      {user.role}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Recent Orders</CardTitle>
              <CardDescription>Latest marketplace orders</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/orders">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No recent orders</p>
              ) : (
                recentOrders.map((order) => {
                  const statusInfo = getStatusBadge(order.status)
                  return (
                    <div key={order.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className={`p-2 rounded-lg ${statusInfo.bg}`}>
                        <statusInfo.icon className={`h-5 w-5 ${statusInfo.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{order.listing_title}</p>
                        <p className="text-xs text-muted-foreground truncate">{order.buyer_name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">N${order.total_price.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground capitalize">{order.status}</p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Health */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">System Health</CardTitle>
          <CardDescription>Platform performance metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Server Uptime</span>
                <span className="font-medium">99.9%</span>
              </div>
              <Progress value={99.9} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Database Usage</span>
                <span className="font-medium">42%</span>
              </div>
              <Progress value={42} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">API Response Time</span>
                <span className="font-medium">120ms</span>
              </div>
              <Progress value={88} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

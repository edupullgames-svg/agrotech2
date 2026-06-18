'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Droplets,
  Sprout,
  Bug,
  Calendar,
  AlertTriangle,
  Info,
  Trash2,
  Settings
} from 'lucide-react'
import { useNotificationStore } from '@/lib/store'
import type { Notification, NotificationType } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'

const fetcher = (url: string) => fetch(url).then(res => res.json())

const notificationIcons: Record<NotificationType, React.ElementType> = {
  task: Calendar,
  weather: AlertTriangle,
  market: Info,
  health: AlertTriangle,
  system: Info,
  water_reminder: Droplets,
  fertilizer_reminder: Sprout,
  pest_check: Bug,
  stage_change: Sprout,
  harvest_countdown: Calendar,
}

const notificationColors: Record<NotificationType, string> = {
  task: 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400',
  weather: 'bg-amber-100 text-amber-600 dark:bg-amber-900 dark:text-amber-400',
  market: 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400',
  health: 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400',
  system: 'bg-gray-100 text-gray-600 dark:bg-gray-900 dark:text-gray-400',
  water_reminder: 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400',
  fertilizer_reminder: 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400',
  pest_check: 'bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-400',
  stage_change: 'bg-teal-100 text-teal-600 dark:bg-teal-900 dark:text-teal-400',
  harvest_countdown: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-400',
}

const priorityColors: Record<string, string> = {
  low: 'border-l-gray-400',
  medium: 'border-l-amber-500',
  high: 'border-l-red-500',
}

export default function NotificationsPage() {
  const { notifications, setNotifications, markAsRead, markAllAsRead, unreadCount } = useNotificationStore()
  const { data, isLoading, mutate } = useSWR('/api/notifications', fetcher)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    if (data?.notifications) {
      setNotifications(data.notifications)
    }
  }, [data, setNotifications])

  const handleMarkAsRead = async (id: number) => {
    markAsRead(id)
    await fetch(`/api/notifications/${id}/read`, { method: 'POST' })
    mutate()
  }

  const handleMarkAllAsRead = async () => {
    markAllAsRead()
    await fetch('/api/notifications/read-all', { method: 'POST' })
    mutate()
  }

  const filteredNotifications = notifications.filter((n: Notification) => {
    if (activeTab === 'all') return true
    if (activeTab === 'unread') return !n.is_read
    if (activeTab === 'crops') return ['water_reminder', 'fertilizer_reminder', 'pest_check', 'stage_change', 'harvest_countdown'].includes(n.type)
    if (activeTab === 'alerts') return ['health', 'weather', 'system'].includes(n.type)
    return true
  })

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div>
              <h1 className="font-semibold">Notifications</h1>
              {unreadCount > 0 && (
                <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={handleMarkAllAsRead}>
                <CheckCheck className="h-4 w-4 mr-1" />
                Mark all read
              </Button>
            )}
            <Button variant="ghost" size="icon" asChild>
              <Link href="/settings/notifications">
                <Settings className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="p-4">
        {/* Filter Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">
              Unread
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="crops">Crops</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Notifications List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-3/4 mb-2" />
                      <Skeleton className="h-3 w-full mb-2" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <BellOff className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="font-medium">No notifications</p>
              <p className="text-sm text-muted-foreground mt-1">
                {activeTab === 'unread' 
                  ? "You're all caught up!" 
                  : 'Notifications will appear here when you have updates about your crops and livestock.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification: Notification) => {
              const Icon = notificationIcons[notification.type] || Bell
              const colorClass = notificationColors[notification.type] || notificationColors.system
              const priorityClass = priorityColors[notification.priority] || priorityColors.low

              return (
                <Card 
                  key={notification.id} 
                  className={`border-l-4 ${priorityClass} ${!notification.is_read ? 'bg-muted/30' : ''}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${colorClass}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className={`font-medium text-sm ${!notification.is_read ? '' : 'text-muted-foreground'}`}>
                            {notification.title}
                          </h3>
                          {!notification.is_read && (
                            <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                          </span>
                          <div className="flex items-center gap-2">
                            {notification.action_url && (
                              <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                                <Link href={notification.action_url}>View</Link>
                              </Button>
                            )}
                            {!notification.is_read && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 text-xs"
                                onClick={() => handleMarkAsRead(notification.id)}
                              >
                                <Check className="h-3 w-3 mr-1" />
                                Mark read
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Notification Info */}
        {filteredNotifications.length > 0 && (
          <Card className="mt-6 bg-muted/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium">About Notifications</p>
                  <p className="text-muted-foreground mt-1">
                    You receive automatic reminders for watering, fertilizing, and pest checks based on 
                    your crop&apos;s growth stage. Upgrade to Premium for priority notifications.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}

import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query } from '@/lib/db'
import type { Notification } from '@/lib/types'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const notifications = await query<Notification[]>(
      `SELECT * FROM notifications 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [user.id]
    )

    const unreadCount = notifications.filter(n => !n.is_read).length

    return NextResponse.json({ 
      notifications,
      unreadCount
    })
  } catch (error) {
    console.error('Get notifications error:', error)
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
  }
}

export async function POST() {
  // This endpoint would be called by a cron job to generate notifications
  // For now, return a placeholder response
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // In production, this would be called by a background job
    // to generate stage-based notifications for all active plantings
    
    return NextResponse.json({ 
      success: true, 
      message: 'Notification generation triggered' 
    })
  } catch (error) {
    console.error('Generate notifications error:', error)
    return NextResponse.json({ error: 'Failed to generate notifications' }, { status: 500 })
  }
}

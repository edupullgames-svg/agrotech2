import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user counts by role
    const userStats = await query<{ role: string; count: number }[]>(`
      SELECT role, COUNT(*) as count 
      FROM users 
      WHERE is_active = true 
      GROUP BY role
    `)

    // Get total livestock count
    const livestockCount = await query<{ count: number }[]>(`
      SELECT COUNT(*) as count FROM animals WHERE status = 'active'
    `)

    // Get active listings count
    const listingsCount = await query<{ count: number }[]>(`
      SELECT COUNT(*) as count FROM market_listings WHERE status = 'active'
    `)

    // Get pending orders count
    const ordersCount = await query<{ count: number }[]>(`
      SELECT COUNT(*) as count FROM pre_orders WHERE status = 'pending'
    `)

    // Get total revenue
    const revenue = await query<{ total: number }[]>(`
      SELECT COALESCE(SUM(total_price), 0) as total 
      FROM pre_orders 
      WHERE status = 'completed'
    `)

    // Get crops count
    const cropsCount = await query<{ count: number }[]>(`
      SELECT COUNT(*) as count FROM crops
    `)

    // Get recent users
    const recentUsers = await query(`
      SELECT id, name, email, phone, role, profile_image, created_at 
      FROM users 
      ORDER BY created_at DESC 
      LIMIT 5
    `)

    // Get recent orders
    const recentOrders = await query(`
      SELECT 
        po.id,
        po.total_price,
        po.status,
        po.created_at,
        ml.title as listing_title,
        u.name as buyer_name
      FROM pre_orders po
      JOIN market_listings ml ON po.listing_id = ml.id
      JOIN buyer_profiles bp ON po.buyer_id = bp.id
      JOIN users u ON bp.user_id = u.id
      ORDER BY po.created_at DESC
      LIMIT 5
    `)

    // Calculate stats
    const stats = {
      totalUsers: userStats.reduce((acc, curr) => acc + Number(curr.count), 0),
      totalFarmers: Number(userStats.find(s => s.role === 'farmer')?.count || 0),
      totalBuyers: Number(userStats.find(s => s.role === 'buyer')?.count || 0),
      totalExperts: Number(userStats.find(s => s.role === 'expert')?.count || 0),
      totalCrops: Number(cropsCount[0]?.count || 0),
      totalLivestock: Number(livestockCount[0]?.count || 0),
      activeListings: Number(listingsCount[0]?.count || 0),
      pendingOrders: Number(ordersCount[0]?.count || 0),
      totalRevenue: Number(revenue[0]?.total || 0),
      monthlyGrowth: 12.5, // This would be calculated from historical data
    }

    return NextResponse.json({
      stats,
      recentUsers,
      recentOrders,
    })
  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}

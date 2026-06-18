import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    let sql = `
      SELECT 
        po.*,
        ml.title as listing_title,
        bu.name as buyer_name,
        bu.email as buyer_email,
        fu.name as farmer_name
      FROM pre_orders po
      JOIN market_listings ml ON po.listing_id = ml.id
      JOIN buyer_profiles bp ON po.buyer_id = bp.id
      JOIN users bu ON bp.user_id = bu.id
      JOIN farmer_profiles fp ON ml.farmer_id = fp.id
      JOIN users fu ON fp.user_id = fu.id
      WHERE 1=1
    `
    const params: unknown[] = []

    if (status && status !== 'all') {
      sql += ` AND po.status = ?`
      params.push(status)
    }

    if (search) {
      sql += ` AND (ml.title LIKE ? OR bu.name LIKE ?)`
      const searchPattern = `%${search}%`
      params.push(searchPattern, searchPattern)
    }

    sql += ` ORDER BY po.created_at DESC`

    const orders = await query(sql, params)

    return NextResponse.json({ orders })
  } catch (error) {
    console.error('Get orders error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

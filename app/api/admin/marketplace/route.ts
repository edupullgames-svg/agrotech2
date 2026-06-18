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
    const type = searchParams.get('type')
    const search = searchParams.get('search')

    let sql = `
      SELECT 
        ml.*,
        u.name as farmer_name,
        u.email as farmer_email
      FROM market_listings ml
      JOIN farmer_profiles fp ON ml.farmer_id = fp.id
      JOIN users u ON fp.user_id = u.id
      WHERE 1=1
    `
    const params: unknown[] = []

    if (status && status !== 'all') {
      sql += ` AND ml.status = ?`
      params.push(status)
    }

    if (type && type !== 'all') {
      sql += ` AND ml.listing_type = ?`
      params.push(type)
    }

    if (search) {
      sql += ` AND (ml.title LIKE ? OR u.name LIKE ?)`
      const searchPattern = `%${search}%`
      params.push(searchPattern, searchPattern)
    }

    sql += ` ORDER BY ml.created_at DESC`

    const listings = await query(sql, params)

    return NextResponse.json({ listings })
  } catch (error) {
    console.error('Get listings error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch listings' },
      { status: 500 }
    )
  }
}

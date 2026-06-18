import { NextRequest, NextResponse } from 'next/server'
import { query, transaction } from '@/lib/db'
import { verifySession } from '@/lib/auth'
import { RowDataPacket, ResultSetHeader } from 'mysql2'

// Get all marketplace listings (for buyers) or farmer's own listings
export async function GET(request: NextRequest) {
  try {
    const session = await verifySession()
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'all', 'mine', 'available'
    const category = searchParams.get('category')
    const region = searchParams.get('region')
    
    let sql = `
      SELECT 
        ml.*,
        u.name as farmer_name,
        u.phone as farmer_phone,
        f.name as farm_name,
        f.region,
        f.address as farm_address,
        ct.name as crop_name,
        ct.category as crop_category,
        p.expected_harvest_date,
        p.current_stage,
        (SELECT COUNT(*) FROM marketplace_orders mo WHERE mo.listing_id = ml.id) as order_count
      FROM marketplace_listings ml
      JOIN users u ON ml.farmer_id = u.id
      JOIN farms f ON ml.farm_id = f.id
      LEFT JOIN plantings p ON ml.planting_id = p.id
      LEFT JOIN crop_types ct ON p.crop_type_id = ct.id
      WHERE 1=1
    `
    const params: any[] = []
    
    if (type === 'mine' && session) {
      sql += ' AND ml.farmer_id = ?'
      params.push(session.userId)
    } else if (type === 'available') {
      sql += ''
    }
    
    if (category) {
      sql += ' AND ct.category = ?'
      params.push(category)
    }
    
    if (region) {
      sql += ' AND f.region = ?'
      params.push(region)
    }
    
    sql += ' ORDER BY ml.created_at DESC'
    
    const listings = await query<RowDataPacket[]>(sql, params)
    
    return NextResponse.json({ listings })
  } catch (error) {
    console.error('Error fetching listings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch listings' },
      { status: 500 }
    )
  }
}

// Create a new marketplace listing (farmers only)
export async function POST(request: NextRequest) {
  try {
    const session = await verifySession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const {
      farm_id,
      planting_id,
      title,
      description,
      image_url,
      location,
      whatsapp_number,
      quantity,
      unit,
      price_per_unit,
      delivery_options,
      accepts_preorders
    } = body
    
    // Validate required fields
    if (!farm_id || !title || !quantity || !unit || !price_per_unit) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // Verify farm ownership
    const farms = await query<RowDataPacket[]>(
      'SELECT id FROM farms WHERE id = ? AND user_id = ?',
      [farm_id, session.userId]
    )
    
    if (farms.length === 0) {
      return NextResponse.json(
        { error: 'Farm not found or not owned by user' },
        { status: 403 }
      )
    }
    
    const result = await query<ResultSetHeader>(
      `INSERT INTO marketplace_listings (
        farmer_id, farm_id, planting_id, title, description, image_url,
        location, whatsapp_number, quantity, available_quantity, unit,
        price_per_unit, delivery_options, accepts_preorders, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        session.userId,
        farm_id,
        planting_id || null,
        title,
        description || null,
        image_url || null,
        location || null,
        whatsapp_number || null,
        quantity,
        quantity, // available_quantity starts same as quantity
        unit,
        price_per_unit,
        delivery_options ? JSON.stringify(delivery_options) : null,
        accepts_preorders ? 1 : 0
      ]
    )
    
    return NextResponse.json({
      success: true,
      listingId: result.insertId
    })
  } catch (error) {
    console.error('Error creating listing:', error)
    return NextResponse.json(
      { error: 'Failed to create listing' },
      { status: 500 }
    )
  }
}



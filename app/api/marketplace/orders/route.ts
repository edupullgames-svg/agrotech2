import { NextRequest, NextResponse } from 'next/server'
import { query, transaction } from '@/lib/db'
import { verifySession } from '@/lib/auth'
import { RowDataPacket, ResultSetHeader } from 'mysql2'

// Get orders (for buyer or farmer)
export async function GET(request: NextRequest) {
  try {
    const session = await verifySession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role') // 'buyer' or 'farmer'
    const status = searchParams.get('status')
    
    let sql = `
      SELECT 
        mo.*,
        ml.title as listing_title,
        ml.unit,
        ml.price_per_unit,
        u_buyer.name as buyer_name,
        u_buyer.phone as buyer_phone,
        u_farmer.name as farmer_name,
        f.name as farm_name,
        f.region
      FROM marketplace_orders mo
      JOIN marketplace_listings ml ON mo.listing_id = ml.id
      JOIN users u_buyer ON mo.buyer_id = u_buyer.id
      JOIN users u_farmer ON ml.farmer_id = u_farmer.id
      JOIN farms f ON ml.farm_id = f.id
      WHERE 1=1
    `
    const params: any[] = []
    
    if (role === 'farmer') {
      sql += ' AND ml.farmer_id = ?'
      params.push(session.userId)
    } else {
      sql += ' AND mo.buyer_id = ?'
      params.push(session.userId)
    }
    
    if (status) {
      sql += ' AND mo.status = ?'
      params.push(status)
    }
    
    sql += ' ORDER BY mo.created_at DESC'
    
    const orders = await query<RowDataPacket[]>(sql, params)
    
    return NextResponse.json({ orders })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

// Create a new order (buyers only)
export async function POST(request: NextRequest) {
  try {
    const session = await verifySession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const {
      listing_id,
      quantity,
      delivery_address,
      delivery_method,
      notes,
      is_preorder
    } = body
    
    if (!listing_id || !quantity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // Check listing availability
    const listings = await query<RowDataPacket[]>(
      `SELECT * FROM marketplace_listings WHERE id = ? AND status = 'active'`,
      [listing_id]
    )
    
    if (listings.length === 0) {
      return NextResponse.json(
        { error: 'Listing not found or not available' },
        { status: 404 }
      )
    }
    
    const listing = listings[0]
    
    // Check quantity
    if (!is_preorder && quantity > listing.available_quantity) {
      return NextResponse.json(
        { error: 'Requested quantity exceeds available quantity' },
        { status: 400 }
      )
    }
    
    if (listing.min_order_quantity && quantity < listing.min_order_quantity) {
      return NextResponse.json(
        { error: `Minimum order quantity is ${listing.min_order_quantity}` },
        { status: 400 }
      )
    }
    
    // Calculate total
    const total_amount = quantity * listing.price_per_unit
    
    // Create order and update listing in transaction
    const result = await transaction(async (connection: any) => {
      // Create order
      const [orderResult] = await connection.execute(
        `INSERT INTO marketplace_orders (
          listing_id, buyer_id, quantity, total_amount,
          delivery_address, delivery_method, notes,
          is_preorder, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          listing_id,
          session.userId,
          quantity,
          total_amount,
          delivery_address || null,
          delivery_method || 'pickup',
          notes || null,
          is_preorder ? 1 : 0
        ]
      )
      
      // Update available quantity if not preorder
      if (!is_preorder) {
        await connection.execute(
          `UPDATE marketplace_listings 
           SET available_quantity = available_quantity - ? 
           WHERE id = ?`,
          [quantity, listing_id]
        )
      }
      
      return orderResult
    })
    
    return NextResponse.json({
      success: true,
      orderId: result.insertId,
      total_amount
    })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}






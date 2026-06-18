import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { verifySession } from '@/lib/auth'
import { RowDataPacket, ResultSetHeader } from 'mysql2'

// Get order details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await verifySession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { id } = await params
    
    const orders = await query<RowDataPacket[]>(
      `SELECT 
        mo.*,
        ml.title as listing_title,
        ml.description as listing_description,
        ml.unit,
        ml.price_per_unit,
        ml.farmer_id,
        u_buyer.full_name as buyer_name,
        u_buyer.phone as buyer_phone,
        u_buyer.email as buyer_email,
        u_farmer.full_name as farmer_name,
        u_farmer.phone as farmer_phone,
        f.name as farm_name,
        f.region,
        f.address as farm_address
      FROM marketplace_orders mo
      JOIN marketplace_listings ml ON mo.listing_id = ml.id
      JOIN users u_buyer ON mo.buyer_id = u_buyer.id
      JOIN users u_farmer ON ml.farmer_id = u_farmer.id
      JOIN farms f ON ml.farm_id = f.id
      WHERE mo.id = ?`,
      [id]
    )
    
    if (orders.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }
    
    const order = orders[0]
    
    // Check authorization
    if (order.buyer_id !== session.userId && order.farmer_id !== session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }
    
    return NextResponse.json({ order })
  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    )
  }
}

// Update order status (farmer or buyer depending on action)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await verifySession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { id } = await params
    const body = await request.json()
    const { status, notes } = body
    
    // Get order with listing info
    const orders = await query<RowDataPacket[]>(
      `SELECT mo.*, ml.farmer_id 
       FROM marketplace_orders mo
       JOIN marketplace_listings ml ON mo.listing_id = ml.id
       WHERE mo.id = ?`,
      [id]
    )
    
    if (orders.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }
    
    const order = orders[0]
    const isFarmer = order.farmer_id === session.userId
    const isBuyer = order.buyer_id === session.userId
    
    // Validate status transition based on role
    const farmerStatuses = ['confirmed', 'ready', 'completed', 'cancelled']
    const buyerStatuses = ['cancelled']
    
    if (isFarmer && !farmerStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }
    
    if (isBuyer && !buyerStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }
    
    if (!isFarmer && !isBuyer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }
    
    // Update order
    await query<ResultSetHeader>(
      `UPDATE marketplace_orders 
       SET status = ?, notes = COALESCE(?, notes), updated_at = NOW()
       WHERE id = ?`,
      [status, notes, id]
    )
    
    // If cancelled and not preorder, restore available quantity
    if (status === 'cancelled' && !order.is_preorder) {
      await query(
        `UPDATE marketplace_listings 
         SET available_quantity = available_quantity + ? 
         WHERE id = ?`,
        [order.quantity, order.listing_id]
      )
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}

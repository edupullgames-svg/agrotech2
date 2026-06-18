import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'
import { verifySession, isAdmin } from '@/lib/auth'

// GET /api/admin/orders/[id] - Get single order details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await verifySession()
    if (!session || !isAdmin(session)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    const order = await queryOne(`
      SELECT 
        o.*,
        l.title as listing_title,
        l.category,
        l.unit,
        buyer.name as buyer_name,
        buyer.email as buyer_email,
        buyer.phone as buyer_phone,
        seller.name as seller_name,
        seller.email as seller_email,
        seller.phone as seller_phone
      FROM marketplace_orders o
      LEFT JOIN marketplace_listings l ON o.listing_id = l.id
      LEFT JOIN users buyer ON o.buyer_id = buyer.id
      LEFT JOIN users seller ON l.seller_id = seller.id
      WHERE o.id = ?
    `, [id])

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    return NextResponse.json({ order })
  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 })
  }
}

// PUT /api/admin/orders/[id] - Update order status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await verifySession()
    if (!session || !isAdmin(session)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { status, notes } = body

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    // Build dynamic update query
    const updates: string[] = []
    const values: (string | number)[] = []

    if (status) {
      updates.push('status = ?')
      values.push(status)

      // Update completion date if delivered
      if (status === 'delivered') {
        updates.push('completed_at = NOW()')
      }
    }

    if (notes !== undefined) {
      updates.push('notes = ?')
      values.push(notes)
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
    }

    updates.push('updated_at = NOW()')
    values.push(id)

    await query(
      `UPDATE marketplace_orders SET ${updates.join(', ')} WHERE id = ?`,
      values
    )

    const updatedOrder = await queryOne('SELECT * FROM marketplace_orders WHERE id = ?', [id])

    return NextResponse.json({ 
      success: true, 
      order: updatedOrder,
      message: 'Order updated successfully'
    })
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
  }
}

// DELETE /api/admin/orders/[id] - Delete order (soft delete or hard delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await verifySession()
    if (!session || !isAdmin(session)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Check if order exists
    const order = await queryOne('SELECT * FROM marketplace_orders WHERE id = ?', [id])
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // For orders, we typically soft delete by changing status to cancelled
    // Hard delete only for admin cleanup
    const url = new URL(request.url)
    const hardDelete = url.searchParams.get('hard') === 'true'

    if (hardDelete) {
      await query('DELETE FROM marketplace_orders WHERE id = ?', [id])
    } else {
      await query(
        'UPDATE marketplace_orders SET status = ?, updated_at = NOW() WHERE id = ?',
        ['cancelled', id]
      )
    }

    return NextResponse.json({ 
      success: true, 
      message: hardDelete ? 'Order deleted permanently' : 'Order cancelled successfully'
    })
  } catch (error) {
    console.error('Error deleting order:', error)
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { verifySession } from '@/lib/auth'
import { RowDataPacket, ResultSetHeader } from 'mysql2'

// Get listing details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const listings = await query<RowDataPacket[]>(
      `SELECT 
        ml.*,
        u.name as farmer_name,
        u.phone as farmer_phone,
        f.name as farm_name,
        f.region,
        f.address as farm_address,
        ct.name as crop_name,
        ct.category as crop_category,
        p.expected_harvest_date,
        p.current_stage
      FROM marketplace_listings ml
      JOIN users u ON ml.farmer_id = u.id
      JOIN farms f ON ml.farm_id = f.id
      LEFT JOIN plantings p ON ml.planting_id = p.id
      LEFT JOIN crop_types ct ON p.crop_type_id = ct.id
      WHERE ml.id = ?`,
      [id]
    )
    
    if (listings.length === 0) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
    }
    
    return NextResponse.json({ listing: listings[0] })
  } catch (error) {
    console.error('Error fetching listing:', error)
    return NextResponse.json(
      { error: 'Failed to fetch listing' },
      { status: 500 }
    )
  }
}

// Update listing (farmer only)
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
    
    // Verify ownership
    const listings = await query<RowDataPacket[]>(
      'SELECT farmer_id FROM marketplace_listings WHERE id = ?',
      [id]
    )
    
    if (listings.length === 0) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
    }
    
    if (listings[0].farmer_id !== session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }
    
    const updateFields: string[] = []
    const updateValues: any[] = []
    
    const allowedFields = [
      'title', 'description', 'image_url', 'location', 'whatsapp_number',
      'quantity', 'available_quantity', 'price_per_unit',
      'delivery_options', 'accepts_preorders', 'status'
    ]
    
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateFields.push(`${field} = ?`)
        updateValues.push(
          field === 'delivery_options' 
            ? JSON.stringify(body[field]) 
            : body[field]
        )
      }
    }
    
    if (updateFields.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
    }
    
    updateValues.push(id)
    
    await query<ResultSetHeader>(
      `UPDATE marketplace_listings SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    )
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating listing:', error)
    return NextResponse.json(
      { error: 'Failed to update listing' },
      { status: 500 }
    )
  }
}

// Delete listing (farmer only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await verifySession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { id } = await params
    
    // Verify ownership
    const listings = await query<RowDataPacket[]>(
      'SELECT farmer_id FROM marketplace_listings WHERE id = ?',
      [id]
    )
    
    if (listings.length === 0) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
    }
    
    if (listings[0].farmer_id !== session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }
    
    // Soft delete by setting status to 'deleted'
    await query<ResultSetHeader>(
      `UPDATE marketplace_listings SET status = 'deleted' WHERE id = ?`,
      [id]
    )
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting listing:', error)
    return NextResponse.json(
      { error: 'Failed to delete listing' },
      { status: 500 }
    )
  }
}


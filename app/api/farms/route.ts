import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { verifySession } from '@/lib/auth'
import { RowDataPacket, ResultSetHeader } from 'mysql2'

// Get user's farms
export async function GET(request: NextRequest) {
  try {
    const session = await verifySession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const farms = await query<RowDataPacket[]>(
      `SELECT f.*, 
        (SELECT COUNT(*) FROM plots p WHERE p.farm_id = f.id) as plot_count,
        (SELECT COUNT(*) FROM animals a WHERE a.farm_id = f.id) as animal_count
       FROM farms f 
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [session.userId]
    )
    
    return NextResponse.json({ farms })
  } catch (error) {
    console.error('Error fetching farms:', error)
    return NextResponse.json(
      { error: 'Failed to fetch farms' },
      { status: 500 }
    )
  }
}

// Create a new farm
export async function POST(request: NextRequest) {
  try {
    const session = await verifySession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const { name, region, address, size, size_unit, coordinates } = body
    
    if (!name || !region) {
      return NextResponse.json(
        { error: 'Name and region are required' },
        { status: 400 }
      )
    }
    
    const result = await query<ResultSetHeader>(
      `INSERT INTO farms (user_id, name, region, address, size, size_unit, coordinates)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        session.userId,
        name,
        region,
        address || null,
        size || null,
        size_unit || 'hectares',
        coordinates ? JSON.stringify(coordinates) : null
      ]
    )
    
    return NextResponse.json({
      success: true,
      farmId: result.insertId
    })
  } catch (error) {
    console.error('Error creating farm:', error)
    return NextResponse.json(
      { error: 'Failed to create farm' },
      { status: 500 }
    )
  }
}

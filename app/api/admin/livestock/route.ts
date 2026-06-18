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
    const type = searchParams.get('type')
    const search = searchParams.get('search')

    let sql = `SELECT * FROM livestock_breeds WHERE 1=1`
    const params: unknown[] = []

    if (type && type !== 'all') {
      sql += ` AND type = ?`
      params.push(type)
    }

    if (search) {
      sql += ` AND (name LIKE ? OR origin LIKE ?)`
      const searchPattern = `%${search}%`
      params.push(searchPattern, searchPattern)
    }

    sql += ` ORDER BY type, name ASC`

    const breeds = await query(sql, params)

    return NextResponse.json({ breeds })
  } catch (error) {
    console.error('Get breeds error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch breeds' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { 
      type, 
      name, 
      origin, 
      description,
      characteristics,
      suitable_regions,
      image_url 
    } = body

    if (!type || !name) {
      return NextResponse.json(
        { error: 'Type and name are required' },
        { status: 400 }
      )
    }

    const result = await query<{ insertId: number }>(
      `INSERT INTO livestock_breeds (type, name, origin, description, characteristics, suitable_regions, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        type, 
        name, 
        origin || null, 
        description || null,
        JSON.stringify(characteristics || []),
        JSON.stringify(suitable_regions || []),
        image_url || null
      ]
    )

    const newBreed = await query(
      'SELECT * FROM livestock_breeds WHERE id = ?',
      [(result as unknown as { insertId: number }).insertId]
    )

    return NextResponse.json({ 
      success: true,
      breed: (newBreed as unknown[])[0]
    })
  } catch (error) {
    console.error('Create breed error:', error)
    return NextResponse.json(
      { error: 'Failed to create breed' },
      { status: 500 }
    )
  }
}

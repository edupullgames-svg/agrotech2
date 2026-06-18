import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    const crop = await queryOne('SELECT * FROM crops WHERE id = ?', [id])

    if (!crop) {
      return NextResponse.json({ error: 'Crop not found' }, { status: 404 })
    }

    return NextResponse.json({ crop })
  } catch (error) {
    console.error('Get crop error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch crop' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()

    // Check if crop exists
    const existingCrop = await queryOne('SELECT id FROM crops WHERE id = ?', [id])

    if (!existingCrop) {
      return NextResponse.json({ error: 'Crop not found' }, { status: 404 })
    }

    const updates: string[] = []
    const updateParams: unknown[] = []

    const fields = [
      'name', 'name_local', 'category', 'growing_season_start', 'growing_season_end',
      'days_to_harvest', 'water_needs', 'description', 'image_url'
    ]

    for (const field of fields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`)
        updateParams.push(body[field])
      }
    }

    // Handle JSON fields
    if (body.soil_type !== undefined) {
      updates.push('soil_type = ?')
      updateParams.push(JSON.stringify(body.soil_type))
    }

    if (body.suitable_regions !== undefined) {
      updates.push('suitable_regions = ?')
      updateParams.push(JSON.stringify(body.suitable_regions))
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
    }

    updateParams.push(id)

    await query(
      `UPDATE crops SET ${updates.join(', ')} WHERE id = ?`,
      updateParams
    )

    const updatedCrop = await queryOne('SELECT * FROM crops WHERE id = ?', [id])

    return NextResponse.json({ 
      success: true,
      crop: updatedCrop
    })
  } catch (error) {
    console.error('Update crop error:', error)
    return NextResponse.json(
      { error: 'Failed to update crop' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Check if crop exists
    const existingCrop = await queryOne('SELECT id FROM crops WHERE id = ?', [id])

    if (!existingCrop) {
      return NextResponse.json({ error: 'Crop not found' }, { status: 404 })
    }

    await query('DELETE FROM crops WHERE id = ?', [id])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete crop error:', error)
    return NextResponse.json(
      { error: 'Failed to delete crop' },
      { status: 500 }
    )
  }
}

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

    const breed = await queryOne('SELECT * FROM livestock_breeds WHERE id = ?', [id])

    if (!breed) {
      return NextResponse.json({ error: 'Breed not found' }, { status: 404 })
    }

    return NextResponse.json({ breed })
  } catch (error) {
    console.error('Get breed error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch breed' },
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

    // Check if breed exists
    const existingBreed = await queryOne('SELECT id FROM livestock_breeds WHERE id = ?', [id])

    if (!existingBreed) {
      return NextResponse.json({ error: 'Breed not found' }, { status: 404 })
    }

    const updates: string[] = []
    const updateParams: unknown[] = []

    const fields = ['type', 'name', 'origin', 'description', 'image_url']

    for (const field of fields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`)
        updateParams.push(body[field])
      }
    }

    // Handle JSON fields
    if (body.characteristics !== undefined) {
      updates.push('characteristics = ?')
      updateParams.push(JSON.stringify(body.characteristics))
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
      `UPDATE livestock_breeds SET ${updates.join(', ')} WHERE id = ?`,
      updateParams
    )

    const updatedBreed = await queryOne('SELECT * FROM livestock_breeds WHERE id = ?', [id])

    return NextResponse.json({ 
      success: true,
      breed: updatedBreed
    })
  } catch (error) {
    console.error('Update breed error:', error)
    return NextResponse.json(
      { error: 'Failed to update breed' },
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

    // Check if breed exists
    const existingBreed = await queryOne('SELECT id FROM livestock_breeds WHERE id = ?', [id])

    if (!existingBreed) {
      return NextResponse.json({ error: 'Breed not found' }, { status: 404 })
    }

    await query('DELETE FROM livestock_breeds WHERE id = ?', [id])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete breed error:', error)
    return NextResponse.json(
      { error: 'Failed to delete breed' },
      { status: 500 }
    )
  }
}

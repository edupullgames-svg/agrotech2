import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne } from '@/lib/db'
import type { Animal, FarmerProfile, HealthRecord, PregnancyRecord, LivestockBreed } from '@/lib/types'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'farmer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    const profile = await queryOne<FarmerProfile>(
      'SELECT * FROM farmer_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const animal = await queryOne<Animal & { breed_name: string }>(
      `SELECT a.*, b.name as breed_name
       FROM animals a
       JOIN livestock_breeds b ON a.breed_id = b.id
       WHERE a.id = ? AND a.farmer_id = ?`,
      [id, profile.id]
    )

    if (!animal) {
      return NextResponse.json({ error: 'Animal not found' }, { status: 404 })
    }

    const breed = await queryOne<LivestockBreed>(
      'SELECT * FROM livestock_breeds WHERE id = ?',
      [animal.breed_id]
    )

    const healthRecords = await query<HealthRecord[]>(
      'SELECT * FROM health_records WHERE animal_id = ? ORDER BY date DESC LIMIT 10',
      [id]
    )

    const pregnancyRecords = await query<PregnancyRecord[]>(
      'SELECT * FROM pregnancy_records WHERE animal_id = ? ORDER BY breeding_date DESC LIMIT 5',
      [id]
    )

    // Get upcoming health tasks (vaccinations due)
    const upcomingHealth = await query<HealthRecord[]>(
      `SELECT * FROM health_records 
       WHERE animal_id = ? AND next_due_date IS NOT NULL AND next_due_date >= CURDATE()
       ORDER BY next_due_date ASC LIMIT 5`,
      [id]
    )

    return NextResponse.json({ 
      animal, 
      breed,
      healthRecords, 
      pregnancyRecords,
      upcomingHealth
    })
  } catch (error) {
    console.error('Get animal error:', error)
    return NextResponse.json({ error: 'Failed to fetch animal' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'farmer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()

    const profile = await queryOne<FarmerProfile>(
      'SELECT * FROM farmer_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const animal = await queryOne<Animal>(
      'SELECT * FROM animals WHERE id = ? AND farmer_id = ?',
      [id, profile.id]
    )

    if (!animal) {
      return NextResponse.json({ error: 'Animal not found' }, { status: 404 })
    }

    const { weight_kg, status, notes } = body

    const updates: string[] = []
    const values: unknown[] = []

    if (weight_kg !== undefined) {
      updates.push('weight_kg = ?')
      values.push(weight_kg)
    }
    if (status !== undefined) {
      updates.push('status = ?')
      values.push(status)
    }
    if (notes !== undefined) {
      updates.push('notes = ?')
      values.push(notes)
    }

    if (updates.length > 0) {
      updates.push('updated_at = NOW()')
      values.push(id)
      
      await query(
        `UPDATE animals SET ${updates.join(', ')} WHERE id = ?`,
        values
      )
    }

    const updatedAnimal = await queryOne<Animal>(
      'SELECT * FROM animals WHERE id = ?',
      [id]
    )

    return NextResponse.json({ success: true, animal: updatedAnimal })
  } catch (error) {
    console.error('Update animal error:', error)
    return NextResponse.json({ error: 'Failed to update animal' }, { status: 500 })
  }
}

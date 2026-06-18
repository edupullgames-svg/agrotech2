import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne } from '@/lib/db'
import type { Animal, FarmerProfile, LivestockType } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'farmer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const profile = await queryOne<FarmerProfile>(
      'SELECT * FROM farmer_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') as LivestockType | null
    const status = searchParams.get('status') || 'active'

    let animals: (Animal & { breed_name: string })[]

    if (type) {
      animals = await query<(Animal & { breed_name: string })[]>(
        `SELECT a.*, b.name as breed_name
         FROM animals a
         JOIN livestock_breeds b ON a.breed_id = b.id
         WHERE a.farmer_id = ? AND a.type = ? AND a.status = ?
         ORDER BY a.created_at DESC`,
        [profile.id, type, status]
      )
    } else {
      animals = await query<(Animal & { breed_name: string })[]>(
        `SELECT a.*, b.name as breed_name
         FROM animals a
         JOIN livestock_breeds b ON a.breed_id = b.id
         WHERE a.farmer_id = ? AND a.status = ?
         ORDER BY a.type, a.created_at DESC`,
        [profile.id, status]
      )
    }

    // Get counts by type
    const counts = await query<{ type: LivestockType; count: number }[]>(
      `SELECT type, COUNT(*) as count
       FROM animals
       WHERE farmer_id = ? AND status = 'active'
       GROUP BY type`,
      [profile.id]
    )

    return NextResponse.json({ 
      animals,
      counts: counts.reduce((acc, c) => ({ ...acc, [c.type]: c.count }), {})
    })
  } catch (error) {
    console.error('Get animals error:', error)
    return NextResponse.json({ error: 'Failed to fetch animals' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'farmer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const profile = await queryOne<FarmerProfile>(
      'SELECT * FROM farmer_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const body = await request.json()
    const {
      breed_id,
      type,
      tag_number,
      name,
      gender,
      birth_date,
      acquisition_date,
      acquisition_type,
      weight_kg,
      notes
    } = body

    // Check if tag number already exists for this farmer
    const existing = await queryOne(
      'SELECT id FROM animals WHERE farmer_id = ? AND tag_number = ?',
      [profile.id, tag_number]
    )

    if (existing) {
      return NextResponse.json(
        { error: 'An animal with this tag number already exists' },
        { status: 409 }
      )
    }

    const result = await query<{ insertId: number }>(
      `INSERT INTO animals 
        (farmer_id, breed_id, type, tag_number, name, gender, birth_date, 
         acquisition_date, acquisition_type, weight_kg, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
      [
        profile.id, breed_id, type, tag_number, name || null, gender,
        birth_date || null, acquisition_date, acquisition_type || 'purchased',
        weight_kg || null, notes || null
      ]
    )

    const animal = await queryOne<Animal>(
      'SELECT * FROM animals WHERE id = ?',
      [(result as unknown as { insertId: number }).insertId]
    )

    return NextResponse.json({ success: true, animal })
  } catch (error) {
    console.error('Create animal error:', error)
    return NextResponse.json({ error: 'Failed to create animal' }, { status: 500 })
  }
}

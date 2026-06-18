import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne } from '@/lib/db'
import type { Animal, FarmerProfile, HealthRecord } from '@/lib/types'

export async function POST(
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

    const animal = await queryOne<Animal>(
      'SELECT * FROM animals WHERE id = ? AND farmer_id = ?',
      [id, profile.id]
    )

    if (!animal) {
      return NextResponse.json({ error: 'Animal not found' }, { status: 404 })
    }

    const body = await request.json()
    const {
      record_type,
      date,
      description,
      medication,
      dosage,
      administered_by,
      next_due_date,
      cost,
      notes
    } = body

    const result = await query<{ insertId: number }>(
      `INSERT INTO health_records 
        (animal_id, record_type, date, description, medication, dosage, 
         administered_by, next_due_date, cost, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, record_type, date, description, medication || null,
        dosage || null, administered_by || null, next_due_date || null,
        cost || null, notes || null
      ]
    )

    const record = await queryOne<HealthRecord>(
      'SELECT * FROM health_records WHERE id = ?',
      [(result as unknown as { insertId: number }).insertId]
    )

    return NextResponse.json({ success: true, record })
  } catch (error) {
    console.error('Create health record error:', error)
    return NextResponse.json({ error: 'Failed to create health record' }, { status: 500 })
  }
}

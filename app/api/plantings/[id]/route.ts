import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne } from '@/lib/db'
import type { CropPlanting, CropStageLog, FarmerProfile, Crop } from '@/lib/types'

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

    const planting = await queryOne<CropPlanting & { crop_name: string; crop_image: string; crop_description: string; water_needs: string }>(
      `SELECT cp.*, c.name as crop_name, c.image_url as crop_image, c.description as crop_description, c.water_needs
       FROM crop_plantings cp
       JOIN crops c ON cp.crop_id = c.id
       WHERE cp.id = ? AND cp.farmer_id = ?`,
      [id, profile.id]
    )

    if (!planting) {
      return NextResponse.json({ error: 'Planting not found' }, { status: 404 })
    }

    const stageLogs = await query<CropStageLog[]>(
      `SELECT * FROM crop_stage_logs WHERE planting_id = ? ORDER BY started_at ASC`,
      [id]
    )

    const crop = await queryOne<Crop>(
      'SELECT * FROM crops WHERE id = ?',
      [planting.crop_id]
    )

    return NextResponse.json({ planting, stageLogs, crop })
  } catch (error) {
    console.error('Get planting error:', error)
    return NextResponse.json({ error: 'Failed to fetch planting' }, { status: 500 })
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
    const { action, stage, notes } = body

    const profile = await queryOne<FarmerProfile>(
      'SELECT * FROM farmer_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const planting = await queryOne<CropPlanting>(
      'SELECT * FROM crop_plantings WHERE id = ? AND farmer_id = ?',
      [id, profile.id]
    )

    if (!planting) {
      return NextResponse.json({ error: 'Planting not found' }, { status: 404 })
    }

    if (action === 'advance_stage' && stage) {
      // Complete current stage
      await query(
        `UPDATE crop_stage_logs SET completed_at = NOW() 
         WHERE planting_id = ? AND stage = ? AND completed_at IS NULL`,
        [id, planting.current_stage]
      )

      // Create new stage log
      await query(
        `INSERT INTO crop_stage_logs (planting_id, stage, started_at, notes)
         VALUES (?, ?, NOW(), ?)`,
        [id, stage, notes || null]
      )

      // Update planting current stage
      const status = stage === 'harvest' ? 'harvested' : 'active'
      await query(
        `UPDATE crop_plantings SET current_stage = ?, status = ?, updated_at = NOW() WHERE id = ?`,
        [stage, status, id]
      )
    } else if (action === 'update_notes') {
      await query(
        `UPDATE crop_plantings SET notes = ?, updated_at = NOW() WHERE id = ?`,
        [notes, id]
      )
    } else if (action === 'mark_failed') {
      await query(
        `UPDATE crop_plantings SET status = 'failed', updated_at = NOW() WHERE id = ?`,
        [id]
      )
    }

    const updatedPlanting = await queryOne<CropPlanting>(
      'SELECT * FROM crop_plantings WHERE id = ?',
      [id]
    )

    return NextResponse.json({ success: true, planting: updatedPlanting })
  } catch (error) {
    console.error('Update planting error:', error)
    return NextResponse.json({ error: 'Failed to update planting' }, { status: 500 })
  }
}

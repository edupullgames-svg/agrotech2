import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne } from '@/lib/db'
import type { CropPlanting, FarmerProfile, User } from '@/lib/types'
import { SUBSCRIPTION_PLANS } from '@/lib/types'

export async function GET() {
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

    const plantings = await query<(CropPlanting & { crop_name: string; crop_image: string })[]>(
      `SELECT cp.*, c.name as crop_name, c.image_url as crop_image
       FROM crop_plantings cp
       JOIN crops c ON cp.crop_id = c.id
       WHERE cp.farmer_id = ?
       ORDER BY cp.created_at DESC`,
      [profile.id]
    )

    // Get current active crop count for subscription limit info
    const activeCropCount = plantings.filter(p => p.status === 'active').length
    const subscriptionTier = (user as User).subscription_tier || 'free'
    const plan = SUBSCRIPTION_PLANS[subscriptionTier]
    
    return NextResponse.json({ 
      plantings,
      subscription: {
        tier: subscriptionTier,
        activeCrops: activeCropCount,
        maxCrops: plan.maxCrops,
        canAddMore: activeCropCount < plan.maxCrops
      }
    })
  } catch (error) {
    console.error('Get plantings error:', error)
    return NextResponse.json({ error: 'Failed to fetch plantings' }, { status: 500 })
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

    // Check subscription limits
    const subscriptionTier = (user as User).subscription_tier || 'free'
    const plan = SUBSCRIPTION_PLANS[subscriptionTier]
    
    const activePlantings = await query<{ count: number }[]>(
      `SELECT COUNT(*) as count FROM crop_plantings WHERE farmer_id = ? AND status = 'active'`,
      [profile.id]
    )
    
    const currentCount = activePlantings[0]?.count || 0
    
    if (currentCount >= plan.maxCrops) {
      return NextResponse.json({ 
        error: `You have reached the maximum of ${plan.maxCrops} active crops on your ${plan.name} plan. Please upgrade to add more crops.`,
        code: 'SUBSCRIPTION_LIMIT_REACHED',
        currentPlan: subscriptionTier,
        limit: plan.maxCrops
      }, { status: 403 })
    }

    const body = await request.json()
    const { crop_id, field_name, area_hectares, planting_date, notes } = body

    // Get crop details to calculate expected harvest date
    const crop = await queryOne<{ days_to_harvest: number }>(
      'SELECT days_to_harvest FROM crops WHERE id = ?',
      [crop_id]
    )

    if (!crop) {
      return NextResponse.json({ error: 'Crop not found' }, { status: 404 })
    }

    const plantDate = new Date(planting_date)
    const expectedHarvest = new Date(plantDate)
    expectedHarvest.setDate(expectedHarvest.getDate() + crop.days_to_harvest)

    const result = await query<{ insertId: number }>(
      `INSERT INTO crop_plantings 
        (farmer_id, crop_id, field_name, area_hectares, planting_date, expected_harvest_date, current_stage, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, 'land_preparation', 'active', ?)`,
      [profile.id, crop_id, field_name, area_hectares, planting_date, expectedHarvest.toISOString().split('T')[0], notes]
    )

    // Create initial stage log
    const plantingId = (result as unknown as { insertId: number }).insertId
    await query(
      `INSERT INTO crop_stage_logs (planting_id, stage, started_at)
       VALUES (?, 'land_preparation', NOW())`,
      [plantingId]
    )

    const planting = await queryOne<CropPlanting>(
      'SELECT * FROM crop_plantings WHERE id = ?',
      [plantingId]
    )

    return NextResponse.json({ success: true, planting })
  } catch (error) {
    console.error('Create planting error:', error)
    return NextResponse.json({ error: 'Failed to create planting' }, { status: 500 })
  }
}

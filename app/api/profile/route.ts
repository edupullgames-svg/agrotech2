import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne } from '@/lib/db'
import type { FarmerProfile, BuyerProfile, ExpertProfile } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    if (user.role === 'farmer') {
      const { farm_name, region, constituency, farm_size_hectares, farming_type, years_experience, bio } = body
      
      // Check if profile already exists
      const existing = await queryOne<FarmerProfile>(
        'SELECT id FROM farmer_profiles WHERE user_id = ?',
        [user.id]
      )

      if (existing) {
        await query(
          `UPDATE farmer_profiles SET 
            farm_name = ?, region = ?, constituency = ?, farm_size_hectares = ?,
            farming_type = ?, years_experience = ?, bio = ?
           WHERE user_id = ?`,
          [farm_name, region, constituency, farm_size_hectares, farming_type, years_experience, bio, user.id]
        )
      } else {
        await query(
          `INSERT INTO farmer_profiles 
            (user_id, farm_name, region, constituency, farm_size_hectares, farming_type, years_experience, bio)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [user.id, farm_name, region, constituency, farm_size_hectares, farming_type, years_experience, bio]
        )
      }

      const profile = await queryOne<FarmerProfile>(
        'SELECT * FROM farmer_profiles WHERE user_id = ?',
        [user.id]
      )

      return NextResponse.json({ success: true, profile })

    } else if (user.role === 'buyer') {
      const { business_name, buyer_type, region, preferred_crops, preferred_livestock } = body

      const existing = await queryOne<BuyerProfile>(
        'SELECT id FROM buyer_profiles WHERE user_id = ?',
        [user.id]
      )

      if (existing) {
        await query(
          `UPDATE buyer_profiles SET 
            business_name = ?, buyer_type = ?, region = ?, 
            preferred_crops = ?, preferred_livestock = ?
           WHERE user_id = ?`,
          [business_name, buyer_type, region, JSON.stringify(preferred_crops), JSON.stringify(preferred_livestock), user.id]
        )
      } else {
        await query(
          `INSERT INTO buyer_profiles 
            (user_id, business_name, buyer_type, region, preferred_crops, preferred_livestock)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [user.id, business_name, buyer_type, region, JSON.stringify(preferred_crops), JSON.stringify(preferred_livestock)]
        )
      }

      const profile = await queryOne<BuyerProfile>(
        'SELECT * FROM buyer_profiles WHERE user_id = ?',
        [user.id]
      )

      return NextResponse.json({ success: true, profile })

    } else if (user.role === 'expert') {
      const { specialization, qualifications, years_experience, organization, hourly_rate, bio } = body

      const existing = await queryOne<ExpertProfile>(
        'SELECT id FROM expert_profiles WHERE user_id = ?',
        [user.id]
      )

      if (existing) {
        await query(
          `UPDATE expert_profiles SET 
            specialization = ?, qualifications = ?, years_experience = ?,
            organization = ?, hourly_rate = ?, bio = ?
           WHERE user_id = ?`,
          [JSON.stringify(specialization), qualifications, years_experience, organization, hourly_rate, bio, user.id]
        )
      } else {
        await query(
          `INSERT INTO expert_profiles 
            (user_id, specialization, qualifications, years_experience, organization, hourly_rate, bio)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [user.id, JSON.stringify(specialization), qualifications, years_experience, organization, hourly_rate, bio]
        )
      }

      const profile = await queryOne<ExpertProfile>(
        'SELECT * FROM expert_profiles WHERE user_id = ?',
        [user.id]
      )

      return NextResponse.json({ success: true, profile })
    }

    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  } catch (error) {
    console.error('Profile creation error:', error)
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let profile = null

    if (user.role === 'farmer') {
      profile = await queryOne<FarmerProfile>(
        'SELECT * FROM farmer_profiles WHERE user_id = ?',
        [user.id]
      )
    } else if (user.role === 'buyer') {
      profile = await queryOne<BuyerProfile>(
        'SELECT * FROM buyer_profiles WHERE user_id = ?',
        [user.id]
      )
    } else if (user.role === 'expert') {
      profile = await queryOne<ExpertProfile>(
        'SELECT * FROM expert_profiles WHERE user_id = ?',
        [user.id]
      )
    }

    return NextResponse.json({ profile })
  } catch (error) {
    console.error('Get profile error:', error)
    return NextResponse.json({ error: 'Failed to get profile' }, { status: 500 })
  }
}

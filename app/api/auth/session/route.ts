import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { queryOne } from '@/lib/db'
import type { FarmerProfile, BuyerProfile, ExpertProfile } from '@/lib/types'

export async function GET() {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ user: null, profile: null })
    }

    // Get role-specific profile
    let profile = null

    try {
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
    } catch (profileError) {
      console.error('Profile fetch error:', profileError)
      // Continue without profile - user can complete onboarding
    }

    return NextResponse.json({ 
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        language: user.language,
        profile_image: user.profile_image,
        is_verified: user.is_verified,
      },
      profile
    })
  } catch (error) {
    console.error('Session check error:', error)
    return NextResponse.json({ user: null, profile: null })
  }
}

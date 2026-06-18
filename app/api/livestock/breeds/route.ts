import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import type { LivestockBreed, LivestockType } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') as LivestockType | null

    let breeds: LivestockBreed[]

    if (type) {
      breeds = await query<LivestockBreed[]>(
        'SELECT * FROM livestock_breeds WHERE type = ? ORDER BY name',
        [type]
      )
    } else {
      breeds = await query<LivestockBreed[]>(
        'SELECT * FROM livestock_breeds ORDER BY type, name'
      )
    }

    return NextResponse.json({ breeds })
  } catch (error) {
    console.error('Get breeds error:', error)
    return NextResponse.json({ error: 'Failed to fetch breeds' }, { status: 500 })
  }
}

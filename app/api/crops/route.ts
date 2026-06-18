import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import type { Crop } from '@/lib/types'

export async function GET() {
  try {
    const crops = await query<Crop[]>(
      `SELECT * FROM crops ORDER BY category, name`
    )

    return NextResponse.json({ crops })
  } catch (error) {
    console.error('Get crops error:', error)
    return NextResponse.json({ error: 'Failed to fetch crops' }, { status: 500 })
  }
}

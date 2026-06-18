import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)

    const category = searchParams.get('category')
    const plantType = searchParams.get('plant_type')
    const search = searchParams.get('search')

    let sql = 'SELECT * FROM crops WHERE 1=1'
    const params: unknown[] = []

    if (plantType && plantType !== 'all') {
      sql += ' AND plant_type = ?'
      params.push(plantType)
    }

    if (category && category !== 'all') {
      sql += ' AND category = ?'
      params.push(category)
    }

    if (search) {
      sql += ' AND (name LIKE ? OR name_local LIKE ?)'
      const searchPattern = '%' + search + '%'
      params.push(searchPattern, searchPattern)
    }

    sql += ' ORDER BY name ASC'

    const crops = await query(sql, params)

    return NextResponse.json({ crops })
  } catch (error) {
    console.error('Get crops error:', error)

    return NextResponse.json(
      { error: 'Failed to fetch crops' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()

    const {
      name,
      name_local,
      plant_type,
      category,
      growing_season_start,
      growing_season_end,
      days_to_harvest,
      water_needs,
      soil_type,
      suitable_regions,
      description,
      image_url
    } = body

    const result = await query(
      `INSERT INTO crops
      (
        name,
        name_local,
        plant_type,
        category,
        growing_season_start,
        growing_season_end,
        days_to_harvest,
        water_needs,
        soil_type,
        suitable_regions,
        description,
        image_url
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        name_local || null,
        plant_type || 'vegetables',
        category,
        growing_season_start,
        growing_season_end,
        days_to_harvest,
        water_needs,
        JSON.stringify(soil_type || []),
        JSON.stringify(suitable_regions || []),
        description || null,
        image_url || null
      ]
    )

    return NextResponse.json({
      success: true,
      result
    })
  } catch (error) {
    console.error('Create crop error:', error)

    return NextResponse.json(
      { error: 'Failed to create crop' },
      { status: 500 }
    )
  }
}
import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser, hashPassword } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = (page - 1) * limit

    let sql = `
      SELECT id, email, phone, name, role, language, profile_image, 
             is_verified, is_active, last_login, created_at, updated_at
      FROM users 
      WHERE 1=1
    `
    const params: unknown[] = []

    if (role && role !== 'all') {
      sql += ` AND role = ?`
      params.push(role)
    }

    if (search) {
      sql += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)`
      const searchPattern = `%${search}%`
      params.push(searchPattern, searchPattern, searchPattern)
    }

    sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`
    params.push(limit, offset)

    const users = await query(sql, params)

    // Get total count
    let countSql = `SELECT COUNT(*) as total FROM users WHERE 1=1`
    const countParams: unknown[] = []

    if (role && role !== 'all') {
      countSql += ` AND role = ?`
      countParams.push(role)
    }

    if (search) {
      countSql += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)`
      const searchPattern = `%${search}%`
      countParams.push(searchPattern, searchPattern, searchPattern)
    }

    const countResult = await query<{ total: number }[]>(countSql, countParams)
    const total = countResult[0]?.total || 0

    return NextResponse.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get users error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, email, phone, password, role, language, is_verified, is_active } = body

    if (!name || (!email && !phone) || !password || !role) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if email or phone already exists
    if (email) {
      const existingEmail = await query<{ id: number }[]>(
        'SELECT id FROM users WHERE email = ?',
        [email]
      )
      if (existingEmail.length > 0) {
        return NextResponse.json(
          { error: 'Email already registered' },
          { status: 409 }
        )
      }
    }

    if (phone) {
      const existingPhone = await query<{ id: number }[]>(
        'SELECT id FROM users WHERE phone = ?',
        [phone]
      )
      if (existingPhone.length > 0) {
        return NextResponse.json(
          { error: 'Phone already registered' },
          { status: 409 }
        )
      }
    }

    const hashedPassword = await hashPassword(password)

    const result = await query<{ insertId: number }>(
      `INSERT INTO users (email, phone, password_hash, name, role, language, is_verified, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [email || null, phone || null, hashedPassword, name, role, language || 'en', is_verified || false, is_active !== false]
    )

    const newUser = await query(
      'SELECT id, email, phone, name, role, language, is_verified, is_active, created_at FROM users WHERE id = ?',
      [(result as unknown as { insertId: number }).insertId]
    )

    return NextResponse.json({ 
      success: true,
      user: (newUser as unknown[])[0]
    })
  } catch (error) {
    console.error('Create user error:', error)
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    )
  }
}

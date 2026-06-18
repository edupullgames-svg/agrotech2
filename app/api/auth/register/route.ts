import { NextRequest, NextResponse } from 'next/server'
import { registerUser, createSession } from '@/lib/auth'
import { query } from '@/lib/db'
import type { UserRole } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phone, email, password, name, role, language } = body

    // Support both phone and email registration
    const identifier = phone || email
    const identifierType = email ? 'email' : 'phone'

    // Validate required fields
    if (!identifier || !password || !name || !role) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const checkField = identifierType === 'email' ? 'email' : 'phone'
    const existingUser = await query<{ id: number }[]>(
      `SELECT id FROM users WHERE ${checkField} = ?`,
      [identifier]
    )

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: identifierType === 'email' ? 'Email already registered' : 'Phone number already registered' },
        { status: 409 }
      )
    }

    // Register user with correct parameters
    const user = await registerUser(
      identifier,
      password,
      name,
      role as UserRole,
      language || 'en',
      identifierType
    )

    // Create session
    await createSession(user.id, user.role)

    return NextResponse.json({ 
      success: true,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        language: user.language,
        is_verified: user.is_verified,
      }
    })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    )
  }
}

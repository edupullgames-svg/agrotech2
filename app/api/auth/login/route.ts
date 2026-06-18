import { NextRequest, NextResponse } from 'next/server'
import { loginUser, createSession } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { identifier, phone, email, password } = body

    const loginIdentifier = identifier || email || phone

    if (!loginIdentifier || !password) {
      return NextResponse.json(
        { error: 'Email/Phone and password are required' },
        { status: 400 }
      )
    }

    const user = await loginUser(loginIdentifier, password)

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    await createSession(user.id, user.role)

    return NextResponse.json({
      success: true,
      user
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    )
  }
}
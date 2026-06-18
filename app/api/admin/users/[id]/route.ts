import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser, hashPassword } from '@/lib/auth'
import { query, queryOne } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    const targetUser = await queryOne(
      `SELECT id, email, phone, name, role, language, profile_image, 
              is_verified, is_active, last_login, created_at, updated_at
       FROM users WHERE id = ?`,
      [id]
    )

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ user: targetUser })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { name, email, phone, password, role, language, is_verified, is_active } = body

    // Check if user exists
    const existingUser = await queryOne<{ id: number }>(
      'SELECT id FROM users WHERE id = ?',
      [id]
    )

    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Build update query dynamically
    const updates: string[] = []
    const updateParams: unknown[] = []

    if (name !== undefined) {
      updates.push('name = ?')
      updateParams.push(name)
    }

    if (email !== undefined) {
      // Check if email is taken by another user
      if (email) {
        const emailTaken = await queryOne<{ id: number }>(
          'SELECT id FROM users WHERE email = ? AND id != ?',
          [email, id]
        )
        if (emailTaken) {
          return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
        }
      }
      updates.push('email = ?')
      updateParams.push(email || null)
    }

    if (phone !== undefined) {
      // Check if phone is taken by another user
      if (phone) {
        const phoneTaken = await queryOne<{ id: number }>(
          'SELECT id FROM users WHERE phone = ? AND id != ?',
          [phone, id]
        )
        if (phoneTaken) {
          return NextResponse.json({ error: 'Phone already in use' }, { status: 409 })
        }
      }
      updates.push('phone = ?')
      updateParams.push(phone || null)
    }

    if (password) {
      const hashedPassword = await hashPassword(password)
      updates.push('password_hash = ?')
      updateParams.push(hashedPassword)
    }

    if (role !== undefined) {
      updates.push('role = ?')
      updateParams.push(role)
    }

    if (language !== undefined) {
      updates.push('language = ?')
      updateParams.push(language)
    }

    if (is_verified !== undefined) {
      updates.push('is_verified = ?')
      updateParams.push(is_verified)
    }

    if (is_active !== undefined) {
      updates.push('is_active = ?')
      updateParams.push(is_active)
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
    }

    updates.push('updated_at = NOW()')
    updateParams.push(id)

    await query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      updateParams
    )

    const updatedUser = await queryOne(
      `SELECT id, email, phone, name, role, language, profile_image, 
              is_verified, is_active, last_login, created_at, updated_at
       FROM users WHERE id = ?`,
      [id]
    )

    return NextResponse.json({ 
      success: true,
      user: updatedUser
    })
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Don't allow deleting yourself
    if (parseInt(id) === user.id) {
      return NextResponse.json(
        { error: 'Cannot delete your own account' },
        { status: 400 }
      )
    }

    // Check if user exists
    const existingUser = await queryOne<{ id: number }>(
      'SELECT id FROM users WHERE id = ?',
      [id]
    )

    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Delete user (cascade will handle related records)
    await query('DELETE FROM users WHERE id = ?', [id])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    )
  }
}

import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { query, queryOne, isDemoMode } from './db'
import bcrypt from 'bcryptjs'
import type { User, UserRole } from './types'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'agrotech-secret-key-change-in-production'
)

const COOKIE_NAME = 'agrotech_session'

export interface SessionPayload {
  userId: number
  role: UserRole
  exp: number
}

export async function createSession(userId: number, role: UserRole): Promise<string> {
  const token = await new SignJWT({ userId, role })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(JWT_SECRET)

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  })
  
  return token
}

export async function verifySession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value

  if (!token) return null
  
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await verifySession()
  if (!session) return null
  
  const user = await queryOne<User>(
    'SELECT * FROM users WHERE id = ?',
    [session.userId]
  )
  
  return user
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(COOKIE_NAME)
}

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

// User registration
export async function registerUser(
  identifier: string,
  password: string,
  name: string,
  role: UserRole,
  language: 'en' | 'af' | 'oshi' | 'herero' = 'en',
  identifierType: 'email' | 'phone' = 'phone'
): Promise<User> {
  const hashedPassword = await hashPassword(password)
  
  const emailValue = identifierType === 'email' ? identifier : null
  const phoneValue = identifierType === 'phone' ? identifier : null
  
  const result = await query<{ insertId: number }>(
    `INSERT INTO users (email, phone, password_hash, name, role, language, is_verified, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, false, true, NOW(), NOW())`,
    [emailValue, phoneValue, hashedPassword, name, role, language]
  )
  
  const user = await queryOne<User>(
    'SELECT * FROM users WHERE id = ?',
    [(result as unknown as { insertId: number }).insertId]
  )
  
  return user!
}

// User login - supports both email and phone
export async function loginUser(
  identifier: string,
  password: string
): Promise<User | null> {
  // Check if identifier looks like an email
  const isEmail = identifier.includes('@')
  
  const user = await queryOne<User & { password_hash: string; demo_password?: string }>(
    isEmail 
      ? 'SELECT * FROM users WHERE email = ? AND is_active = true'
      : 'SELECT * FROM users WHERE phone = ? AND is_active = true',
    [identifier]
  )
  
  if (!user) return null
  
  // In demo mode, compare with plain text demo_password
  let isValid = false
  if (isDemoMode() && user.demo_password) {
    isValid = password === user.demo_password
  } else {
    isValid = await verifyPassword(password, user.password_hash)
  }
  
  if (!isValid) return null
  
  // Update last login
  await query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id])
  
  await createSession(user.id, user.role)
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password_hash, ...userWithoutPassword } = user
  return userWithoutPassword as User
}

// Check if user has required role
export function hasRole(user: User | null, roles: UserRole[]): boolean {
  if (!user) return false
  return roles.includes(user.role)
}
export function isAdmin(session: SessionPayload | null): boolean {
  if (!session) return false
  return session.role === 'admin'
}



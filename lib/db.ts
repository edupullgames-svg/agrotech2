// Demo mode storage - in-memory database for development without MySQL
const demoMode = false

interface DemoUser {
  id: number
  email: string | null
  phone: string | null
  password_hash: string
  demo_password?: string // Plain text password for demo mode comparison
  name: string
  role: 'farmer' | 'buyer' | 'expert' | 'admin'
  language: string
  profile_image: string | null
  is_verified: boolean
  is_active: boolean
  last_login: Date | null
  created_at: Date
  updated_at: Date
}

interface DemoProfile {
  id: number
  user_id: number
  [key: string]: unknown
}

// In-memory storage for demo mode
const demoStorage: {
  users: DemoUser[]
  farmer_profiles: DemoProfile[]
  buyer_profiles: DemoProfile[]
  expert_profiles: DemoProfile[]
  nextUserId: number
  nextProfileId: number
} = {
  users: [
    {
      id: 1,
      email: 'demo@agrotech.com',
      phone: '+264811234567',
      password_hash: 'DEMO_MODE',
      demo_password: 'demo123',
      name: 'Demo Farmer',
      role: 'farmer',
      language: 'en',
      profile_image: null,
      is_verified: true,
      is_active: true,
      last_login: null,
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      id: 2,
      email: 'admin@agrotech.com',
      phone: '+264812345678',
      password_hash: 'DEMO_MODE',
      demo_password: 'demo123',
      name: 'Admin User',
      role: 'admin',
      language: 'en',
      profile_image: null,
      is_verified: true,
      is_active: true,
      last_login: null,
      created_at: new Date(),
      updated_at: new Date(),
    },
  ],
  farmer_profiles: [
    {
      id: 1,
      user_id: 1,
      farm_name: 'Demo Farm',
      region: 'Khomas',
      constituency: 'Windhoek Rural',
      farm_size_hectares: 100,
      farming_type: 'mixed',
      years_experience: 5,
      bio: 'Demo farmer profile',
      coordinates_lat: null,
      coordinates_lng: null,
      created_at: new Date(),
    },
  ],
  buyer_profiles: [],
  expert_profiles: [],
  nextUserId: 3,
  nextProfileId: 2,
}

// Demo query functions
function demoQuery<T>(sql: string, params?: unknown[]): T {
  const sqlLower = sql.toLowerCase().trim()
  
  // SELECT queries
  if (sqlLower.startsWith('select')) {
    // Users table queries
    if (sqlLower.includes('from users')) {
      if (sqlLower.includes('where id =')) {
        const id = params?.[0] as number
        const user = demoStorage.users.find(u => u.id === id)
        return (user ? [user] : []) as T
      }
      if (sqlLower.includes('where email =')) {
        const email = params?.[0] as string
        const user = demoStorage.users.find(u => u.email === email && u.is_active)
        return (user ? [user] : []) as T
      }
      if (sqlLower.includes('where phone =')) {
        const phone = params?.[0] as string
        const user = demoStorage.users.find(u => u.phone === phone && u.is_active)
        return (user ? [user] : []) as T
      }
      return demoStorage.users as T
    }
    
    // Profile queries
    if (sqlLower.includes('from farmer_profiles')) {
      if (sqlLower.includes('where user_id =')) {
        const userId = params?.[0] as number
        const profile = demoStorage.farmer_profiles.find(p => p.user_id === userId)
        return (profile ? [profile] : []) as T
      }
      return demoStorage.farmer_profiles as T
    }
    if (sqlLower.includes('from buyer_profiles')) {
      if (sqlLower.includes('where user_id =')) {
        const userId = params?.[0] as number
        const profile = demoStorage.buyer_profiles.find(p => p.user_id === userId)
        return (profile ? [profile] : []) as T
      }
      return demoStorage.buyer_profiles as T
    }
    if (sqlLower.includes('from expert_profiles')) {
      if (sqlLower.includes('where user_id =')) {
        const userId = params?.[0] as number
        const profile = demoStorage.expert_profiles.find(p => p.user_id === userId)
        return (profile ? [profile] : []) as T
      }
      return demoStorage.expert_profiles as T
    }
    
    return [] as T
  }
  
  // INSERT queries
  if (sqlLower.startsWith('insert into users')) {
    const newUser: DemoUser = {
      id: demoStorage.nextUserId++,
      email: params?.[0] as string | null,
      phone: params?.[1] as string | null,
      password_hash: params?.[2] as string,
      name: params?.[3] as string,
      role: params?.[4] as 'farmer' | 'buyer' | 'expert' | 'admin',
      language: params?.[5] as string || 'en',
      profile_image: null,
      is_verified: false,
      is_active: true,
      last_login: null,
      created_at: new Date(),
      updated_at: new Date(),
    }
    demoStorage.users.push(newUser)
    return { insertId: newUser.id } as T
  }
  
  if (sqlLower.startsWith('insert into farmer_profiles')) {
    const newProfile: DemoProfile = {
      id: demoStorage.nextProfileId++,
      user_id: params?.[0] as number,
      farm_name: params?.[1] as string,
      region: params?.[2] as string,
      constituency: params?.[3] as string,
      farm_size_hectares: params?.[4] as number,
      farming_type: params?.[5] as string,
      years_experience: params?.[6] as number,
      bio: params?.[7] as string,
      created_at: new Date(),
    }
    demoStorage.farmer_profiles.push(newProfile)
    return { insertId: newProfile.id } as T
  }
  
  if (sqlLower.startsWith('insert into buyer_profiles')) {
    const newProfile: DemoProfile = {
      id: demoStorage.nextProfileId++,
      user_id: params?.[0] as number,
      business_name: params?.[1] as string,
      buyer_type: params?.[2] as string,
      region: params?.[3] as string,
      preferred_crops: params?.[4] as string,
      preferred_livestock: params?.[5] as string,
      created_at: new Date(),
    }
    demoStorage.buyer_profiles.push(newProfile)
    return { insertId: newProfile.id } as T
  }
  
  if (sqlLower.startsWith('insert into expert_profiles')) {
    const newProfile: DemoProfile = {
      id: demoStorage.nextProfileId++,
      user_id: params?.[0] as number,
      specialization: params?.[1] as string,
      qualifications: params?.[2] as string,
      years_experience: params?.[3] as number,
      organization: params?.[4] as string,
      hourly_rate: params?.[5] as number,
      bio: params?.[6] as string,
      is_available: true,
      created_at: new Date(),
    }
    demoStorage.expert_profiles.push(newProfile)
    return { insertId: newProfile.id } as T
  }
  
  // UPDATE queries
  if (sqlLower.startsWith('update users')) {
    if (sqlLower.includes('last_login')) {
      const userId = params?.[0] as number
      const user = demoStorage.users.find(u => u.id === userId)
      if (user) {
        user.last_login = new Date()
        user.updated_at = new Date()
      }
    }
    return { affectedRows: 1 } as T
  }
  
  if (sqlLower.startsWith('update farmer_profiles')) {
    const userId = params?.[params.length - 1] as number
    const profile = demoStorage.farmer_profiles.find(p => p.user_id === userId)
    if (profile) {
      profile.farm_name = params?.[0] as string
      profile.region = params?.[1] as string
      profile.constituency = params?.[2] as string
      profile.farm_size_hectares = params?.[3] as number
      profile.farming_type = params?.[4] as string
      profile.years_experience = params?.[5] as number
      profile.bio = params?.[6] as string
    }
    return { affectedRows: 1 } as T
  }
  
  if (sqlLower.startsWith('update buyer_profiles')) {
    const userId = params?.[params.length - 1] as number
    const profile = demoStorage.buyer_profiles.find(p => p.user_id === userId)
    if (profile) {
      profile.business_name = params?.[0] as string
      profile.buyer_type = params?.[1] as string
      profile.region = params?.[2] as string
      profile.preferred_crops = params?.[3] as string
      profile.preferred_livestock = params?.[4] as string
    }
    return { affectedRows: 1 } as T
  }
  
  if (sqlLower.startsWith('update expert_profiles')) {
    const userId = params?.[params.length - 1] as number
    const profile = demoStorage.expert_profiles.find(p => p.user_id === userId)
    if (profile) {
      profile.specialization = params?.[0] as string
      profile.qualifications = params?.[1] as string
      profile.years_experience = params?.[2] as number
      profile.organization = params?.[3] as string
      profile.hourly_rate = params?.[4] as number
      profile.bio = params?.[5] as string
    }
    return { affectedRows: 1 } as T
  }
  
  return [] as T
}

// MySQL pool (only initialized if not in demo mode)
let pool: ReturnType<typeof import('mysql2/promise').createPool> | null = null

async function getPool() {
  if (demoMode) return null
  
  if (!pool) {
    const mysql = await import('mysql2/promise')
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    })
  }
  return pool
}

export async function query<T>(sql: string, params?: unknown[]): Promise<T> {
  if (demoMode) {
    return demoQuery<T>(sql, params)
  }
  
  const dbPool = await getPool()
  if (!dbPool) throw new Error('Database not configured')
  
  const [rows] = await dbPool.execute(sql, params)
  return rows as T
}

export async function queryOne<T>(sql: string, params?: unknown[]): Promise<T | null> {
  const rows = await query<T[]>(sql, params)
  return rows[0] || null
}

import type { PoolConnection } from 'mysql2/promise'

export async function transaction<T>(
  callback: (connection: PoolConnection) => Promise<T>
): Promise<T> {
  if (demoMode) {
  return callback({} as PoolConnection)
}
  
  const dbPool = await getPool()
  if (!dbPool) throw new Error('Database not configured')
  
  const connection = await dbPool.getConnection()
  await connection.beginTransaction()
  
  try {
    const result = await callback(connection)
    await connection.commit()
    return result
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export function isDemoMode(): boolean {
  return demoMode
}

export default { query, queryOne, transaction, isDemoMode }

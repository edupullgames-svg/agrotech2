// AgroTech data layer.
//
// In production the app talks to a self-hosted MySQL/MariaDB database using the
// `mysql2` pool below. When no DB_HOST is configured (e.g. the v0 preview, or a
// fresh local clone), the app automatically falls back to a rich in-memory data
// set so every screen — dashboard, marketplace, crops, livestock — is fully
// browseable without a database. Set DB_HOST/DB_USER/DB_PASSWORD/DB_NAME to use
// your real MySQL instance.
const demoMode = !process.env.DB_HOST

const now = new Date()
const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000)
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000)

interface DemoUser {
  id: number
  email: string | null
  phone: string | null
  password_hash: string
  demo_password?: string
  name: string
  role: 'farmer' | 'buyer' | 'expert' | 'admin'
  language: string
  profile_image: string | null
  subscription_tier?: 'free' | 'standard' | 'premium'
  is_verified: boolean
  is_active: boolean
  last_login: Date | null
  created_at: Date
  updated_at: Date
}

interface DemoRow {
  id: number
  [key: string]: unknown
}

// In-memory storage for demo mode
const demoStorage: {
  users: DemoUser[]
  farmer_profiles: DemoRow[]
  buyer_profiles: DemoRow[]
  expert_profiles: DemoRow[]
  farms: DemoRow[]
  crops: DemoRow[]
  crop_types: DemoRow[]
  livestock_breeds: DemoRow[]
  crop_plantings: DemoRow[]
  plantings: DemoRow[]
  animals: DemoRow[]
  marketplace_listings: DemoRow[]
  marketplace_orders: DemoRow[]
  notifications: DemoRow[]
  nextUserId: number
  nextProfileId: number
  nextId: number
} = {
  users: [
    {
      id: 1,
      email: 'demo@agrotech.com',
      phone: '+264811234567',
      password_hash: 'DEMO_MODE',
      demo_password: 'demo123',
      name: 'Tangeni Shikongo',
      role: 'farmer',
      language: 'en',
      profile_image: null,
      subscription_tier: 'standard',
      is_verified: true,
      is_active: true,
      last_login: null,
      created_at: daysAgo(420),
      updated_at: now,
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
      subscription_tier: 'premium',
      is_verified: true,
      is_active: true,
      last_login: null,
      created_at: daysAgo(500),
      updated_at: now,
    },
    {
      id: 3,
      email: 'buyer@agrotech.com',
      phone: '+264813456789',
      password_hash: 'DEMO_MODE',
      demo_password: 'demo123',
      name: 'Maria Nghidinwa',
      role: 'buyer',
      language: 'en',
      profile_image: null,
      subscription_tier: 'free',
      is_verified: true,
      is_active: true,
      last_login: null,
      created_at: daysAgo(120),
      updated_at: now,
    },
    {
      id: 4,
      email: 'expert@agrotech.com',
      phone: '+264814567890',
      password_hash: 'DEMO_MODE',
      demo_password: 'demo123',
      name: 'Dr. Johannes Amukoto',
      role: 'expert',
      language: 'en',
      profile_image: null,
      subscription_tier: 'premium',
      is_verified: true,
      is_active: true,
      last_login: null,
      created_at: daysAgo(300),
      updated_at: now,
    },
  ],
  farmer_profiles: [
    {
      id: 1,
      user_id: 1,
      farm_name: 'Shikongo Family Farm',
      region: 'Khomas',
      constituency: 'Windhoek Rural',
      farm_size_hectares: 120,
      farming_type: 'mixed',
      years_experience: 12,
      bio: 'Third-generation mixed farm producing fresh vegetables and premium Brahman cattle for the Windhoek market.',
      coordinates_lat: -22.57,
      coordinates_lng: 17.08,
      created_at: daysAgo(420),
    },
  ],
  buyer_profiles: [
    {
      id: 2,
      user_id: 3,
      business_name: 'Nghidinwa Fresh Foods',
      buyer_type: 'business',
      region: 'Khomas',
      preferred_crops: '["Tomatoes","Spinach","Onions"]',
      preferred_livestock: '["cattle"]',
      created_at: daysAgo(120),
    },
  ],
  expert_profiles: [
    {
      id: 3,
      user_id: 4,
      specialization: '["Crop Science","Soil Science","Climate Adaptation"]',
      qualifications: 'PhD Agronomy (University of Pretoria), BSc Agriculture (UNAM)',
      years_experience: 18,
      organization: 'Namibia Agricultural Union',
      hourly_rate: 450,
      bio: 'Agronomy specialist focused on dryland farming and climate-smart practices across northern Namibia.',
      is_available: true,
      created_at: daysAgo(300),
    },
  ],
  farms: [
    {
      id: 1,
      user_id: 1,
      name: 'Shikongo Family Farm',
      region: 'Khomas',
      address: 'Plot 47, Windhoek Rural, Khomas',
      size: 120,
      size_unit: 'hectares',
      coordinates: null,
      plot_count: 4,
      animal_count: 38,
      created_at: daysAgo(420),
    },
    {
      id: 2,
      user_id: 1,
      name: 'Okahandja Grazing Block',
      region: 'Otjozondjupa',
      address: 'Farm 218, Okahandja District',
      size: 340,
      size_unit: 'hectares',
      coordinates: null,
      plot_count: 2,
      animal_count: 0,
      created_at: daysAgo(210),
    },
  ],
  crops: [
    { id: 1, name: 'Tomatoes', plant_type: 'vegetables', category: 'vegetable', days_to_harvest: 90, water_needs: 'high', image_url: '/marketplace/tomatoes.png', description: 'High-yield greenhouse and open-field tomatoes.', growing_season_start: 2, growing_season_end: 9 },
    { id: 2, name: 'Maize', plant_type: 'vegetables', category: 'grain', days_to_harvest: 120, water_needs: 'medium', image_url: '/marketplace/maize.png', description: 'White maize, the staple grain of Namibia.', growing_season_start: 11, growing_season_end: 5 },
    { id: 3, name: 'Butternut', plant_type: 'vegetables', category: 'vegetable', days_to_harvest: 110, water_needs: 'medium', image_url: '/marketplace/butternut.png', description: 'Sweet, dense butternut squash with strong shelf life.', growing_season_start: 8, growing_season_end: 12 },
    { id: 4, name: 'Spinach', plant_type: 'vegetables', category: 'vegetable', days_to_harvest: 45, water_needs: 'high', image_url: '/marketplace/spinach.png', description: 'Fast-growing leafy green for continuous harvest.', growing_season_start: 1, growing_season_end: 12 },
    { id: 5, name: 'Onions', plant_type: 'root', category: 'vegetable', days_to_harvest: 150, water_needs: 'medium', image_url: '/marketplace/onions.png', description: 'Brown storage onions suited to dry conditions.', growing_season_start: 3, growing_season_end: 8 },
    { id: 6, name: 'Pearl Millet (Mahangu)', plant_type: 'vegetables', category: 'grain', days_to_harvest: 100, water_needs: 'low', image_url: '/marketplace/mahangu.png', description: 'Drought-tolerant traditional grain of the north.', growing_season_start: 11, growing_season_end: 4 },
    { id: 7, name: 'Cabbage', plant_type: 'vegetables', category: 'vegetable', days_to_harvest: 80, water_needs: 'high', image_url: '/marketplace/cabbage.png', description: 'Firm-heading cabbage for fresh markets.', growing_season_start: 2, growing_season_end: 9 },
    { id: 8, name: 'Sweet Potato', plant_type: 'root', category: 'root', days_to_harvest: 130, water_needs: 'medium', image_url: '/marketplace/sweetpotato.png', description: 'Orange-fleshed sweet potato, rich in vitamin A.', growing_season_start: 9, growing_season_end: 2 },
  ],
  crop_types: [
    { id: 1, name: 'Tomatoes', category: 'vegetables' },
    { id: 2, name: 'Maize', category: 'grains' },
    { id: 3, name: 'Butternut', category: 'vegetables' },
    { id: 4, name: 'Spinach', category: 'vegetables' },
    { id: 5, name: 'Onions', category: 'roots' },
    { id: 6, name: 'Pearl Millet', category: 'grains' },
  ],
  livestock_breeds: [
    { id: 1, type: 'cattle', name: 'Brahman', origin: 'Namibia/India', description: 'Heat-tolerant beef cattle ideal for Namibian rangeland.', characteristics: '["Heat tolerant","Tick resistant","Good mothers"]', suitable_regions: '["Khomas","Otjozondjupa","Omaheke"]' },
    { id: 2, type: 'cattle', name: 'Bonsmara', origin: 'South Africa', description: 'Hardy beef breed with excellent feed conversion.', characteristics: '["Fertile","Adaptable","Good growth"]', suitable_regions: '["Khomas","Hardap"]' },
    { id: 3, type: 'goat', name: 'Boer Goat', origin: 'South Africa', description: 'Premium meat goat with fast growth rates.', characteristics: '["Fast growing","Hardy","High fertility"]', suitable_regions: '["Kunene","Erongo"]' },
    { id: 4, type: 'sheep', name: 'Dorper', origin: 'South Africa', description: 'Meat sheep that thrives in arid regions.', characteristics: '["Drought tolerant","Low maintenance"]', suitable_regions: '["Hardap","Karas"]' },
    { id: 5, type: 'poultry', name: 'Boschveld', origin: 'South Africa', description: 'Free-range indigenous chicken breed.', characteristics: '["Disease resistant","Dual purpose"]', suitable_regions: '["Khomas","Oshana"]' },
  ],
  crop_plantings: [
    { id: 1, farmer_id: 1, crop_id: 1, crop_name: 'Tomatoes', crop_image: '/marketplace/tomatoes.png', field_name: 'Greenhouse Block A', area_hectares: 1.5, planting_date: daysAgo(62), expected_harvest_date: daysFromNow(28), current_stage: 'flowering', status: 'active', notes: 'Drip irrigation, trellised.', created_at: daysAgo(62), updated_at: now },
    { id: 2, farmer_id: 1, crop_id: 4, crop_name: 'Spinach', crop_image: '/marketplace/spinach.png', field_name: 'Open Field 2', area_hectares: 0.8, planting_date: daysAgo(30), expected_harvest_date: daysFromNow(15), current_stage: 'vegetative', status: 'active', notes: 'Successive sowing every 2 weeks.', created_at: daysAgo(30), updated_at: now },
    { id: 3, farmer_id: 1, crop_id: 3, crop_name: 'Butternut', crop_image: '/marketplace/butternut.png', field_name: 'East Field', area_hectares: 2.2, planting_date: daysAgo(48), expected_harvest_date: daysFromNow(62), current_stage: 'vegetative', status: 'active', notes: '', created_at: daysAgo(48), updated_at: now },
    { id: 4, farmer_id: 1, crop_id: 2, crop_name: 'Maize', crop_image: '/marketplace/maize.png', field_name: 'North Block', area_hectares: 6, planting_date: daysAgo(95), expected_harvest_date: daysFromNow(25), current_stage: 'harvest', status: 'active', notes: 'Dryland white maize.', created_at: daysAgo(95), updated_at: now },
    { id: 5, farmer_id: 1, crop_id: 5, crop_name: 'Onions', crop_image: '/marketplace/onions.png', field_name: 'Open Field 1', area_hectares: 1, planting_date: daysAgo(200), expected_harvest_date: daysAgo(40), current_stage: 'harvest', status: 'harvested', notes: 'Cured and stored.', created_at: daysAgo(200), updated_at: now },
  ],
  plantings: [],
  animals: [
    { id: 1, farmer_id: 1, breed_id: 1, breed_name: 'Brahman', type: 'cattle', tag_number: 'NA-0142', name: 'Naunda', gender: 'female', birth_date: daysAgo(1500), acquisition_date: daysAgo(1480), acquisition_type: 'born', weight_kg: 480, status: 'active', notes: '', created_at: daysAgo(1480), updated_at: now },
    { id: 2, farmer_id: 1, breed_id: 1, breed_name: 'Brahman', type: 'cattle', tag_number: 'NA-0143', name: 'Kauta', gender: 'male', birth_date: daysAgo(1100), acquisition_date: daysAgo(1080), acquisition_type: 'born', weight_kg: 620, status: 'active', notes: 'Breeding bull.', created_at: daysAgo(1080), updated_at: now },
    { id: 3, farmer_id: 1, breed_id: 2, breed_name: 'Bonsmara', type: 'cattle', tag_number: 'NA-0210', name: null, gender: 'female', birth_date: daysAgo(900), acquisition_date: daysAgo(400), acquisition_type: 'purchased', weight_kg: 430, status: 'active', notes: '', created_at: daysAgo(400), updated_at: now },
    { id: 4, farmer_id: 1, breed_id: 3, breed_name: 'Boer Goat', type: 'goat', tag_number: 'GT-0051', name: 'Spotty', gender: 'female', birth_date: daysAgo(600), acquisition_date: daysAgo(580), acquisition_type: 'born', weight_kg: 58, status: 'active', notes: '', created_at: daysAgo(580), updated_at: now },
    { id: 5, farmer_id: 1, breed_id: 3, breed_name: 'Boer Goat', type: 'goat', tag_number: 'GT-0052', name: null, gender: 'male', birth_date: daysAgo(500), acquisition_date: daysAgo(480), acquisition_type: 'born', weight_kg: 64, status: 'active', notes: '', created_at: daysAgo(480), updated_at: now },
    { id: 6, farmer_id: 1, breed_id: 5, breed_name: 'Boschveld', type: 'poultry', tag_number: 'PL-FLOCK-1', name: 'Layer Flock', gender: 'female', birth_date: daysAgo(300), acquisition_date: daysAgo(280), acquisition_type: 'purchased', weight_kg: 2, status: 'active', notes: '24 birds.', created_at: daysAgo(280), updated_at: now },
  ],
  marketplace_listings: [
    { id: 1, farmer_id: 1, farm_id: 1, planting_id: 1, title: 'Vine-Ripened Tomatoes', description: 'Fresh greenhouse tomatoes, picked daily. Perfect for retail and restaurants.', image_url: '/marketplace/tomatoes.png', location: 'Windhoek, Khomas', whatsapp_number: '+264811234567', quantity: 800, available_quantity: 650, unit: 'kg', price_per_unit: 28, accepts_preorders: 1, status: 'active', delivery_options: '["pickup","local_delivery"]', created_at: daysAgo(5), farmer_name: 'Tangeni Shikongo', farmer_phone: '+264811234567', farm_name: 'Shikongo Family Farm', region: 'Khomas', farm_address: 'Plot 47, Windhoek Rural', crop_name: 'Tomatoes', crop_category: 'vegetables', current_stage: 'flowering', expected_harvest_date: daysFromNow(28), order_count: 3 },
    { id: 2, farmer_id: 1, farm_id: 1, planting_id: 2, title: 'Fresh Spinach Bunches', description: 'Crisp, dark green spinach harvested this morning. Pesticide-free.', image_url: '/marketplace/spinach.png', location: 'Windhoek, Khomas', whatsapp_number: '+264811234567', quantity: 300, available_quantity: 220, unit: 'bundle', price_per_unit: 15, accepts_preorders: 0, status: 'active', delivery_options: '["pickup"]', created_at: daysAgo(2), farmer_name: 'Tangeni Shikongo', farmer_phone: '+264811234567', farm_name: 'Shikongo Family Farm', region: 'Khomas', farm_address: 'Plot 47, Windhoek Rural', crop_name: 'Spinach', crop_category: 'vegetables', current_stage: 'vegetative', expected_harvest_date: daysFromNow(15), order_count: 1 },
    { id: 3, farmer_id: 1, farm_id: 1, planting_id: 4, title: 'White Maize - Bulk', description: 'Dryland white maize, cleaned and bagged. Ideal for milling.', image_url: '/marketplace/maize.png', location: 'Windhoek, Khomas', whatsapp_number: '+264811234567', quantity: 12, available_quantity: 12, unit: 'ton', price_per_unit: 6200, accepts_preorders: 1, status: 'active', delivery_options: '["pickup","regional_delivery"]', created_at: daysAgo(8), farmer_name: 'Tangeni Shikongo', farmer_phone: '+264811234567', farm_name: 'Shikongo Family Farm', region: 'Khomas', farm_address: 'Plot 47, Windhoek Rural', crop_name: 'Maize', crop_category: 'grains', current_stage: 'harvest', expected_harvest_date: daysFromNow(25), order_count: 0 },
    { id: 4, farmer_id: 1, farm_id: 1, planting_id: null, title: 'Boer Goat Weaners', description: 'Healthy Boer goat weaners, dewormed and vaccinated. Strong genetics.', image_url: '/marketplace/goats.png', location: 'Okahandja, Otjozondjupa', whatsapp_number: '+264811234567', quantity: 20, available_quantity: 14, unit: 'piece', price_per_unit: 1450, accepts_preorders: 0, status: 'active', delivery_options: '["pickup"]', created_at: daysAgo(11), farmer_name: 'Tangeni Shikongo', farmer_phone: '+264811234567', farm_name: 'Okahandja Grazing Block', region: 'Otjozondjupa', farm_address: 'Farm 218, Okahandja', crop_name: null, crop_category: null, current_stage: null, expected_harvest_date: null, order_count: 2 },
    { id: 5, farmer_id: 1, farm_id: 1, planting_id: null, title: 'Butternut Squash', description: 'Sweet, dense butternut with excellent storage life. Grade A.', image_url: '/marketplace/butternut.png', location: 'Windhoek, Khomas', whatsapp_number: '+264811234567', quantity: 500, available_quantity: 0, unit: 'kg', price_per_unit: 18, accepts_preorders: 1, status: 'active', delivery_options: '["pickup","local_delivery"]', created_at: daysAgo(20), farmer_name: 'Tangeni Shikongo', farmer_phone: '+264811234567', farm_name: 'Shikongo Family Farm', region: 'Khomas', farm_address: 'Plot 47, Windhoek Rural', crop_name: 'Butternut', crop_category: 'vegetables', current_stage: null, expected_harvest_date: null, order_count: 5 },
    { id: 6, farmer_id: 1, farm_id: 1, planting_id: null, title: 'Brown Storage Onions', description: 'Well-cured brown onions, long shelf life. Sold by the 10kg bag.', image_url: '/marketplace/onions.png', location: 'Windhoek, Khomas', whatsapp_number: '+264811234567', quantity: 150, available_quantity: 95, unit: 'bag', price_per_unit: 120, accepts_preorders: 0, status: 'active', delivery_options: '["pickup","local_delivery"]', created_at: daysAgo(15), farmer_name: 'Tangeni Shikongo', farmer_phone: '+264811234567', farm_name: 'Shikongo Family Farm', region: 'Khomas', farm_address: 'Plot 47, Windhoek Rural', crop_name: 'Onions', crop_category: 'roots', current_stage: null, expected_harvest_date: null, order_count: 1 },
  ],
  marketplace_orders: [
    { id: 1, listing_id: 1, buyer_id: 3, quantity: 50, total_amount: 1400, status: 'pending', delivery_method: 'local_delivery', is_preorder: 0, created_at: daysAgo(1), listing_title: 'Vine-Ripened Tomatoes', unit: 'kg', price_per_unit: 28, buyer_name: 'Maria Nghidinwa', buyer_phone: '+264813456789', farmer_name: 'Tangeni Shikongo', farm_name: 'Shikongo Family Farm', region: 'Khomas' },
    { id: 2, listing_id: 2, buyer_id: 3, quantity: 40, total_amount: 600, status: 'pending', delivery_method: 'pickup', is_preorder: 0, created_at: daysAgo(2), listing_title: 'Fresh Spinach Bunches', unit: 'bundle', price_per_unit: 15, buyer_name: 'Maria Nghidinwa', buyer_phone: '+264813456789', farmer_name: 'Tangeni Shikongo', farm_name: 'Shikongo Family Farm', region: 'Khomas' },
    { id: 3, listing_id: 4, buyer_id: 3, quantity: 6, total_amount: 8700, status: 'confirmed', delivery_method: 'pickup', is_preorder: 0, created_at: daysAgo(6), listing_title: 'Boer Goat Weaners', unit: 'piece', price_per_unit: 1450, buyer_name: 'Maria Nghidinwa', buyer_phone: '+264813456789', farmer_name: 'Tangeni Shikongo', farm_name: 'Okahandja Grazing Block', region: 'Otjozondjupa' },
    { id: 4, listing_id: 5, buyer_id: 3, quantity: 200, total_amount: 3600, status: 'completed', delivery_method: 'local_delivery', is_preorder: 1, created_at: daysAgo(18), listing_title: 'Butternut Squash', unit: 'kg', price_per_unit: 18, buyer_name: 'Maria Nghidinwa', buyer_phone: '+264813456789', farmer_name: 'Tangeni Shikongo', farm_name: 'Shikongo Family Farm', region: 'Khomas' },
  ],
  notifications: [
    { id: 1, user_id: 1, type: 'harvest_countdown', title: 'Maize harvest approaching', message: 'Your White Maize in North Block is ready to harvest in about 25 days.', action_url: '/crops/4', is_read: 0, priority: 'high', created_at: daysAgo(0) },
    { id: 2, user_id: 1, type: 'market', title: 'New order received', message: 'Maria Nghidinwa ordered 50kg of Vine-Ripened Tomatoes.', action_url: '/orders', is_read: 0, priority: 'high', created_at: daysAgo(1) },
    { id: 3, user_id: 1, type: 'water_reminder', title: 'Irrigation reminder', message: 'Spinach in Open Field 2 needs watering today.', action_url: '/crops/2', is_read: 0, priority: 'medium', created_at: daysAgo(1) },
    { id: 4, user_id: 1, type: 'weather', title: 'Rain expected', message: 'Light rain forecast for Khomas in the next 48 hours. Plan field work accordingly.', action_url: '/dashboard', is_read: 1, priority: 'low', created_at: daysAgo(2) },
    { id: 5, user_id: 1, type: 'health', title: 'Vaccination due', message: 'Cattle tag NA-0142 is due for its annual vaccination.', action_url: '/livestock/1', is_read: 1, priority: 'medium', created_at: daysAgo(3) },
    { id: 6, user_id: 1, type: 'stage_change', title: 'Tomatoes now flowering', message: 'Your tomatoes in Greenhouse Block A have entered the flowering stage.', action_url: '/crops/1', is_read: 1, priority: 'low', created_at: daysAgo(5) },
  ],
  nextUserId: 5,
  nextProfileId: 4,
  nextId: 100,
}

// Demo query functions
function demoQuery<T>(sql: string, params?: unknown[]): T {
  const sqlLower = sql.toLowerCase().trim()

  // ---- SELECT queries ----
  if (sqlLower.startsWith('select')) {
    // Aggregate COUNT ... GROUP BY -> return empty (callers reduce safely)
    if (sqlLower.includes('count(') && sqlLower.includes('group by')) {
      return [] as T
    }

    // Users
    if (sqlLower.includes('from users')) {
      if (sqlLower.includes('where id =')) {
        const id = params?.[0] as number
        const user = demoStorage.users.find((u) => u.id === id)
        return (user ? [user] : []) as T
      }
      if (sqlLower.includes('where email =')) {
        const email = params?.[0] as string
        const user = demoStorage.users.find((u) => u.email === email && u.is_active)
        return (user ? [user] : []) as T
      }
      if (sqlLower.includes('where phone =')) {
        const phone = params?.[0] as string
        const user = demoStorage.users.find((u) => u.phone === phone && u.is_active)
        return (user ? [user] : []) as T
      }
      return demoStorage.users as T
    }

    // Profiles
    if (sqlLower.includes('from farmer_profiles')) {
      if (sqlLower.includes('where user_id =')) {
        const userId = params?.[0] as number
        const p = demoStorage.farmer_profiles.find((r) => r.user_id === userId)
        return (p ? [p] : []) as T
      }
      return demoStorage.farmer_profiles as T
    }
    if (sqlLower.includes('from buyer_profiles')) {
      if (sqlLower.includes('where user_id =')) {
        const userId = params?.[0] as number
        const p = demoStorage.buyer_profiles.find((r) => r.user_id === userId)
        return (p ? [p] : []) as T
      }
      return demoStorage.buyer_profiles as T
    }
    if (sqlLower.includes('from expert_profiles')) {
      if (sqlLower.includes('where user_id =')) {
        const userId = params?.[0] as number
        const p = demoStorage.expert_profiles.find((r) => r.user_id === userId)
        return (p ? [p] : []) as T
      }
      return demoStorage.expert_profiles as T
    }

    // Marketplace orders (check before listings because of join order)
    if (sqlLower.includes('from marketplace_orders')) {
      return [...demoStorage.marketplace_orders] as T
    }
    // Marketplace listings
    if (sqlLower.includes('from marketplace_listings') || sqlLower.includes('from market_listings')) {
      if (sqlLower.includes('where id =')) {
        const id = params?.[params.length - 1] as number
        const l = demoStorage.marketplace_listings.find((r) => r.id === id)
        return (l ? [l] : []) as T
      }
      return [...demoStorage.marketplace_listings] as T
    }

    // Crop plantings (check before crops)
    if (sqlLower.includes('from crop_plantings') || sqlLower.includes('from plantings')) {
      if (sqlLower.includes('where id =') || sqlLower.includes('cp.id =')) {
        const id = params?.[params.length - 1] as number
        const p = demoStorage.crop_plantings.find((r) => r.id === id)
        return (p ? [p] : []) as T
      }
      return [...demoStorage.crop_plantings] as T
    }
    // Crop catalog / crop types
    if (sqlLower.includes('from crop_types')) {
      return [...demoStorage.crop_types] as T
    }
    if (sqlLower.includes('from crops')) {
      if (sqlLower.includes('where id =')) {
        const id = params?.[0] as number
        const c = demoStorage.crops.find((r) => r.id === id)
        return (c ? [c] : []) as T
      }
      return [...demoStorage.crops] as T
    }

    // Livestock
    if (sqlLower.includes('from livestock_breeds')) {
      return [...demoStorage.livestock_breeds] as T
    }
    if (sqlLower.includes('from animals')) {
      if (sqlLower.includes('where id =') || sqlLower.includes('a.id =')) {
        const id = params?.[params.length - 1] as number
        const a = demoStorage.animals.find((r) => r.id === id)
        return (a ? [a] : []) as T
      }
      return [...demoStorage.animals] as T
    }

    // Farms
    if (sqlLower.includes('from farms')) {
      return [...demoStorage.farms] as T
    }

    // Notifications
    if (sqlLower.includes('from notifications')) {
      return [...demoStorage.notifications] as T
    }

    return [] as T
  }

  // ---- INSERT queries ----
  if (sqlLower.startsWith('insert into users')) {
    const newUser: DemoUser = {
      id: demoStorage.nextUserId++,
      email: (params?.[0] as string) || null,
      phone: (params?.[1] as string) || null,
      password_hash: params?.[2] as string,
      name: params?.[3] as string,
      role: params?.[4] as DemoUser['role'],
      language: (params?.[5] as string) || 'en',
      profile_image: null,
      subscription_tier: 'free',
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
    const row: DemoRow = {
      id: demoStorage.nextProfileId++,
      user_id: params?.[0] as number,
      farm_name: params?.[1],
      region: params?.[2],
      constituency: params?.[3],
      farm_size_hectares: params?.[4],
      farming_type: params?.[5],
      years_experience: params?.[6],
      bio: params?.[7],
      created_at: new Date(),
    }
    demoStorage.farmer_profiles.push(row)
    return { insertId: row.id } as T
  }

  if (sqlLower.startsWith('insert into buyer_profiles')) {
    const row: DemoRow = {
      id: demoStorage.nextProfileId++,
      user_id: params?.[0] as number,
      business_name: params?.[1],
      buyer_type: params?.[2],
      region: params?.[3],
      preferred_crops: params?.[4],
      preferred_livestock: params?.[5],
      created_at: new Date(),
    }
    demoStorage.buyer_profiles.push(row)
    return { insertId: row.id } as T
  }

  if (sqlLower.startsWith('insert into expert_profiles')) {
    const row: DemoRow = {
      id: demoStorage.nextProfileId++,
      user_id: params?.[0] as number,
      specialization: params?.[1],
      qualifications: params?.[2],
      years_experience: params?.[3],
      organization: params?.[4],
      hourly_rate: params?.[5],
      bio: params?.[6],
      is_available: true,
      created_at: new Date(),
    }
    demoStorage.expert_profiles.push(row)
    return { insertId: row.id } as T
  }

  if (sqlLower.startsWith('insert into marketplace_listings')) {
    const id = demoStorage.nextId++
    demoStorage.marketplace_listings.unshift({
      id,
      farmer_id: params?.[0] as number,
      farm_id: params?.[1] as number,
      planting_id: params?.[2] ?? null,
      title: params?.[3],
      description: params?.[4] ?? null,
      image_url: params?.[5] ?? null,
      location: params?.[6] ?? null,
      whatsapp_number: params?.[7] ?? null,
      quantity: params?.[8],
      available_quantity: params?.[9],
      unit: params?.[10],
      price_per_unit: params?.[11],
      delivery_options: params?.[12] ?? null,
      accepts_preorders: params?.[13] ?? 0,
      status: 'active',
      created_at: new Date(),
      farmer_name: 'Tangeni Shikongo',
      farmer_phone: '+264811234567',
      farm_name: 'Shikongo Family Farm',
      region: 'Khomas',
      farm_address: 'Plot 47, Windhoek Rural',
      crop_name: null,
      crop_category: null,
      current_stage: null,
      expected_harvest_date: null,
      order_count: 0,
    })
    return { insertId: id } as T
  }

  if (sqlLower.startsWith('insert into crop_plantings')) {
    const id = demoStorage.nextId++
    demoStorage.crop_plantings.unshift({
      id,
      farmer_id: params?.[0] as number,
      crop_id: params?.[1] as number,
      crop_name: demoStorage.crops.find((c) => c.id === params?.[1])?.name || 'Crop',
      crop_image: demoStorage.crops.find((c) => c.id === params?.[1])?.image_url || null,
      field_name: params?.[2],
      area_hectares: params?.[3],
      planting_date: params?.[4],
      expected_harvest_date: params?.[5],
      current_stage: 'land_preparation',
      status: 'active',
      notes: params?.[6] ?? null,
      created_at: new Date(),
      updated_at: new Date(),
    })
    return { insertId: id } as T
  }

  if (sqlLower.startsWith('insert into animals')) {
    const id = demoStorage.nextId++
    demoStorage.animals.unshift({
      id,
      farmer_id: params?.[0] as number,
      breed_id: params?.[1] as number,
      breed_name: demoStorage.livestock_breeds.find((b) => b.id === params?.[1])?.name || 'Breed',
      type: params?.[2],
      tag_number: params?.[3],
      name: params?.[4] ?? null,
      gender: params?.[5],
      birth_date: params?.[6] ?? null,
      acquisition_date: params?.[7],
      acquisition_type: params?.[8] ?? 'purchased',
      weight_kg: params?.[9] ?? null,
      status: 'active',
      notes: params?.[10] ?? null,
      created_at: new Date(),
      updated_at: new Date(),
    })
    return { insertId: id } as T
  }

  if (sqlLower.startsWith('insert into marketplace_orders')) {
    const id = demoStorage.nextId++
    demoStorage.marketplace_orders.unshift({
      id,
      listing_id: params?.[0] as number,
      buyer_id: params?.[1] as number,
      quantity: params?.[2],
      total_amount: params?.[3],
      delivery_address: params?.[4] ?? null,
      delivery_method: params?.[5] ?? 'pickup',
      notes: params?.[6] ?? null,
      is_preorder: params?.[7] ?? 0,
      status: 'pending',
      created_at: new Date(),
      listing_title: 'New order',
      buyer_name: 'Maria Nghidinwa',
      farmer_name: 'Tangeni Shikongo',
      farm_name: 'Shikongo Family Farm',
      region: 'Khomas',
    })
    return { insertId: id } as T
  }

  // ---- UPDATE queries ----
  if (sqlLower.startsWith('update users')) {
    if (sqlLower.includes('last_login')) {
      const userId = params?.[0] as number
      const user = demoStorage.users.find((u) => u.id === userId)
      if (user) {
        user.last_login = new Date()
        user.updated_at = new Date()
      }
    }
    return { affectedRows: 1 } as T
  }

  if (sqlLower.startsWith('update farmer_profiles')) {
    const userId = params?.[params.length - 1] as number
    const p = demoStorage.farmer_profiles.find((r) => r.user_id === userId)
    if (p) {
      p.farm_name = params?.[0]
      p.region = params?.[1]
      p.constituency = params?.[2]
      p.farm_size_hectares = params?.[3]
      p.farming_type = params?.[4]
      p.years_experience = params?.[5]
      p.bio = params?.[6]
    }
    return { affectedRows: 1 } as T
  }

  if (sqlLower.startsWith('update marketplace_listings')) {
    return { affectedRows: 1 } as T
  }
  if (sqlLower.startsWith('update marketplace_orders')) {
    const id = params?.[params.length - 1] as number
    const o = demoStorage.marketplace_orders.find((r) => r.id === id)
    if (o && typeof params?.[0] === 'string') o.status = params[0]
    return { affectedRows: 1 } as T
  }
  if (sqlLower.startsWith('update notifications')) {
    if (sqlLower.includes('where user_id')) {
      demoStorage.notifications.forEach((n) => (n.is_read = 1))
    } else {
      const id = params?.[0] as number
      const n = demoStorage.notifications.find((r) => r.id === id)
      if (n) n.is_read = 1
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
    // Provide a minimal connection shim so routes that call connection.execute()
    // still work against the in-memory store.
    const shim = {
      execute: async (sql: string, params?: unknown[]) => {
        const result = demoQuery<{ insertId?: number; affectedRows?: number }>(sql, params)
        return [result, undefined] as unknown as [unknown, unknown]
      },
    } as unknown as PoolConnection
    return callback(shim)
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

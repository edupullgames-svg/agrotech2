// User Types
export type UserRole = 'farmer' | 'buyer' | 'expert' | 'admin'

// Subscription Types
export type SubscriptionTier = 'free' | 'standard' | 'premium'

export interface SubscriptionPlan {
  tier: SubscriptionTier
  name: string
  price: number // NAD per month
  maxCrops: number
  maxLivestock: number
  features: string[]
}

export const SUBSCRIPTION_PLANS: Record<SubscriptionTier, SubscriptionPlan> = {
  free: {
    tier: 'free',
    name: 'Free',
    price: 0,
    maxCrops: 5,
    maxLivestock: 10,
    features: [
      'Track up to 5 crops',
      'Track up to 10 livestock',
      'Basic farming guides',
      'Community support',
    ],
  },
  standard: {
    tier: 'standard',
    name: 'Standard',
    price: 200,
    maxCrops: 10,
    maxLivestock: 25,
    features: [
      'Track up to 10 crops',
      'Track up to 25 livestock',
      'Full farming guides with videos',
      'Stage notifications',
      'Email support',
    ],
  },
  premium: {
    tier: 'premium',
    name: 'Premium',
    price: 300,
    maxCrops: Infinity,
    maxLivestock: Infinity,
    features: [
      'Unlimited crops',
      'Unlimited livestock',
      'Full farming guides with videos',
      'Priority notifications',
      'Expert consultation access',
      'Priority support',
      'Market insights',
    ],
  },
}

export interface User {
  id: number
  email?: string
  phone?: string
  name: string
  role: UserRole
  language: 'en' | 'af' | 'oshi' | 'herero'
  profile_image?: string
  is_verified: boolean
  is_active: boolean
  subscription_tier: SubscriptionTier
  subscription_expires_at?: Date
  last_login?: Date
  created_at: Date
  updated_at: Date
}

export interface FarmerProfile {
  id: number
  user_id: number
  farm_name: string
  region: string
  constituency: string
  farm_size_hectares: number
  farming_type: 'crops' | 'livestock' | 'mixed'
  years_experience: number
  bio?: string
  coordinates_lat?: number
  coordinates_lng?: number
  created_at: Date
}

export interface BuyerProfile {
  id: number
  user_id: number
  business_name?: string
  buyer_type: 'individual' | 'business' | 'cooperative' | 'government'
  region: string
  preferred_crops: string[]
  preferred_livestock: string[]
  created_at: Date
}

export interface ExpertProfile {
  id: number
  user_id: number
  specialization: string[]
  qualifications: string
  years_experience: number
  organization?: string
  hourly_rate?: number
  bio: string
  is_available: boolean
  created_at: Date
}

// Plant Type Categories
export type PlantType = 'fruits' | 'vegetables' | 'root'

export const PLANT_TYPE_LABELS: Record<PlantType, string> = {
  fruits: 'Fruits',
  vegetables: 'Vegetables',
  root: 'Root Crops',
}

// Farm & Crop Types with Enhanced Farming Guides
export interface FarmingGuide {
  landPreparation: {
    steps: string[]
    soilRequirements: string
    toolsNeeded: string[]
  }
  plantingMethod: {
    technique: 'direct_seeding' | 'transplanting' | 'cuttings' | 'bulbs'
    spacing: string
    depth: string
    instructions: string[]
  }
  wateringSchedule: {
    frequency: string
    amount: string
    method: string
    tips: string[]
  }
  fertilizerSchedule: {
    type: string
    frequency: string
    application: string[]
    organic_alternatives: string[]
  }
  pestControl: {
    commonPests: string[]
    preventionMethods: string[]
    organicSolutions: string[]
    chemicalSolutions: string[]
  }
  growthStages: GrowthStageGuide[]
  materialsNeeded: MaterialItem[]
  videoUrls: string[]
}

export interface GrowthStageGuide {
  stage: CropStage
  name: string
  durationDays: number
  description: string
  careInstructions: string[]
  warningsSigns: string[]
  image_url?: string
}

export interface MaterialItem {
  name: string
  quantity: string
  optional: boolean
  estimatedCost?: number
}

export interface Crop {
  id: number
  name: string
  name_local?: string
  plant_type: PlantType
  category: 'grain' | 'vegetable' | 'fruit' | 'legume' | 'root'
  growing_season_start: number // month 1-12
  growing_season_end: number
  days_to_harvest: number
  water_needs: 'low' | 'medium' | 'high'
  soil_type: string[]
  suitable_regions: string[]
  image_url?: string
  description: string
  farming_guide?: FarmingGuide
}

export interface CropPlanting {
  id: number
  farmer_id: number
  crop_id: number
  field_name: string
  area_hectares: number
  planting_date: Date
  expected_harvest_date: Date
  current_stage: CropStage
  status: 'active' | 'harvested' | 'failed' | 'cancelled'
  notes?: string
  created_at: Date
  updated_at: Date
  last_notification_sent?: Date
  // Joined fields
  crop?: Crop
}

export type CropStage = 
  | 'land_preparation'
  | 'planting'
  | 'germination'
  | 'vegetative'
  | 'flowering'
  | 'harvest'

export const CROP_STAGE_ORDER: CropStage[] = [
  'land_preparation',
  'planting',
  'germination',
  'vegetative',
  'flowering',
  'harvest',
]

export const CROP_STAGE_LABELS: Record<CropStage, string> = {
  land_preparation: 'Land Preparation',
  planting: 'Planting',
  germination: 'Germination',
  vegetative: 'Vegetative Growth',
  flowering: 'Flowering',
  harvest: 'Harvest Ready',
}

export interface CropStageLog {
  id: number
  planting_id: number
  stage: CropStage
  started_at: Date
  completed_at?: Date
  notes?: string
  images?: string[]
  weather_conditions?: string
}

// Livestock Types
export type LivestockType = 'cattle' | 'goat' | 'sheep' | 'pig' | 'poultry' | 'donkey' | 'horse'

export const LIVESTOCK_TYPE_LABELS: Record<LivestockType, string> = {
  cattle: 'Cattle',
  goat: 'Goat',
  sheep: 'Sheep',
  pig: 'Pig',
  poultry: 'Poultry',
  donkey: 'Donkey',
  horse: 'Horse',
}

export interface LivestockBreed {
  id: number
  type: LivestockType
  name: string
  origin: string
  description: string
  characteristics: string[]
  suitable_regions: string[]
  image_url?: string
}

export interface Animal {
  id: number
  farmer_id: number
  breed_id: number
  type: LivestockType
  tag_number: string
  name?: string
  gender: 'male' | 'female'
  birth_date?: Date
  acquisition_date: Date
  acquisition_type: 'born' | 'purchased' | 'gifted'
  weight_kg?: number
  status: 'active' | 'sold' | 'deceased' | 'transferred'
  mother_id?: number
  father_id?: number
  notes?: string
  created_at: Date
  updated_at: Date
  // Joined fields
  breed?: LivestockBreed
}

export interface HealthRecord {
  id: number
  animal_id: number
  record_type: 'vaccination' | 'treatment' | 'checkup' | 'injury' | 'illness'
  date: Date
  description: string
  medication?: string
  dosage?: string
  administered_by?: string
  next_due_date?: Date
  cost?: number
  notes?: string
  created_at: Date
}

export interface PregnancyRecord {
  id: number
  animal_id: number
  breeding_date: Date
  expected_due_date: Date
  actual_birth_date?: Date
  offspring_count?: number
  status: 'pregnant' | 'delivered' | 'miscarried' | 'false_alarm'
  notes?: string
  created_at: Date
}

// Marketplace Types
export interface MarketListing {
  id: number
  farmer_id: number
  listing_type: 'crop' | 'livestock' | 'produce'
  title: string
  description: string
  crop_id?: number
  planting_id?: number
  animal_id?: number
  quantity: number
  unit: string
  price_per_unit: number
  currency: 'NAD'
  available_date: Date
  location_region: string
  images: string[]
  status: 'draft' | 'active' | 'sold' | 'expired' | 'cancelled'
  views_count: number
  created_at: Date
  updated_at: Date
  // Joined fields
  farmer?: FarmerProfile & { user: User }
  crop?: Crop
}

export interface PreOrder {
  id: number
  listing_id: number
  buyer_id: number
  quantity: number
  total_price: number
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled'
  message?: string
  farmer_response?: string
  created_at: Date
  updated_at: Date
  // Joined fields
  listing?: MarketListing
  buyer?: BuyerProfile & { user: User }
}

// Expert Consultation Types
export interface Consultation {
  id: number
  farmer_id: number
  expert_id: number
  topic: string
  description: string
  scheduled_at?: Date
  duration_minutes?: number
  status: 'requested' | 'scheduled' | 'completed' | 'cancelled'
  rating?: number
  feedback?: string
  cost?: number
  created_at: Date
}

// Notification Types
export type NotificationType = 
  | 'task' 
  | 'weather' 
  | 'market' 
  | 'health' 
  | 'system'
  | 'water_reminder'
  | 'fertilizer_reminder'
  | 'pest_check'
  | 'stage_change'
  | 'harvest_countdown'

export interface Notification {
  id: number
  user_id: number
  type: NotificationType
  title: string
  message: string
  action_url?: string
  is_read: boolean
  planting_id?: number
  animal_id?: number
  priority: 'low' | 'medium' | 'high'
  created_at: Date
}

// Weather Types
export interface WeatherData {
  region: string
  date: Date
  temp_high: number
  temp_low: number
  humidity: number
  rainfall_mm: number
  conditions: string
  wind_speed_kmh: number
  uv_index: number
  farming_advisory?: string
}

// Namibia Regions
export const NAMIBIA_REGIONS = [
  'Erongo',
  'Hardap',
  'Karas',
  'Kavango East',
  'Kavango West',
  'Khomas',
  'Kunene',
  'Ohangwena',
  'Omaheke',
  'Omusati',
  'Oshana',
  'Oshikoto',
  'Otjozondjupa',
  'Zambezi'
] as const

export type NamibiaRegion = typeof NAMIBIA_REGIONS[number]

// Dashboard Types
export interface DashboardStats {
  totalCrops: number
  activePlantings: number
  totalAnimals: number
  pendingTasks: number
  marketListings: number
  pendingOrders: number
  unreadNotifications: number
}

export interface Task {
  id: string
  type: 'crop' | 'livestock' | 'market' | 'health'
  title: string
  description: string
  dueDate: Date
  priority: 'low' | 'medium' | 'high'
  relatedId?: number
  relatedType?: string
}

// Helper function to check subscription limits
export function canAddCrop(user: User, currentCropCount: number): boolean {
  const plan = SUBSCRIPTION_PLANS[user.subscription_tier]
  return currentCropCount < plan.maxCrops
}

export function canAddLivestock(user: User, currentLivestockCount: number): boolean {
  const plan = SUBSCRIPTION_PLANS[user.subscription_tier]
  return currentLivestockCount < plan.maxLivestock
}

export function getRemainingCropSlots(user: User, currentCropCount: number): number {
  const plan = SUBSCRIPTION_PLANS[user.subscription_tier]
  if (plan.maxCrops === Infinity) return Infinity
  return Math.max(0, plan.maxCrops - currentCropCount)
}

export function getRemainingLivestockSlots(user: User, currentLivestockCount: number): number {
  const plan = SUBSCRIPTION_PLANS[user.subscription_tier]
  if (plan.maxLivestock === Infinity) return Infinity
  return Math.max(0, plan.maxLivestock - currentLivestockCount)
}

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, FarmerProfile, BuyerProfile, ExpertProfile, Notification, SubscriptionTier, SUBSCRIPTION_PLANS } from './types'

interface AuthState {
  user: User | null
  farmerProfile: FarmerProfile | null
  buyerProfile: BuyerProfile | null
  expertProfile: ExpertProfile | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setFarmerProfile: (profile: FarmerProfile | null) => void
  setBuyerProfile: (profile: BuyerProfile | null) => void
  setExpertProfile: (profile: ExpertProfile | null) => void
  setLoading: (loading: boolean) => void
  updateSubscription: (tier: SubscriptionTier, expiresAt?: Date) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      farmerProfile: null,
      buyerProfile: null,
      expertProfile: null,
      isLoading: true,
      setUser: (user) => set({ user }),
      setFarmerProfile: (profile) => set({ farmerProfile: profile }),
      setBuyerProfile: (profile) => set({ buyerProfile: profile }),
      setExpertProfile: (profile) => set({ expertProfile: profile }),
      setLoading: (loading) => set({ isLoading: loading }),
      updateSubscription: (tier, expiresAt) => set((state) => ({
        user: state.user ? {
          ...state.user,
          subscription_tier: tier,
          subscription_expires_at: expiresAt,
        } : null
      })),
      logout: () => set({ 
        user: null, 
        farmerProfile: null, 
        buyerProfile: null, 
        expertProfile: null 
      }),
    }),
    {
      name: 'agrotech-auth',
      partialize: (state) => ({ 
        user: state.user,
        farmerProfile: state.farmerProfile,
        buyerProfile: state.buyerProfile,
        expertProfile: state.expertProfile,
      }),
    }
  )
)

// Onboarding state
interface OnboardingState {
  step: number
  role: 'farmer' | 'buyer' | 'expert' | null
  farmingType: 'crops' | 'livestock' | 'mixed' | null
  region: string | null
  setStep: (step: number) => void
  setRole: (role: 'farmer' | 'buyer' | 'expert' | null) => void
  setFarmingType: (type: 'crops' | 'livestock' | 'mixed' | null) => void
  setRegion: (region: string | null) => void
  reset: () => void
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  step: 1,
  role: null,
  farmingType: null,
  region: null,
  setStep: (step) => set({ step }),
  setRole: (role) => set({ role }),
  setFarmingType: (type) => set({ farmingType: type }),
  setRegion: (region) => set({ region }),
  reset: () => set({ step: 1, role: null, farmingType: null, region: null }),
}))

// Notification state
interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  setNotifications: (notifications: Notification[]) => void
  addNotification: (notification: Notification) => void
  markAsRead: (id: number) => void
  markAllAsRead: () => void
  clearNotifications: () => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  setNotifications: (notifications) => set({ 
    notifications,
    unreadCount: notifications.filter(n => !n.is_read).length
  }),
  addNotification: (notification) => set((state) => ({
    notifications: [notification, ...state.notifications],
    unreadCount: notification.is_read ? state.unreadCount : state.unreadCount + 1
  })),
  markAsRead: (id) => set((state) => ({
    notifications: state.notifications.map(n => 
      n.id === id ? { ...n, is_read: true } : n
    ),
    unreadCount: Math.max(0, state.unreadCount - 1)
  })),
  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, is_read: true })),
    unreadCount: 0
  })),
  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}))

// Crop Wizard State
export interface CropWizardState {
  step: number
  plantType: 'fruits' | 'vegetables' | 'root' | null
  selectedCrop: number | null
  fieldName: string
  areaHectares: number
  plantingDate: string
  notes: string
  setStep: (step: number) => void
  setPlantType: (type: 'fruits' | 'vegetables' | 'root' | null) => void
  setSelectedCrop: (cropId: number | null) => void
  setFieldName: (name: string) => void
  setAreaHectares: (area: number) => void
  setPlantingDate: (date: string) => void
  setNotes: (notes: string) => void
  reset: () => void
}

export const useCropWizardStore = create<CropWizardState>((set) => ({
  step: 1,
  plantType: null,
  selectedCrop: null,
  fieldName: '',
  areaHectares: 0,
  plantingDate: '',
  notes: '',
  setStep: (step) => set({ step }),
  setPlantType: (type) => set({ plantType: type }),
  setSelectedCrop: (cropId) => set({ selectedCrop: cropId }),
  setFieldName: (name) => set({ fieldName: name }),
  setAreaHectares: (area) => set({ areaHectares: area }),
  setPlantingDate: (date) => set({ plantingDate: date }),
  setNotes: (notes) => set({ notes }),
  reset: () => set({
    step: 1,
    plantType: null,
    selectedCrop: null,
    fieldName: '',
    areaHectares: 0,
    plantingDate: '',
    notes: '',
  }),
}))

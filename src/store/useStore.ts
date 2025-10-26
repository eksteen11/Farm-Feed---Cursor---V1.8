import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, UserCapability } from '@/types'

interface AppState {
  // User state
  user: User | null
  setUser: (user: User | null) => void
  isAuthenticated: boolean
  
  // UI state
  isSidebarOpen: boolean
  toggleSidebar: () => void
  
  // Loading states
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
  
  // Error state
  error: string | null
  setError: (error: string | null) => void
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User state
      user: null,
      setUser: (user) => set({ 
        user, 
        isAuthenticated: !!user 
      }),
      isAuthenticated: false,
      
      // UI state
      isSidebarOpen: true,
      toggleSidebar: () => set({ 
        isSidebarOpen: !get().isSidebarOpen 
      }),
      
      // Loading states
      isLoading: false,
      setIsLoading: (isLoading) => set({ isLoading }),
      
      // Error state
      error: null,
      setError: (error) => set({ error }),
    }),
    {
      name: 'farm-feed-storage',
      partialize: (state) => ({ 
        user: state.user,
        isSidebarOpen: state.isSidebarOpen 
      })
    }
  )
)

// Utility functions for capability checking
export const canUserPerformAction = (user: User | null, action: UserCapability): boolean => {
  if (!user) return false
  return user.capabilities.includes(action)
}

export const hasCapability = (capability: UserCapability): boolean => {
  const { user } = useStore.getState()
  return canUserPerformAction(user, capability)
}

export const useCapability = (capability: UserCapability) => {
  const { user } = useStore()
  return canUserPerformAction(user, capability)
}

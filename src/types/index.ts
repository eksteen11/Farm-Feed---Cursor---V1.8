// User types
export type UserCapability = 'sell' | 'buy' | 'transport' | 'admin'
export type SubscriptionPlan = 'free' | 'basic' | 'premium' | 'enterprise'
export type FicaStatus = 'pending' | 'verified' | 'rejected'
export type BusinessType = 'individual' | 'company' | 'cooperative'

export interface User {
  id: string
  email: string
  name: string
  capabilities: UserCapability[]
  company?: string
  location: string
  phone?: string
  avatar?: string
  is_verified: boolean
  subscription_status: SubscriptionPlan
  subscription_expiry?: string
  fica_status: FicaStatus
  fica_documents: Record<string, any>
  fica_verified_at?: string
  rating: number
  total_deals: number
  total_transactions: number
  reputation_score: number
  business_type: BusinessType
  tax_number?: string
  vat_number?: string
  bank_details?: Record<string, any>
  created_at: string
  updated_at: string
}

// Product types
export type ProductCategory = 'grain' | 'feed' | 'seed' | 'fertilizer' | 'other'
export type ProductUnit = 'kg' | 'ton' | 'bag' | 'liter'

export interface Product {
  id: string
  name: string
  category: ProductCategory
  subcategory?: string
  description: string
  specifications: Record<string, any>
  unit: ProductUnit
  min_quantity: number
  max_quantity?: number
  created_at: string
  updated_at: string
}

// Listing types
export type Currency = 'ZAR' | 'USD'
export type QualityGrade = 'A' | 'B' | 'C' | 'D'

export interface Listing {
  id: string
  seller_id: string
  product_id: string
  title: string
  description: string
  price: number
  currency: Currency
  quantity: number
  available_quantity: number
  location: string
  images: string[]
  videos: string[]
  is_active: boolean
  expires_at?: string
  delivery_options: Record<string, any>
  quality_grade?: QualityGrade
  specifications: Record<string, any>
  payment_terms?: string
  certificates: string[]
  lab_results: string[]
  map_visibility: boolean
  created_at: string
  updated_at: string
  // Relations
  seller?: User
  product?: Product
}

// Offer types
export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'counter-offered' | 'expired'
export type DeliveryType = 'ex-farm' | 'delivered'

export interface Offer {
  id: string
  listing_id: string
  buyer_id: string
  seller_id: string
  price: number
  quantity: number
  delivery_type: DeliveryType
  delivery_address?: string
  message?: string
  status: OfferStatus
  expires_at: string
  counter_offer?: Record<string, any>
  transport_request_id?: string
  is_negotiable: boolean
  terms?: string
  created_at: string
  updated_at: string
  // Relations
  listing?: Listing
  buyer?: User
  seller?: User
}

// Deal types
export type DealStatus = 'pending' | 'confirmed' | 'in-transit' | 'delivered' | 'completed' | 'cancelled'
export type DealPaymentStatus = 'pending' | 'paid' | 'partial' | 'overdue'

export interface Deal {
  id: string
  offer_id: string
  listing_id: string
  buyer_id: string
  seller_id: string
  transporter_id?: string
  final_price: number
  quantity: number
  delivery_type: DeliveryType
  delivery_address?: string
  status: DealStatus
  delivery_date?: string
  payment_status: DealPaymentStatus
  platform_fee: number
  transport_fee: number
  total_amount: number
  terms?: string
  special_conditions?: string
  created_at: string
  updated_at: string
  // Relations
  offer?: Offer
  listing?: Listing
  buyer?: User
  seller?: User
  transporter?: User
}

// Transport types
export type TransportRequestStatus = 'open' | 'quoted' | 'accepted' | 'in_progress' | 'completed'
export type TransportQuoteStatus = 'pending' | 'accepted' | 'rejected'
export type BackloadStatus = 'active' | 'booked' | 'expired'

export interface TransportRequest {
  id: string
  deal_id?: string
  listing_id?: string
  requester_id: string
  pickup_location: string
  delivery_location: string
  quantity: number
  unit: string
  preferred_date: string
  budget?: number
  status: TransportRequestStatus
  product_type?: string
  special_requirements?: string
  contact_phone?: string
  urgent: boolean
  auto_quote?: Record<string, any>
  platform_fee: number
  created_at: string
  updated_at: string
  // Relations
  deal?: Deal
  listing?: Listing
  requester?: User
}

export interface TransportQuote {
  id: string
  transport_request_id: string
  transporter_id: string
  price: number
  estimated_days: number
  message?: string
  status: TransportQuoteStatus
  vehicle_type?: string
  insurance?: string
  available_date?: string
  breakdown: Record<string, any>
  platform_fee: number
  created_at: string
  updated_at: string
  // Relations
  transport_request?: TransportRequest
  transporter?: User
}

export interface BackloadListing {
  id: string
  transporter_id: string
  route: string
  pickup_location: string
  delivery_location: string
  available_date: string
  capacity: number
  unit: string
  price_per_km: number
  total_price: number
  status: BackloadStatus
  vehicle_details: Record<string, any>
  restrictions: string[]
  distance?: number
  estimated_duration?: number
  created_at: string
  updated_at: string
  // Relations
  transporter?: User
}

// Message types
export type MessageType = 'offer-discussion' | 'offer-negotiation' | 'general' | 'text' | 'image' | 'document'

export interface Message {
  id: string
  offer_id?: string
  sender_id: string
  receiver_id: string
  message: string
  message_type: MessageType
  is_read: boolean
  created_at: string
  updated_at: string
  // Relations
  offer?: Offer
  sender?: User
  receiver?: User
}

// Notification types
export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'offer' | 'transport' | 'payment' | 'system' | 'message'
export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent'
export type RelatedType = 'offer' | 'deal' | 'transport' | 'payment' | 'listing' | 'subscription'

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: NotificationType
  is_read: boolean
  related_id?: string
  related_type?: RelatedType
  priority: NotificationPriority
  action_required: boolean
  action_url?: string
  expires_at?: string
  created_at: string
  // Relations
  user?: User
}

// Subscription types
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'pending'
export type PaymentMethod = 'paystack' | 'bank_transfer'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface Subscription {
  id: string
  user_id: string
  plan: SubscriptionPlan
  price: number
  currency: Currency
  status: SubscriptionStatus
  start_date: string
  end_date: string
  payment_method?: PaymentMethod
  payment_status: PaymentStatus
  features: Record<string, any>
  auto_renew: boolean
  next_billing_date?: string
  created_at: string
  updated_at: string
  // Relations
  user?: User
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  details?: any
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Form types
export interface CreateListingForm {
  title: string
  description: string
  price: number
  quantity: number
  location: string
  category: ProductCategory
  unit: ProductUnit
  delivery_type: DeliveryType
  images?: File[]
}

export interface MakeOfferForm {
  price: number
  quantity: number
  delivery_type: DeliveryType
  delivery_address?: string
  message?: string
  terms?: string
}

export interface CreateTransportRequestForm {
  pickup_location: string
  delivery_location: string
  quantity: number
  unit: string
  preferred_date: string
  budget?: number
  product_type?: string
  special_requirements?: string
  urgent?: boolean
}

// Utility types
export interface SubscriptionLimits {
  listings: number
  offers: number
  transportRequests: number
  transportQuotes: number
  chat: boolean
  analytics: boolean
  documentGeneration?: boolean
  advancedRouting?: boolean
  backloadMatching?: boolean
}

export const SUBSCRIPTION_LIMITS: Record<SubscriptionPlan, SubscriptionLimits> = {
  free: {
    listings: 1,
    offers: 3,
    transportRequests: 1,
    transportQuotes: 2,
    chat: false,
    analytics: false,
  },
  basic: {
    listings: -1, // Unlimited
    offers: -1,
    transportRequests: -1,
    transportQuotes: -1,
    chat: true,
    analytics: false,
  },
  premium: {
    listings: -1,
    offers: -1,
    transportRequests: -1,
    transportQuotes: -1,
    chat: true,
    analytics: true,
    documentGeneration: true,
  },
  enterprise: {
    listings: -1,
    offers: -1,
    transportRequests: -1,
    transportQuotes: -1,
    chat: true,
    analytics: true,
    documentGeneration: true,
    advancedRouting: true,
    backloadMatching: true,
  }
}

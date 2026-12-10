export type Category =
  | 'Home & Repairs'
  | 'Design & Creative'
  | 'Learning'
  | 'Events'
  | 'Tech Support'
  | 'Wellness'
  | 'Business'
  | 'Other'

// These values match the existing Supabase table constraints.
export type PriceUnit = 'hour' | 'fixed' | 'day'
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'

export type Profile = {
  id: string
  full_name: string
  avatar_url: string | null
  city: string | null
  age_confirmed: boolean
}

export type Service = {
  id: string
  provider_id: string
  title: string
  description: string
  category: Category
  price: number
  price_unit: PriceUnit
  city: string
  is_active: boolean
  created_at?: string
  // Optional image field is used for local previews. The current database uses category artwork.
  image_url?: string | null
  provider?: Pick<Profile, 'full_name' | 'avatar_url'> | null
}

export type Booking = {
  id: string
  service_id: string
  customer_id: string
  provider_id: string
  notes: string
  scheduled_for: string
  duration_hours: number
  quoted_price: number
  price_unit: PriceUnit
  status: BookingStatus
  created_at: string
  service?: Pick<Service, 'title' | 'category' | 'price' | 'price_unit' | 'city'> | null
  customer?: Pick<Profile, 'full_name'> | null
  provider?: Pick<Profile, 'full_name'> | null
}

export type NewService = Pick<Service, 'title' | 'description' | 'category' | 'price' | 'price_unit' | 'city'>

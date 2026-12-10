import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, Check, CheckCircle2,
  ChevronDown, ChevronLeft, Clock3, Compass, Heart, Laptop, MapPin, Menu, Paintbrush, Plus,
  Search, SlidersHorizontal, Sparkles, Users, Wrench, X, BriefcaseBusiness, GraduationCap,
  PartyPopper, Flower2, CalendarCheck2, ClipboardList, LogOut,
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from './lib/supabase'
import { AgeGateModal, AuthModal, type AuthMode, LoadingScreen, ModalShell } from './components'
import type { Booking, BookingStatus, Category, NewService, PriceUnit, Profile, Service } from './types'

const categories: Category[] = ['Home & Repairs', 'Design & Creative', 'Learning', 'Events', 'Tech Support', 'Wellness', 'Business', 'Other']
const categoryIcons = [Wrench, Paintbrush, GraduationCap, PartyPopper, Laptop, Flower2, BriefcaseBusiness, Sparkles]
const categoryImages: Record<Category, string> = {
  'Home & Repairs': 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1000&q=85',
  'Design & Creative': 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=85',
  Learning: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=85',
  Events: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85',
  'Tech Support': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85',
  Wellness: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=85',
  Business: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85',
  Other: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85',
}

const sampleServices: Service[] = [
  { id: 'sample-1', provider_id: 'sample-a', title: 'Thoughtful home refresh & styling', description: 'A fresh pair of eyes for your space. I help rearrange, declutter and style rooms using what you already own.', category: 'Home & Repairs', price: 4500, price_unit: 'fixed', city: 'Peshawar · On-site', image_url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85', is_active: true, provider: { full_name: 'Ayesha Khan', avatar_url: null } },
  { id: 'sample-2', provider_id: 'sample-b', title: 'Brand identity for small businesses', description: 'Logo direction, colour palette and a practical mini brand guide to help your new business feel like you.', category: 'Design & Creative', price: 12000, price_unit: 'fixed', city: 'Remote · Pakistan', image_url: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=85', is_active: true, provider: { full_name: 'Hamza Ali', avatar_url: null } },
  { id: 'sample-3', provider_id: 'sample-c', title: 'Friendly maths & science tutoring', description: 'Patient, step-by-step lessons for school students. We set goals together and work through tricky topics.', category: 'Learning', price: 1800, price_unit: 'hour', city: 'University Town · Online', image_url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=85', is_active: true, provider: { full_name: 'Mariam Shah', avatar_url: null } },
  { id: 'sample-4', provider_id: 'sample-d', title: 'Event photography, with a candid touch', description: 'Natural photos for birthdays, family gatherings and community events. Edited galleries delivered online.', category: 'Events', price: 8500, price_unit: 'day', city: 'Peshawar & nearby', image_url: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=85', is_active: true, provider: { full_name: 'Bilal Ahmed', avatar_url: null } },
  { id: 'sample-5', provider_id: 'sample-e', title: 'Laptop setup & everyday tech help', description: 'Get your new device set up, files organised and everyday software questions sorted without the jargon.', category: 'Tech Support', price: 2200, price_unit: 'hour', city: 'Remote · On-site', image_url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85', is_active: true, provider: { full_name: 'Usman Tariq', avatar_url: null } },
  { id: 'sample-6', provider_id: 'sample-f', title: 'Personal yoga & mindful movement', description: 'A gentle, beginner-friendly session focused on mobility, breathing and building a routine at your pace.', category: 'Wellness', price: 2500, price_unit: 'hour', city: 'Hayatabad · On-site', image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=85', is_active: true, provider: { full_name: 'Noor Fatima', avatar_url: null } },
]

const money = (value: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(value)
const priceSuffix = (unit: PriceUnit) => unit === 'hour' ? '/ hour' : unit === 'day' ? '/ day' : '/ service'
const initials = (name?: string | null) => (name || 'TaskLink member').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
const localDateTimeValue = (date: Date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

function useNotice() {
  const [notice, setNotice] = useState<{ text: string; tone: 'success' | 'error' | 'info' } | null>(null)
  const notify = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'success') => {
    setNotice({ text, tone })
    window.setTimeout(() => setNotice(null), 3600)
  }, [])
  return { notice, notify }
}

type ServiceCardProps = { service: Service; onBook: (service: Service) => void; onSave: (id: string) => void; saved: boolean; delay?: number }
function ServiceCard({ service, onBook, onSave, saved, delay = 0 }: ServiceCardProps) {
  const isSample = service.id.startsWith('sample-')
  return (
    <motion.article className="service-card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08 }} transition={{ duration: 0.42, delay }}>
      <div className="service-image-wrap">
        <img className="service-image" src={service.image_url || categoryImages[service.category]} alt="" loading="lazy" />
        <span className="service-category-tag">{service.category}</span>
        <button className={`save-button ${saved ? 'saved' : ''}`} onClick={() => onSave(service.id)} aria-label={saved ? 'Remove saved service' : 'Save service'}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
        {isSample && <span className="sample-tag">Preview</span>}
      </div>
      <div className="service-card-body">
        <div className="provider-line">
          <span className="avatar avatar-small">{initials(service.provider?.full_name)}</span>
          <span className="provider-name">{service.provider?.full_name || 'TaskLink provider'}</span>
        </div>
        <h3>{service.title}</h3>
        <p className="service-description">{service.description}</p>
        <div className="service-location"><MapPin size={14} /> {service.city || 'City to be agreed'}</div>
        <div className="service-card-footer">
          <div><strong>{money(service.price)}</strong><span>{priceSuffix(service.price_unit)}</span></div>
          <button className="card-book-button" onClick={() => onBook(service)}>{isSample ? 'View details' : 'Book now'} <ArrowUpRight size={15} /></button>
        </div>
      </div>
    </motion.article>
  )
}

type CreateServiceProps = { onClose: () => void; onSubmit: (values: NewService) => Promise<void> }
function CreateServiceModal({ onClose, onSubmit }: CreateServiceProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<Category>('Home & Repairs')
  const [price, setPrice] = useState('')
  const [priceUnit, setPriceUnit] = useState<PriceUnit>('fixed')
  const [city, setCity] = useState('Peshawar')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), category, price: Number(price), price_unit: priceUnit, city: city.trim() })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish this service.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ModalShell onClose={onClose} title="Put your skills to work." eyebrow="CREATE A SERVICE" className="wide-modal">
      <p className="modal-intro">Tell people what you do, who you help and how they can book you.</p>
      <form className="form-grid" onSubmit={submit}>
        <label className="field-label full-span">Service title<input required minLength={5} maxLength={90} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Home repairs & handy help" /></label>
        <label className="field-label full-span">Description<textarea required minLength={20} maxLength={2000} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What can customers expect? Mention your experience and what is included." /></label>
        <label className="field-label">Category<select value={category} onChange={(e) => setCategory(e.target.value as Category)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="field-label">Price (PKR)<input required type="number" min="0" step="100" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="2500" /></label>
        <label className="field-label">How you charge<select value={priceUnit} onChange={(e) => setPriceUnit(e.target.value as PriceUnit)}><option value="fixed">Fixed price</option><option value="hour">Per hour</option><option value="day">Per day</option></select></label>
        <label className="field-label">City / service area<input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City or Remote" /></label>
        {error && <div className="form-alert error-alert full-span">{error}</div>}
        <div className="form-actions full-span"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? <span className="button-spinner" /> : 'Publish service'} <ArrowRight size={16} /></button></div>
      </form>
    </ModalShell>
  )
}

type BookingModalProps = { service: Service; onClose: () => void; onSubmit: (values: { scheduledAt: string; details: string; durationHours: number }) => Promise<void> }
function BookingModal({ service, onClose, onSubmit }: BookingModalProps) {
  const [scheduledAt, setScheduledAt] = useState(localDateTimeValue(new Date(Date.now() + 86400000)))
  const [details, setDetails] = useState('')
  const [durationHours, setDurationHours] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const total = service.price_unit === 'hour' ? service.price * durationHours : service.price

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (new Date(scheduledAt).getTime() <= Date.now()) {
      setError('Choose a date and time in the future.')
      return
    }
    setBusy(true)
    try {
      await onSubmit({ scheduledAt, details: details.trim(), durationHours })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the booking.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ModalShell onClose={onClose} title="Make it happen." eyebrow="REQUEST A BOOKING" className="booking-modal">
      <div className="booking-service-summary"><img src={service.image_url || categoryImages[service.category]} alt="" /><div><span>{service.category}</span><strong>{service.title}</strong><small>{service.provider?.full_name || 'TaskLink provider'} · {service.city}</small></div></div>
      <form className="form-grid single-column" onSubmit={submit}>
        <label className="field-label">Preferred date & time<input required type="datetime-local" min={localDateTimeValue(new Date(Date.now() + 60000))} value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} /></label>
        {service.price_unit === 'hour' && <label className="field-label">Estimated hours<input type="number" min="1" max="24" step="1" value={durationHours} onChange={(e) => setDurationHours(Math.max(1, Math.min(24, Number(e.target.value) || 1)))} /></label>}
        <label className="field-label">What do you need done?<textarea required minLength={10} maxLength={1200} rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Share a few details so the provider can come prepared." /></label>
        <div className="price-breakdown"><span>Estimated total</span><strong>{money(total)}</strong><small>Final details can be agreed with the provider before work begins.</small></div>
        {error && <div className="form-alert error-alert">{error}</div>}
        <div className="form-actions"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? <span className="button-spinner" /> : 'Send booking request'} <ArrowRight size={16} /></button></div>
      </form>
    </ModalShell>
  )
}

function EmptyState({ icon: Icon, title, copy, action, onAction }: { icon: typeof Search; title: string; copy: string; action?: string; onAction?: () => void }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={23} /></span><h3>{title}</h3><p>{copy}</p>{action && onAction && <button className="button button-outline" onClick={onAction}>{action} <ArrowRight size={15} /></button>}</div>
}

function App() {
  const [sessionUser, setSessionUser] = useState<{ id: string; email?: string } | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'discover' | 'bookings' | 'listings'>('discover')
  const [search, setSearch] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All')
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high'>('featured')
  const [showFilters, setShowFilters] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<AuthMode>('signup')
  const [createOpen, setCreateOpen] = useState(false)
  const [bookingService, setBookingService] = useState<Service | null>(null)
  const [saved, setSaved] = useState<string[]>([])
  const [ageGateOpen, setAgeGateOpen] = useState(false)
  const [ageSaving, setAgeSaving] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { notice, notify } = useNotice()

  const ensureProfile = useCallback(async (user: { id: string }) => {
    if (!supabase) return
    const { data, error } = await supabase.from('profiles').select('id, full_name, avatar_url, city, age_confirmed').eq('id', user.id).maybeSingle()
    if (error) console.warn('Profile lookup:', error.message)
    const nextProfile = data as Profile | null
    setProfile(nextProfile)
    if (!nextProfile?.age_confirmed) setAgeGateOpen(true)
  }, [])

  const fetchServices = useCallback(async () => {
    if (!supabase) {
      setServices(sampleServices)
      return
    }
    const { data, error } = await supabase.from('services').select('*, provider:profiles!services_provider_id_fkey(full_name, avatar_url)').eq('is_active', true).order('created_at', { ascending: false })
    if (error) {
      notify(`Could not load listings: ${error.message}`, 'error')
      return
    }
    const rows = (data || []).map((row) => ({ ...row, price: Number(row.price) })) as Service[]
    setServices(rows.length ? rows : sampleServices)
  }, [notify])

  const fetchBookings = useCallback(async (userId: string) => {
    if (!supabase) return
    const { data, error } = await supabase.from('bookings')
      .select('*, service:services(title, category, price, price_unit, city), customer:profiles!bookings_customer_id_fkey(full_name), provider:profiles!bookings_provider_id_fkey(full_name)')
      .or(`customer_id.eq.${userId},provider_id.eq.${userId}`)
      .order('scheduled_for', { ascending: true })
    if (error) {
      notify(`Could not load bookings: ${error.message}`, 'error')
      return
    }
    const rows = (data || []).map((row) => ({
      ...row,
      quoted_price: Number(row.quoted_price),
      service: row.service ? { ...row.service, price: Number(row.service.price) } : null,
    })) as Booking[]
    setBookings(rows)
  }, [notify])

  useEffect(() => {
    let active = true
    if (!supabase) {
      setServices(sampleServices)
      const timer = window.setTimeout(() => { if (active) setLoading(false) }, 850)
      return () => { active = false; window.clearTimeout(timer) }
    }
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      const user = nextSession?.user
      setSessionUser(user ? { id: user.id, email: user.email } : null)
      if (user) {
        // Defer data calls out of the auth callback to avoid blocking auth event processing.
        window.setTimeout(() => { if (active) void ensureProfile(user) }, 0)
      } else {
        setProfile(null)
        setBookings([])
      }
    })
    void (async () => {
      const { data } = await supabase.auth.getSession()
      if (!active) return
      const user = data.session?.user
      if (user) {
        setSessionUser({ id: user.id, email: user.email })
        await ensureProfile(user)
      }
      await fetchServices()
      if (user) await fetchBookings(user.id)
      if (active) setLoading(false)
    })()
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [ensureProfile, fetchBookings, fetchServices])

  useEffect(() => {
    if (sessionUser?.id) void fetchBookings(sessionUser.id)
  }, [sessionUser?.id, fetchBookings])

  const filteredServices = useMemo(() => {
    let result = services.filter((service) => {
      const haystack = `${service.title} ${service.description} ${service.category} ${service.city} ${service.provider?.full_name || ''}`.toLowerCase()
      const matchesSearch = !search || haystack.includes(search.toLowerCase())
      const matchesCategory = categoryFilter === 'All' || service.category === categoryFilter
      const matchesLocation = !locationFilter || service.city.toLowerCase().includes(locationFilter.toLowerCase())
      return matchesSearch && matchesCategory && matchesLocation
    })
    if (sortBy === 'price-low') result = [...result].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') result = [...result].sort((a, b) => b.price - a.price)
    return result
  }, [services, search, categoryFilter, locationFilter, sortBy])

  const myServices = useMemo(() => services.filter((service) => service.provider_id === sessionUser?.id), [services, sessionUser?.id])

  function openAuth(mode: AuthMode = 'signup') {
    setAuthMode(mode)
    setAuthOpen(true)
    setMobileMenuOpen(false)
  }

  function requireAuth(callback?: () => void) {
    if (!sessionUser) {
      openAuth('signup')
      if (callback) notify('Create an account or sign in to continue.', 'info')
      return false
    }
    if (!isSupabaseConfigured) {
      notify('Connect Supabase to enable accounts and bookings.', 'error')
      return false
    }
    if (!profile?.age_confirmed) {
      setAgeGateOpen(true)
      notify('Booking and provider features are for adults aged 18 and over.', 'info')
      return false
    }
    callback?.()
    return true
  }

  async function handleCreateService(values: NewService) {
    if (!supabase || !sessionUser) throw new Error('Sign in with a connected Supabase account first.')
    if (!profile?.age_confirmed) throw new Error('TaskLink provider features are available only to adults (18+) with a confirmed profile.')
    const { error } = await supabase.from('services').insert({ ...values, provider_id: sessionUser.id, is_active: true })
    if (error) throw error
    await fetchServices()
    notify('Your service is live. Nice work!')
  }

  async function handleBooking(values: { scheduledAt: string; details: string; durationHours: number }) {
    if (!bookingService) throw new Error('Choose a service first.')
    if (bookingService.id.startsWith('sample-')) throw new Error('This is a preview listing. Sign in and choose a live service to place a real booking.')
    if (!supabase || !sessionUser) throw new Error('Sign in to request a booking.')
    if (!profile?.age_confirmed) throw new Error('TaskLink booking features are available only to adults (18+) with a confirmed profile.')
    const totalPrice = bookingService.price_unit === 'hour' ? bookingService.price * values.durationHours : bookingService.price
    const { error } = await supabase.from('bookings').insert({
      service_id: bookingService.id,
      customer_id: sessionUser.id,
      provider_id: bookingService.provider_id,
      notes: values.details,
      scheduled_for: new Date(values.scheduledAt).toISOString(),
      duration_hours: values.durationHours,
      quoted_price: totalPrice,
      price_unit: bookingService.price_unit,
      status: 'pending',
    })
    if (error) throw error
    await fetchBookings(sessionUser.id)
    notify('Booking request sent. You can follow its status in Bookings.')
  }

  async function updateBookingStatus(booking: Booking, status: BookingStatus) {
    if (!supabase || !sessionUser) return
    const { error } = await supabase.from('bookings').update({ status }).eq('id', booking.id)
    if (error) {
      notify(error.message, 'error')
      return
    }
    await fetchBookings(sessionUser.id)
    notify(status === 'confirmed' ? 'Booking confirmed.' : status === 'completed' ? 'Marked as complete.' : 'Booking cancelled.')
  }

  async function confirmAdultAccess() {
    if (!supabase || !sessionUser) return
    setAgeSaving(true)
    const { data, error } = await supabase.from('profiles').update({ age_confirmed: true }).eq('id', sessionUser.id).select('id, full_name, avatar_url, city, age_confirmed').single()
    setAgeSaving(false)
    if (error) {
      notify(`Could not save age confirmation: ${error.message}`, 'error')
      return
    }
    setProfile(data as Profile)
    setAgeGateOpen(false)
    notify('Your adult profile confirmation has been saved.')
  }

  async function signOut() {
    if (supabase) {
      const { error } = await supabase.auth.signOut()
      if (error) {
        notify(`Could not sign out: ${error.message}`, 'error')
        return
      }
    }
    setSessionUser(null)
    setProfile(null)
    setBookings([])
    setAgeGateOpen(false)
    setActiveTab('discover')
    notify('You have been signed out.', 'info')
  }

  function toggleSaved(id: string) {
    setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  function statusText(status: BookingStatus) {
    return ({ pending: 'Awaiting response', confirmed: 'Confirmed', cancelled: 'Cancelled', completed: 'Completed' })[status]
  }

  function statusIcon(status: BookingStatus) {
    return status === 'confirmed' ? <CheckCircle2 size={14} /> : status === 'pending' ? <Clock3 size={14} /> : status === 'completed' ? <Check size={14} /> : <X size={14} />
  }

  const pendingIncoming = bookings.filter((booking) => booking.provider_id === sessionUser?.id && booking.status === 'pending').length

  if (loading) return <AnimatePresence><LoadingScreen /></AnimatePresence>

  return (
    <div className="app-shell">
      <div className="announcement-bar"><span><Sparkles size={13} /> A better way to find great local help.</span><span className="announcement-link">Meet your next go-to person <ArrowRight size={13} /></span></div>
      <header className="site-header">
        <div className="header-inner">
          <button className="brand-lockup" onClick={() => { setActiveTab('discover'); window.scrollTo({ top: 0, behavior: 'smooth' }) }} aria-label="TaskLink home"><span className="brand-symbol"><Sparkles size={20} strokeWidth={2.5} /></span><span>tasklink<span className="brand-dot">.</span></span></button>
          <nav className={`main-nav ${mobileMenuOpen ? 'nav-open' : ''}`}>
            <button className={activeTab === 'discover' ? 'nav-link active' : 'nav-link'} onClick={() => { setActiveTab('discover'); setMobileMenuOpen(false) }}>Discover</button>
            <button className={activeTab === 'bookings' ? 'nav-link active' : 'nav-link'} onClick={() => { requireAuth(() => setActiveTab('bookings')); setMobileMenuOpen(false) }}>Bookings {pendingIncoming > 0 && <span className="nav-count">{pendingIncoming}</span>}</button>
            <button className={activeTab === 'listings' ? 'nav-link active' : 'nav-link'} onClick={() => { requireAuth(() => setActiveTab('listings')); setMobileMenuOpen(false) }}>My services</button>
            <a className="nav-link nav-how" href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How it works</a>
          </nav>
          <div className="header-actions">
            {sessionUser ? (
              <div className="signed-in-actions"><button className="avatar user-avatar" onClick={() => setActiveTab('listings')} title={profile?.full_name || sessionUser.email}>{initials(profile?.full_name || sessionUser.email)}</button><button className="signout-button" onClick={signOut} title="Sign out"><LogOut size={16} /></button></div>
            ) : <><button className="sign-in-button" onClick={() => openAuth('signin')}>Sign in</button><button className="button button-primary header-cta" onClick={() => requireAuth(() => setCreateOpen(true))}>List a service <Plus size={16} /></button></>}
            {sessionUser && <button className="button button-primary header-cta" onClick={() => requireAuth(() => setCreateOpen(true))}>List a service <Plus size={16} /></button>}
          </div>
          <button className="mobile-menu-button" onClick={() => setMobileMenuOpen((v) => !v)} aria-label="Toggle navigation">{mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </header>

      <main>
        {activeTab === 'discover' && <>
          <section className="hero-section">
            <div className="hero-copy">
              <span className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> THE PEOPLE-POWERED MARKETPLACE</span>
              <h1>Good work starts<br />with <em>good people.</em></h1>
              <p className="hero-subtitle">From the everyday to the once-in-a-while, find someone who knows exactly how to get it done.</p>
              <div className="hero-actions"><button className="button button-primary hero-button" onClick={() => document.getElementById('discover-services')?.scrollIntoView({ behavior: 'smooth' })}>Explore services <ArrowRight size={17} /></button><button className="text-link hero-secondary" onClick={() => requireAuth(() => setCreateOpen(true))}>I offer a service <ArrowUpRight size={16} /></button></div>
              <div className="hero-proof"><div className="proof-avatars"><span>AK</span><span>HM</span><span>NS</span><span>+</span></div><div><strong>Real skills. Real people.</strong><small>Built around community trust.</small></div><div className="proof-divider" /><div className="proof-stat"><strong>8</strong><small>Ways to get started</small></div></div>
            </div>
            <div className="hero-visual">
              <div className="hero-photo-main"><img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=90" alt="Warm, thoughtfully styled living room" /></div>
              <div className="hero-photo-small"><img src="https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=600&q=85" alt="A lively community event" /></div>
              <div className="hero-floating-card"><span className="floating-icon"><CalendarCheck2 size={18} /></span><div><strong>Booked & sorted.</strong><small>One less thing on your mind.</small></div><span className="floating-check"><Check size={14} /></span></div>
              <div className="hero-vertical-note">A LITTLE HELP GOES A LONG WAY</div>
              <div className="hero-asterisk">✳</div>
            </div>
            <div className="hero-bottom-mark">01 <span /> FIND YOUR FIT</div>
          </section>

          <section className="search-section" id="discover-services">
            <div className="search-intro"><span className="eyebrow">YOUR NEXT GREAT FIND</span><h2>What can we help you with?</h2><p>Good people are closer than you think.</p></div>
            <div className="search-panel">
              <div className="search-main-field"><Search size={19} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try ‘home repairs’ or ‘design a logo’" aria-label="Search services" /><kbd>⌘ K</kbd></div>
              <div className="search-location-field"><MapPin size={18} /><input value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} placeholder="Anywhere" aria-label="Filter by location" /></div>
              <button className="search-submit" onClick={() => document.getElementById('service-grid')?.scrollIntoView({ behavior: 'smooth' })}><Search size={18} /> Search</button>
            </div>
            <div className="search-meta"><span><span className="live-dot" /> Browse independent local providers</span><button className={`filter-toggle ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters((v) => !v)}><SlidersHorizontal size={15} /> Filters <ChevronDown size={14} /></button></div>
            <AnimatePresence>{showFilters && <motion.div className="filter-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}><div className="filter-group"><label>Category</label><select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as Category | 'All')}><option value="All">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></div><div className="filter-group"><label>Sort by</label><select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div><button className="clear-filters" onClick={() => { setCategoryFilter('All'); setSortBy('featured'); setLocationFilter(''); setSearch('') }}>Clear all</button></motion.div>}</AnimatePresence>
          </section>

          <section className="category-section"><div className="section-heading-row"><div><span className="eyebrow">A PLACE TO START</span><h2>Explore by category</h2></div><span className="section-aside">A little something for every to-do.</span></div><div className="category-row">{categories.map((category, i) => { const Icon = categoryIcons[i]; const active = categoryFilter === category; return <button key={category} className={`category-pill ${active ? 'selected' : ''}`} onClick={() => { setCategoryFilter(active ? 'All' : category); document.getElementById('service-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}><span className="category-icon"><Icon size={18} strokeWidth={1.7} /></span><span>{category}</span><ArrowUpRight size={14} className="category-arrow" /></button> })}</div></section>

          <section className="listings-section" id="service-grid">
            <div className="section-heading-row listings-title-row"><div><span className="eyebrow">CURATED FOR YOUR EVERYDAY</span><h2>{categoryFilter === 'All' ? 'People worth knowing.' : `${categoryFilter}, made easier.`}</h2><p className="section-description">Meet talented people ready to lend a hand.</p></div><div className="listings-controls"><span className="results-count">{filteredServices.length} {filteredServices.length === 1 ? 'service' : 'services'}</span><button className="view-all-button" onClick={() => { setCategoryFilter('All'); setSearch(''); setLocationFilter('') }}>View all <ArrowRight size={15} /></button></div></div>
            {filteredServices.length ? <div className="service-grid">{filteredServices.map((service, index) => <ServiceCard key={service.id} service={service} onBook={(selected) => { if (selected.id.startsWith('sample-')) { notify('Preview listing — publish a real service to accept bookings.', 'info'); return } requireAuth(() => setBookingService(selected)) }} onSave={toggleSaved} saved={saved.includes(service.id)} delay={(index % 3) * 0.06} />)}</div> : <EmptyState icon={Search} title="No services found just yet." copy="Try a broader search or clear a filter to see more people." action="Clear search" onAction={() => { setSearch(''); setLocationFilter(''); setCategoryFilter('All') }} />}
            {services.every((service) => service.id.startsWith('sample-')) && <p className="preview-note"><Sparkles size={14} /> You're viewing preview listings. Create an account and publish a service to start real bookings.</p>}
          </section>

          <section className="provider-cta-section"><div className="provider-cta-card"><div className="provider-cta-ornament">✳</div><div className="provider-cta-copy"><span className="eyebrow light-eyebrow">YOUR SKILLS HAVE A PLACE HERE</span><h2>Good at something?<br /><em>Make it your next thing.</em></h2><p>Turn your know-how into something people can book. Set your service, choose your price and meet your next client.</p><button className="button button-light" onClick={() => requireAuth(() => setCreateOpen(true))}>Become a provider <ArrowRight size={17} /></button></div><div className="provider-cta-image"><img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=950&q=85" alt="Independent professionals working together" /><div className="provider-floating-note"><span className="floating-icon"><Users size={18} /></span><div><strong>Your work, your way.</strong><small>Build a profile that feels like you.</small></div></div></div></div></section>

          <section className="how-section" id="how-it-works"><div className="how-heading"><span className="eyebrow">SIMPLE BY DESIGN</span><h2>From “I need help”<br />to <em>“all sorted.”</em></h2><p>No fuss. Just a straightforward way to get the right people together.</p></div><div className="how-steps"><div className="how-step"><span className="step-number">01</span><span className="step-icon"><Compass size={22} /></span><h3>Find your person</h3><p>Browse services, compare the details and find someone who gets what you need.</p><ArrowDownRight className="step-arrow" size={20} /></div><div className="how-step"><span className="step-number">02</span><span className="step-icon"><CalendarDays size={22} /></span><h3>Pick a time</h3><p>Send a booking request with your date and a few details about the task.</p><ArrowDownRight className="step-arrow" size={20} /></div><div className="how-step"><span className="step-number">03</span><span className="step-icon"><CheckCircle2 size={22} /></span><h3>Get it done</h3><p>Your provider responds, you agree the plan and the work gets underway.</p><ArrowDownRight className="step-arrow" size={20} /></div></div></section>
        </>}

        {activeTab === 'bookings' && <section className="dashboard-section"><div className="dashboard-topline"><button className="back-to-discover" onClick={() => setActiveTab('discover')}><ChevronLeft size={16} /> Back to discover</button><span className="eyebrow">YOUR TASKLINK SPACE</span></div><div className="dashboard-heading"><div><span className="eyebrow">STAY IN THE LOOP</span><h1>Your bookings<span className="brand-dot">.</span></h1><p>Every request and update, all in one place.</p></div><div className="dashboard-stat"><strong>{bookings.length}</strong><span>Total bookings</span></div></div><div className="booking-list">{bookings.length ? bookings.map((booking) => { const isProvider = booking.provider_id === sessionUser?.id; const canRespond = isProvider && booking.status === 'pending'; const canComplete = isProvider && booking.status === 'confirmed'; const canCancel = !isProvider && (booking.status === 'pending' || booking.status === 'confirmed'); return <article className="booking-row" key={booking.id}><div className="booking-date-block"><strong>{new Date(booking.scheduled_for).getDate()}</strong><span>{new Date(booking.scheduled_for).toLocaleDateString('en-PK', { month: 'short' })}</span></div><div className="booking-details"><span className="eyebrow">{isProvider ? 'INCOMING REQUEST' : 'YOUR REQUEST'}</span><h3>{booking.service?.title || 'Service booking'}</h3><p>{isProvider ? `Requested by ${booking.customer?.full_name || 'a TaskLink member'}` : `With ${booking.provider?.full_name || 'your provider'}`} · {new Date(booking.scheduled_for).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' })}</p><div className="booking-task-details">{booking.notes}</div></div><div className="booking-side"><span className={`status-chip status-${booking.status}`}>{statusIcon(booking.status)} {statusText(booking.status)}</span><strong>{money(Number(booking.quoted_price))}</strong>{canRespond && <div className="booking-actions"><button className="tiny-action accept-action" onClick={() => void updateBookingStatus(booking, 'confirmed')}>Accept</button><button className="tiny-action decline-action" onClick={() => void updateBookingStatus(booking, 'cancelled')}>Cancel</button></div>}{canComplete && <button className="tiny-action accept-action" onClick={() => void updateBookingStatus(booking, 'completed')}>Mark complete</button>}{canCancel && <button className="tiny-action cancel-action" onClick={() => void updateBookingStatus(booking, 'cancelled')}>Cancel request</button>}</div></article> }) : <EmptyState icon={CalendarDays} title="Nothing on the calendar yet." copy="When you book a service or someone requests yours, it will show up here." action="Explore services" onAction={() => setActiveTab('discover')} />}</div></section>}

        {activeTab === 'listings' && <section className="dashboard-section"><div className="dashboard-topline"><button className="back-to-discover" onClick={() => setActiveTab('discover')}><ChevronLeft size={16} /> Back to discover</button><span className="eyebrow">YOUR TASKLINK SPACE</span></div><div className="dashboard-heading"><div><span className="eyebrow">MAKE YOUR WORK VISIBLE</span><h1>My services<span className="brand-dot">.</span></h1><p>Manage the services you offer to the community.</p></div><button className="button button-primary" onClick={() => setCreateOpen(true)}>Add a service <Plus size={16} /></button></div>{myServices.length ? <div className="service-grid dashboard-service-grid">{myServices.map((service, i) => <ServiceCard key={service.id} service={service} onBook={() => notify('This is your own listing.', 'info')} onSave={toggleSaved} saved={saved.includes(service.id)} delay={i * 0.05} />)}</div> : <EmptyState icon={ClipboardList} title="Your first service starts here." copy="Share what you do, set a price and let people book you." action="Create a service" onAction={() => setCreateOpen(true)} />}</section>}
      </main>

      <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><div className="brand-lockup"><span className="brand-symbol"><Sparkles size={20} strokeWidth={2.5} /></span><span>tasklink<span className="brand-dot">.</span></span></div><p>A more human way to find help<br />and share what you do.</p></div><div className="footer-links"><div><span className="footer-label">EXPLORE</span><button onClick={() => { setActiveTab('discover'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Discover services</button><a href="#how-it-works">How it works</a></div><div><span className="footer-label">GET STARTED</span><button onClick={() => openAuth('signup')}>Create an account</button><button onClick={() => requireAuth(() => setCreateOpen(true))}>List a service</button></div><div><span className="footer-label">YOUR SPACE</span><button onClick={() => requireAuth(() => setActiveTab('bookings'))}>Bookings</button><button onClick={() => requireAuth(() => setActiveTab('listings'))}>My services</button></div></div></div><div className="footer-bottom"><span>© 2026 TaskLink. Made for good work and good people.</span><span>Built around community, one booking at a time.</span></div></footer>

      <AnimatePresence>{createOpen && <CreateServiceModal onClose={() => setCreateOpen(false)} onSubmit={handleCreateService} />}</AnimatePresence>
      <AnimatePresence>{bookingService && <BookingModal service={bookingService} onClose={() => setBookingService(null)} onSubmit={handleBooking} />}</AnimatePresence>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} initialMode={authMode} onModeChange={setAuthMode} />
      <AgeGateModal open={ageGateOpen} saving={ageSaving} onConfirm={() => void confirmAdultAccess()} onSignOut={() => void signOut()} />
      <AnimatePresence>{notice && <motion.div className={`toast toast-${notice.tone}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><span>{notice.tone === 'success' ? <CheckCircle2 size={18} /> : notice.tone === 'error' ? <X size={18} /> : <Sparkles size={18} />}</span>{notice.text}<button onClick={() => { /* notice naturally dismisses */ }} aria-label="Dismiss notification"><X size={15} /></button></motion.div>}</AnimatePresence>
    </div>
  )
}

export default App

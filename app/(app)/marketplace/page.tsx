'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { formatNAD, whatsappLink } from '@/lib/marketplace'
import {
  Plus,
  Search,
  MapPin,
  Leaf,
  Clock,
  Store,
  User,
  ShoppingCart,
  Filter,
  ArrowUpRight,
} from 'lucide-react'

interface Listing {
  id: number
  title: string
  description: string
  image_url: string | null
  location: string | null
  whatsapp_number: string | null
  farmer_name: string
  farmer_phone: string | null
  farm_name: string
  farm_address: string | null
  region: string
  crop_name: string | null
  crop_category: string | null
  quantity: number
  available_quantity: number
  unit: string
  price_per_unit: number
  accepts_preorders: boolean
  current_stage: string | null
  expected_harvest_date: string | null
  order_count: number
  status: string
  created_at: string
}

const REGIONS = [
  'Khomas', 'Erongo', 'Oshana', 'Omusati', 'Ohangwena', 'Oshikoto',
  'Kavango East', 'Kavango West', 'Zambezi', 'Kunene', 'Otjozondjupa',
  'Omaheke', 'Hardap', 'Karas',
]

const CATEGORIES = ['vegetables', 'fruits', 'grains', 'legumes', 'roots']

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.18c-.25.69-1.45 1.32-2 1.4-.51.08-1.16.11-1.87-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.94-4.3-5.09-4.5-.15-.2-1.22-1.62-1.22-3.08 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .39.002.56.01.18.008.42-.07.66.5.25.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.44.53-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.39-.25.66-.15.27.1 1.71.81 2 .96.3.15.5.22.57.35.07.12.07.69-.18 1.38Z" />
    </svg>
  )
}

export default function MarketplacePage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRegion, setSelectedRegion] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [activeTab, setActiveTab] = useState('browse')

  const isFarmer = user?.role === 'farmer'

  useEffect(() => {
    fetchListings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedRegion, selectedCategory])

  async function fetchListings() {
    try {
      setLoading(true)
      const params = new URLSearchParams()

      if (activeTab === 'my-listings' && isFarmer) {
        params.set('type', 'mine')
      } else {
        params.set('type', 'available')
      }

      if (selectedRegion && selectedRegion !== 'all-regions') params.set('region', selectedRegion)
      if (selectedCategory && selectedCategory !== 'all-categories') params.set('category', selectedCategory)

      const response = await fetch(`/api/marketplace/listings?${params}`)
      const data = await response.json()
      if (data.listings) setListings(data.listings)
    } catch (error) {
      console.error('Error fetching listings:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredListings = listings.filter((listing) =>
    [listing.title, listing.farmer_name, listing.farm_name, listing.crop_name, listing.location]
      .filter(Boolean)
      .some((field) => field!.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-primary/20 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-primary-foreground/70">
                AgroTech Marketplace
              </p>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Fresh from the farm</h1>
              <p className="text-sm text-primary-foreground/80">
                Buy produce directly from verified Namibian farmers
              </p>
            </div>
            {isFarmer && (
              <Button
                variant="secondary"
                onClick={() => router.push('/marketplace/new')}
                className="shrink-0 font-semibold"
              >
                <Plus className="h-4 w-4" />
                List produce
              </Button>
            )}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-foreground/60" />
            <Input
              placeholder="Search produce, farmers, farms or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 border-white/20 bg-white/10 pl-10 text-primary-foreground placeholder:text-primary-foreground/60"
            />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Filters */}
        <div className="flex flex-col gap-2 border-b border-border py-4 sm:flex-row">
          <Select value={selectedRegion} onValueChange={setSelectedRegion}>
            <SelectTrigger className="sm:flex-1">
              <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="All Regions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-regions">All Regions</SelectItem>
              {REGIONS.map((region) => (
                <SelectItem key={region} value={region}>{region}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="sm:flex-1">
              <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-categories">All Categories</SelectItem>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat} className="capitalize">{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tabs */}
        {isFarmer && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full pt-4">
            <TabsList className="grid w-full max-w-xs grid-cols-2">
              <TabsTrigger value="browse">Browse</TabsTrigger>
              <TabsTrigger value="my-listings">My Listings</TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        {/* Listings */}
        <div className="py-6">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Spinner className="h-8 w-8 text-primary" />
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                <Store className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">No listings found</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {activeTab === 'my-listings'
                  ? "You haven't created any listings yet. Share your harvest with buyers across Namibia."
                  : 'No produce matches your filters right now. Try a different region or category.'}
              </p>
              {isFarmer && activeTab === 'my-listings' && (
                <Button className="mt-4" onClick={() => router.push('/marketplace/new')}>
                  <Plus className="h-4 w-4" />
                  Create first listing
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredListings.map((listing) => {
                const wa = whatsappLink(
                  listing.whatsapp_number,
                  `Hi ${listing.farmer_name}, I'm interested in your "${listing.title}" listing on AgroTech.`,
                )
                const soldOut = listing.available_quantity <= 0
                return (
                  <Card
                    key={listing.id}
                    className="group flex flex-col overflow-hidden p-0 transition-shadow hover:shadow-lg"
                  >
                    {/* Image */}
                    <button
                      type="button"
                      onClick={() => router.push(`/marketplace/${listing.id}`)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-muted text-left"
                    >
                      {listing.image_url ? (
                        <Image
                          src={listing.image_url || '/placeholder.svg'}
                          alt={listing.title}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/20">
                          <Leaf className="h-10 w-10 text-primary/40" />
                        </div>
                      )}
                      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                        {listing.crop_category && (
                          <Badge className="bg-background/90 capitalize text-foreground shadow-sm hover:bg-background/90">
                            {listing.crop_category}
                          </Badge>
                        )}
                      </div>
                      <div className="absolute right-3 top-3">
                        <Badge
                          variant={soldOut ? 'secondary' : 'default'}
                          className={soldOut ? '' : 'bg-success text-success-foreground hover:bg-success'}
                        >
                          {soldOut ? 'Sold out' : 'Available'}
                        </Badge>
                      </div>
                    </button>

                    {/* Body */}
                    <CardContent className="flex flex-1 flex-col gap-3 p-4">
                      <div
                        className="cursor-pointer"
                        onClick={() => router.push(`/marketplace/${listing.id}`)}
                      >
                        <h3 className="line-clamp-1 text-base font-semibold leading-tight">
                          {listing.title}
                        </h3>
                        <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                          <User className="h-3.5 w-3.5 shrink-0" />
                          <span className="line-clamp-1">
                            {listing.farmer_name}
                            {listing.farm_name ? ` · ${listing.farm_name}` : ''}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="line-clamp-1">
                            {listing.location || listing.region || 'Namibia'}
                          </span>
                        </div>
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-2 border-t border-border pt-3">
                        <div>
                          <p className="text-lg font-bold text-primary">
                            {formatNAD(listing.price_per_unit)}
                            <span className="text-xs font-normal text-muted-foreground">
                              /{listing.unit}
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {listing.available_quantity} {listing.unit} available
                          </p>
                        </div>
                        {listing.accepts_preorders && (
                          <Badge variant="outline" className="text-xs">
                            <Clock className="h-3 w-3" />
                            Pre-order
                          </Badge>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {wa ? (
                          <Button
                            asChild
                            className="flex-1 bg-[#25D366] text-white hover:bg-[#1ebe5b]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <a href={wa} target="_blank" rel="noopener noreferrer">
                              <WhatsAppIcon className="h-4 w-4" />
                              WhatsApp
                            </a>
                          </Button>
                        ) : listing.farmer_phone ? (
                          <Button
                            asChild
                            variant="outline"
                            className="flex-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <a href={`tel:${listing.farmer_phone}`}>Contact</a>
                          </Button>
                        ) : null}
                        <Button
                          variant="outline"
                          className={wa || listing.farmer_phone ? '' : 'flex-1'}
                          onClick={() => router.push(`/marketplace/${listing.id}`)}
                        >
                          View
                          <ArrowUpRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect, use } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { formatNAD, whatsappLink, STAGE_COLORS } from '@/lib/marketplace'
import {
  ArrowLeft,
  MapPin,
  User,
  Phone,
  Leaf,
  Clock,
  TrendingUp,
  Package,
  ShoppingCart,
  Truck,
  Calendar,
  CheckCircle2,
  Home,
} from 'lucide-react'

interface Listing {
  id: number
  title: string
  description: string
  image_url: string | null
  location: string | null
  whatsapp_number: string | null
  farmer_id: number
  farmer_name: string
  farmer_phone?: string | null
  farm_name: string
  farm_address?: string | null
  region: string
  crop_name: string | null
  crop_category: string | null
  quantity: number
  available_quantity: number
  unit: string
  price_per_unit: number
  accepts_preorders: boolean
  delivery_options: string[]
  current_stage: string | null
  expected_harvest_date: string | null
  status: string
  created_at: string
}

const STAGES = [
  { key: 'land_preparation', label: 'Land Prep' },
  { key: 'planting', label: 'Planting' },
  { key: 'growing', label: 'Growing' },
  { key: 'flowering', label: 'Flowering' },
  { key: 'harvesting', label: 'Harvest' },
  { key: 'completed', label: 'Complete' },
]

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.18c-.25.69-1.45 1.32-2 1.4-.51.08-1.16.11-1.87-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.94-4.3-5.09-4.5-.15-.2-1.22-1.62-1.22-3.08 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .39.002.56.01.18.008.42-.07.66.5.25.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.44.53-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.39-.25.66-.15.27.1 1.71.81 2 .96.3.15.5.22.57.35.07.12.07.69-.18 1.38Z" />
    </svg>
  )
}

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { user } = useAuthStore()
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [orderDialogOpen, setOrderDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [orderData, setOrderData] = useState({
    quantity: '',
    delivery_method: 'pickup',
    delivery_address: '',
    notes: '',
    is_preorder: false,
  })

  const isBuyer = user?.role === 'buyer'

  useEffect(() => {
    fetchListing()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function fetchListing() {
    try {
      const response = await fetch(`/api/marketplace/listings/${id}`)
      const data = await response.json()
      if (data.listing) {
        const l = data.listing
        if (typeof l.delivery_options === 'string') {
          try {
            l.delivery_options = JSON.parse(l.delivery_options)
          } catch {
            l.delivery_options = ['pickup']
          }
        }
        if (!Array.isArray(l.delivery_options)) l.delivery_options = ['pickup']
        setListing(l)
      }
    } catch (error) {
      console.error('Error fetching listing:', error)
      toast.error('Failed to load listing')
    } finally {
      setLoading(false)
    }
  }

  async function handlePlaceOrder() {
    if (!listing) return
    const qty = parseFloat(orderData.quantity)
    if (!qty || qty <= 0) {
      toast.error('Please enter a valid quantity')
      return
    }
    if (!orderData.is_preorder && qty > listing.available_quantity) {
      toast.error(`Only ${listing.available_quantity} ${listing.unit} available`)
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/marketplace/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listing_id: listing.id,
          quantity: qty,
          delivery_method: orderData.delivery_method,
          delivery_address: orderData.delivery_address || null,
          notes: orderData.notes || null,
          is_preorder: orderData.is_preorder,
        }),
      })
      const data = await response.json()
      if (data.success) {
        toast.success('Order placed successfully!')
        setOrderDialogOpen(false)
        router.push('/orders')
      } else {
        toast.error(data.error || 'Failed to place order')
      }
    } catch (error) {
      console.error('Error placing order:', error)
      toast.error('Failed to place order')
    } finally {
      setSubmitting(false)
    }
  }

  const getCurrentStageIndex = () => STAGES.findIndex((s) => s.key === listing?.current_stage)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <Package className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="mb-2 text-xl font-semibold">Listing not found</h2>
        <p className="mb-4 text-muted-foreground">This listing may have been removed</p>
        <Button onClick={() => router.push('/marketplace')}>Back to Marketplace</Button>
      </div>
    )
  }

  const orderTotal = parseFloat(orderData.quantity || '0') * listing.price_per_unit
  const wa = whatsappLink(
    listing.whatsapp_number,
    `Hi ${listing.farmer_name}, I'm interested in your "${listing.title}" listing on AgroTech.`,
  )
  const soldOut = listing.available_quantity <= 0

  return (
    <div className="min-h-screen pb-32">
      {/* Hero image with overlay header */}
      <div className="relative aspect-[16/10] w-full bg-muted sm:aspect-[21/9]">
        {listing.image_url ? (
          <Image
            src={listing.image_url || '/placeholder.svg'}
            alt={listing.title}
            fill
            unoptimized
            priority
            className="object-cover"
            sizes="100vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/30">
            <Leaf className="h-16 w-16 text-primary/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => router.back()}
            className="h-10 w-10 rounded-full shadow"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Badge
            className={
              soldOut
                ? 'bg-background/90 text-foreground'
                : 'bg-success text-success-foreground hover:bg-success'
            }
          >
            {soldOut ? 'Sold out' : 'Available'}
          </Badge>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
          <div className="mx-auto max-w-3xl">
            {listing.crop_category && (
              <Badge className="mb-2 bg-white/20 capitalize text-white hover:bg-white/20">
                {listing.crop_category}
              </Badge>
            )}
            <h1 className="text-2xl font-bold leading-tight text-balance sm:text-3xl">
              {listing.title}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/90">
              <span className="flex items-center gap-1.5">
                <User className="h-4 w-4" />
                {listing.farmer_name}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {listing.location || listing.region || 'Namibia'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
        {/* Price strip */}
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-3xl font-bold text-primary">
                {formatNAD(listing.price_per_unit)}
                <span className="text-base font-normal text-muted-foreground">/{listing.unit}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                {listing.available_quantity} {listing.unit} available
              </p>
            </div>
            {listing.accepts_preorders && (
              <Badge variant="outline" className="border-primary/40 text-primary">
                <Clock className="h-3.5 w-3.5" />
                Accepts pre-orders
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* Description */}
        {listing.description && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">About this produce</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed text-muted-foreground text-pretty">
                {listing.description}
              </p>
              {listing.crop_name && (
                <Badge variant="secondary" className="mt-3">
                  <Leaf className="h-3.5 w-3.5" />
                  {listing.crop_name}
                </Badge>
              )}
            </CardContent>
          </Card>
        )}

        {/* Seller / contact */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Seller &amp; contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">{listing.farmer_name}</p>
                <p className="truncate text-sm text-muted-foreground">{listing.farm_name}</p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <span>{listing.location || listing.region || 'Namibia'}</span>
              </div>
              {listing.farm_address && (
                <div className="flex items-start gap-2">
                  <Home className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>{listing.farm_address}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              {wa && (
                <Button asChild className="flex-1 bg-[#25D366] text-white hover:bg-[#1ebe5b]">
                  <a href={wa} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                </Button>
              )}
              {(listing.whatsapp_number || listing.farmer_phone) && (
                <Button asChild variant="outline" className="flex-1">
                  <a href={`tel:${listing.farmer_phone || listing.whatsapp_number}`}>
                    <Phone className="h-4 w-4" />
                    Call seller
                  </a>
                </Button>
              )}
            </div>
            {!wa && !listing.farmer_phone && !listing.whatsapp_number && (
              <p className="text-sm text-muted-foreground">
                No contact details provided. Place an order to reach this seller.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Crop progress */}
        {listing.current_stage && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-primary" />
                Crop progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 h-2 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${((getCurrentStageIndex() + 1) / STAGES.length) * 100}%` }}
                />
              </div>
              <div className="flex justify-between gap-1">
                {STAGES.map((stage, index) => (
                  <div
                    key={stage.key}
                    className={`flex flex-col items-center gap-1 ${
                      index <= getCurrentStageIndex() ? 'opacity-100' : 'opacity-40'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        index <= getCurrentStageIndex() ? 'bg-primary' : 'bg-muted-foreground/40'
                      }`}
                    />
                    <span className="text-center text-[10px] leading-tight">{stage.label}</span>
                  </div>
                ))}
              </div>
              {listing.current_stage && (
                <div className="mt-4">
                  <Badge variant="outline" className={STAGE_COLORS[listing.current_stage]}>
                    {listing.current_stage.replace(/_/g, ' ')}
                  </Badge>
                </div>
              )}
              {listing.expected_harvest_date && (
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted p-2 text-sm">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>
                    Expected harvest:{' '}
                    <strong>{new Date(listing.expected_harvest_date).toLocaleDateString()}</strong>
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Delivery */}
        {listing.delivery_options && listing.delivery_options.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Truck className="h-4 w-4 text-primary" />
                Delivery options
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {listing.delivery_options.map((option) => (
                  <Badge key={option} variant="secondary" className="capitalize">
                    {option.replace(/_/g, ' ')}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sticky buyer actions */}
      {isBuyer && (
        <div className="fixed inset-x-0 bottom-16 z-20 border-t border-border bg-background/95 p-3 backdrop-blur">
          <div className="mx-auto flex max-w-3xl gap-2">
            {wa && (
              <Button asChild variant="outline" className="flex-1">
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                  WhatsApp
                </a>
              </Button>
            )}
            {!soldOut ? (
              <Button className="flex-[2]" onClick={() => setOrderDialogOpen(true)}>
                <ShoppingCart className="h-4 w-4" />
                Place order
              </Button>
            ) : listing.accepts_preorders ? (
              <Button
                className="flex-[2]"
                variant="secondary"
                onClick={() => {
                  setOrderData((prev) => ({ ...prev, is_preorder: true }))
                  setOrderDialogOpen(true)
                }}
              >
                <Clock className="h-4 w-4" />
                Pre-order now
              </Button>
            ) : (
              <Button className="flex-[2]" disabled>
                Sold out
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Order dialog */}
      <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{orderData.is_preorder ? 'Pre-order' : 'Place order'}</DialogTitle>
            <DialogDescription>
              {listing.title} - {formatNAD(listing.price_per_unit)}/{listing.unit}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Quantity ({listing.unit}) *</Label>
              <Input
                type="number"
                placeholder="Enter quantity"
                value={orderData.quantity}
                onChange={(e) => setOrderData((prev) => ({ ...prev, quantity: e.target.value }))}
              />
              {!orderData.is_preorder && (
                <p className="text-xs text-muted-foreground">
                  Available: {listing.available_quantity} {listing.unit}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Delivery method</Label>
              <Select
                value={orderData.delivery_method}
                onValueChange={(value) =>
                  setOrderData((prev) => ({ ...prev, delivery_method: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(listing.delivery_options || ['pickup']).map((option) => (
                    <SelectItem key={option} value={option} className="capitalize">
                      {option.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {orderData.delivery_method !== 'pickup' && (
              <div className="space-y-2">
                <Label>Delivery address</Label>
                <Textarea
                  placeholder="Enter your delivery address"
                  value={orderData.delivery_address}
                  onChange={(e) =>
                    setOrderData((prev) => ({ ...prev, delivery_address: e.target.value }))
                  }
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea
                placeholder="Any special instructions..."
                value={orderData.notes}
                onChange={(e) => setOrderData((prev) => ({ ...prev, notes: e.target.value }))}
              />
            </div>

            {orderData.quantity && (
              <div className="rounded-lg bg-primary/10 p-3">
                <div className="flex items-center justify-between">
                  <span>Order total</span>
                  <span className="text-xl font-bold text-primary">{formatNAD(orderTotal)}</span>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOrderDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handlePlaceOrder} disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner className="h-4 w-4" />
                  Placing order...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm order
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

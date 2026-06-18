'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { ImageUpload } from '@/components/image-upload'
import { formatNAD } from '@/lib/marketplace'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Package,
  DollarSign,
  Truck,
  Info,
  Camera,
  Phone,
  MapPin,
} from 'lucide-react'

interface Farm {
  id: number
  name: string
  region: string
}

interface Planting {
  id: number
  crop_name: string
  current_stage: string
  expected_harvest_date: string
  plot_name: string
}

const UNITS = ['kg', 'ton', 'bundle', 'crate', 'bag', 'piece']
const DELIVERY_OPTIONS = [
  { value: 'pickup', label: 'Farm Pickup' },
  { value: 'local_delivery', label: 'Local Delivery' },
  { value: 'regional_delivery', label: 'Regional Delivery' },
  { value: 'nationwide', label: 'Nationwide Shipping' },
]

export default function NewListingPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [farms, setFarms] = useState<Farm[]>([])
  const [plantings, setPlantings] = useState<Planting[]>([])

  const [formData, setFormData] = useState({
    farm_id: '',
    planting_id: '',
    title: '',
    description: '',
    image_url: null as string | null,
    location: '',
    whatsapp_number: '',
    quantity: '',
    unit: 'kg',
    price_per_unit: '',
    delivery_options: ['pickup'] as string[],
    accepts_preorders: false,
  })

  useEffect(() => {
    if (user && user.role !== 'farmer') {
      router.push('/marketplace')
      return
    }
    if (user?.phone) {
      setFormData((prev) => ({ ...prev, whatsapp_number: prev.whatsapp_number || user.phone || '' }))
    }
    fetchFarmsAndPlantings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  async function fetchFarmsAndPlantings() {
    try {
      const farmsRes = await fetch('/api/farms')
      const farmsData = await farmsRes.json()
      if (farmsData.farms) {
        setFarms(farmsData.farms)
        if (farmsData.farms.length === 1) {
          setFormData((prev) => ({
            ...prev,
            farm_id: farmsData.farms[0].id.toString(),
            location: prev.location || farmsData.farms[0].region || '',
          }))
        }
      }

      const plantingsRes = await fetch('/api/plantings')
      const plantingsData = await plantingsRes.json()
      if (plantingsData.plantings) {
        setPlantings(
          plantingsData.plantings.filter((p: Planting) =>
            ['growing', 'flowering', 'harvesting'].includes(p.current_stage),
          ),
        )
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!formData.farm_id || !formData.title || !formData.quantity || !formData.price_per_unit) {
      toast.error('Please fill in all required fields')
      return
    }
    if (formData.delivery_options.length === 0) {
      toast.error('Select at least one delivery option')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch('/api/marketplace/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farm_id: parseInt(formData.farm_id),
          planting_id:
            formData.planting_id && formData.planting_id !== 'none'
              ? parseInt(formData.planting_id)
              : null,
          title: formData.title,
          description: formData.description || null,
          image_url: formData.image_url || null,
          location: formData.location || null,
          whatsapp_number: formData.whatsapp_number || null,
          quantity: parseFloat(formData.quantity),
          unit: formData.unit,
          price_per_unit: parseFloat(formData.price_per_unit),
          delivery_options: formData.delivery_options,
          accepts_preorders: formData.accepts_preorders,
        }),
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Listing published!')
        router.push('/marketplace')
      } else {
        toast.error(data.error || 'Failed to create listing')
      }
    } catch (error) {
      console.error('Error creating listing:', error)
      toast.error('Failed to create listing')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeliveryToggle = (option: string) => {
    setFormData((prev) => {
      const current = prev.delivery_options
      return current.includes(option)
        ? { ...prev, delivery_options: current.filter((o) => o !== option) }
        : { ...prev, delivery_options: [...current, option] }
    })
  }

  const selectedPlanting = plantings.find((p) => p.id.toString() === formData.planting_id)
  const totalValue =
    formData.quantity && formData.price_per_unit
      ? parseFloat(formData.quantity) * parseFloat(formData.price_per_unit)
      : 0

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-10 border-b border-primary/20 bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-4 sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="text-primary-foreground hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Create listing</h1>
            <p className="text-sm text-primary-foreground/80">List your produce for buyers</p>
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-5 p-4 sm:p-6">
        {/* Photo */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Camera className="h-4 w-4 text-primary" />
              Product photo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ImageUpload
              value={formData.image_url}
              onChange={(url) => setFormData((prev) => ({ ...prev, image_url: url }))}
              label=""
              hint="Add a clear photo of your produce. Buyers are far more likely to order listings with a real photo."
            />
          </CardContent>
        </Card>

        {/* Farm & product */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Package className="h-4 w-4 text-primary" />
              Farm &amp; product
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Select farm *</Label>
              <Select
                value={formData.farm_id}
                onValueChange={(value) => {
                  const farm = farms.find((f) => f.id.toString() === value)
                  setFormData((prev) => ({
                    ...prev,
                    farm_id: value,
                    location: prev.location || farm?.region || '',
                  }))
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose your farm" />
                </SelectTrigger>
                <SelectContent>
                  {farms.map((farm) => (
                    <SelectItem key={farm.id} value={farm.id.toString()}>
                      {farm.name} - {farm.region}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Link to active crop (optional)</Label>
              <Select
                value={formData.planting_id}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, planting_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a crop to link" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {plantings.map((planting) => (
                    <SelectItem key={planting.id} value={planting.id.toString()}>
                      {planting.crop_name} - {planting.plot_name} ({planting.current_stage})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedPlanting && (
                <div className="flex items-center gap-2 rounded bg-muted p-2 text-sm text-muted-foreground">
                  <Info className="h-4 w-4" />
                  <span>
                    Buyers can track crop progress. Harvest:{' '}
                    {new Date(selectedPlanting.expected_harvest_date).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Listing title *</Label>
              <Input
                placeholder="e.g., Fresh Organic Tomatoes"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe your produce, quality, growing methods..."
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact & location */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Phone className="h-4 w-4 text-primary" />
              Contact &amp; location
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>WhatsApp number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="tel"
                  placeholder="+264 81 234 5678"
                  value={formData.whatsapp_number}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, whatsapp_number: e.target.value }))
                  }
                  className="pl-10"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Buyers will see a one-tap WhatsApp button to reach you about this listing.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Pickup location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="e.g., Windhoek, Khomas"
                  value={formData.location}
                  onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pricing & quantity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-4 w-4 text-primary" />
              Pricing &amp; quantity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Quantity *</Label>
                <Input
                  type="number"
                  placeholder="100"
                  value={formData.quantity}
                  onChange={(e) => setFormData((prev) => ({ ...prev, quantity: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Unit *</Label>
                <Select
                  value={formData.unit}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, unit: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {UNITS.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Price per {formData.unit} (NAD) *</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="50.00"
                value={formData.price_per_unit}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, price_per_unit: e.target.value }))
                }
              />
            </div>

            {totalValue > 0 && (
              <div className="rounded-lg bg-primary/10 p-3">
                <p className="text-sm text-muted-foreground">Total listing value</p>
                <p className="text-xl font-bold text-primary">{formatNAD(totalValue)}</p>
              </div>
            )}

            <div className="flex items-center justify-between rounded-lg bg-muted p-3">
              <div>
                <Label className="font-medium">Accept pre-orders</Label>
                <p className="text-xs text-muted-foreground">Allow buyers to order before harvest</p>
              </div>
              <Switch
                checked={formData.accepts_preorders}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, accepts_preorders: checked }))
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Delivery */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Truck className="h-4 w-4 text-primary" />
              Delivery options
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {DELIVERY_OPTIONS.map((option) => (
              <div
                key={option.value}
                className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${
                  formData.delivery_options.includes(option.value)
                    ? 'border-primary bg-primary/5'
                    : 'border-border'
                }`}
                onClick={() => handleDeliveryToggle(option.value)}
              >
                <span className="font-medium">{option.label}</span>
                <Switch
                  checked={formData.delivery_options.includes(option.value)}
                  onCheckedChange={() => handleDeliveryToggle(option.value)}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Button type="submit" className="h-12 w-full text-base font-semibold" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner className="h-4 w-4" />
              Publishing...
            </>
          ) : (
            'Publish listing'
          )}
        </Button>
      </form>
    </div>
  )
}

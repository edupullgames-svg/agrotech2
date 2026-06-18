'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { 
  ArrowLeft, 
  ArrowRight,
  Sprout, 
  Loader2,
  Search,
  Droplets,
  Calendar,
  CheckCircle2,
  Apple,
  Carrot,
  Leaf,
  BookOpen,
  Shovel,
  Bug,
  Package,
  Play,
  AlertTriangle,
  Info
} from 'lucide-react'
import type { Crop, PlantType } from '@/lib/types'
import { PLANT_TYPE_LABELS, CROP_STAGE_LABELS, canAddCrop, getRemainingCropSlots, SUBSCRIPTION_PLANS } from '@/lib/types'
import { CROPS_DATABASE, getCropsByPlantType, getCropById } from '@/lib/crops-data'
import { useAuthStore } from '@/lib/store'

const waterNeedsLabels: Record<string, { label: string; color: string }> = {
  low: { label: 'Low', color: 'text-amber-600' },
  medium: { label: 'Medium', color: 'text-blue-500' },
  high: { label: 'High', color: 'text-blue-700' },
}

const plantTypeIcons: Record<PlantType, React.ElementType> = {
  fruits: Apple,
  vegetables: Leaf,
  root: Carrot,
}

const plantTypeDescriptions: Record<PlantType, string> = {
  fruits: 'Mangoes, papayas, watermelons and other fruit-bearing plants',
  vegetables: 'Tomatoes, spinach, cabbage, maize and other vegetables/grains',
  root: 'Sweet potatoes, cassava, carrots and other root crops',
}

export default function NewCropPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [step, setStep] = useState(1)
  const [search, setSearch] = useState('')
  const [selectedPlantType, setSelectedPlantType] = useState<PlantType | null>(null)
  const [selectedCropId, setSelectedCropId] = useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentCropCount] = useState(0) // Will be fetched from API in real implementation
  const [formData, setFormData] = useState({
    field_name: '',
    area_hectares: '',
    planting_date: new Date().toISOString().split('T')[0],
    notes: '',
  })

  // Get crops for selected plant type
  const availableCrops = useMemo(() => {
    if (!selectedPlantType) return []
    return getCropsByPlantType(selectedPlantType)
  }, [selectedPlantType])

  // Filter crops by search
  const filteredCrops = useMemo(() => {
    if (!search) return availableCrops
    return availableCrops.filter(crop => 
      crop.name.toLowerCase().includes(search.toLowerCase()) ||
      crop.name_local?.toLowerCase().includes(search.toLowerCase())
    )
  }, [availableCrops, search])

  // Get selected crop details
  const selectedCrop = useMemo(() => {
    if (!selectedCropId) return null
    return getCropById(selectedCropId)
  }, [selectedCropId])

  // Subscription check
  const subscriptionTier = user?.subscription_tier || 'free'
  const canAdd = canAddCrop(
    { ...user!, subscription_tier: subscriptionTier } as any, 
    currentCropCount
  )
  const remainingSlots = getRemainingCropSlots(
    { ...user!, subscription_tier: subscriptionTier } as any, 
    currentCropCount
  )

  const handlePlantTypeSelect = (type: PlantType) => {
    setSelectedPlantType(type)
    setSelectedCropId(null)
    setSearch('')
    setStep(2)
  }

  const handleCropSelect = (cropId: number) => {
    setSelectedCropId(cropId)
  }

  const handleSubmit = async () => {
    if (!selectedCrop) return

    if (!formData.field_name || !formData.area_hectares || !formData.planting_date) {
      toast.error('Please fill in all required fields')
      return
    }

    if (!canAdd) {
      toast.error('You have reached your crop limit. Please upgrade your subscription.')
      return
    }

    setIsSubmitting(true)

    try {
      const res = await fetch('/api/plantings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop_id: selectedCrop.id,
          ...formData,
          area_hectares: parseFloat(formData.area_hectares),
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to create planting')
        return
      }

      toast.success('Crop planting created successfully!')
      router.push(`/crops/${data.planting.id}`)
    } catch {
      toast.error('Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  const progress = step === 1 ? 25 : step === 2 ? 50 : step === 3 ? 75 : 100

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b border-border p-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/crops">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="font-semibold">New Crop Planting</h1>
            <p className="text-xs text-muted-foreground">
              Step {step} of 4
            </p>
          </div>
          {remainingSlots !== Infinity && (
            <Badge variant={remainingSlots > 0 ? 'secondary' : 'destructive'}>
              {remainingSlots} slots left
            </Badge>
          )}
        </div>
        <Progress value={progress} className="h-1 mt-4" />
      </header>

      <main className="p-4 pb-32">
        {/* Step 1: Select Plant Type */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Sprout className="h-12 w-12 text-primary mx-auto mb-3" />
              <h2 className="text-xl font-bold">What do you want to plant?</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Select a category to see available crops
              </p>
            </div>

            {!canAdd && (
              <Card className="bg-amber-50 border-amber-200 dark:bg-amber-950 dark:border-amber-800">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-amber-800 dark:text-amber-200">Crop Limit Reached</p>
                      <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                        You&apos;ve reached the maximum of {SUBSCRIPTION_PLANS[subscriptionTier].maxCrops} crops 
                        on your {SUBSCRIPTION_PLANS[subscriptionTier].name} plan.
                      </p>
                      <Button variant="link" className="px-0 h-auto mt-2 text-amber-700" asChild>
                        <Link href="/profile?tab=subscription">Upgrade your plan</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4">
              {(['fruits', 'vegetables', 'root'] as PlantType[]).map((type) => {
                const Icon = plantTypeIcons[type]
                const cropCount = getCropsByPlantType(type).length
                return (
                  <Card
                    key={type}
                    className={`cursor-pointer transition-all hover:border-primary/50 hover:shadow-md ${
                      !canAdd ? 'opacity-50 pointer-events-none' : ''
                    }`}
                    onClick={() => handlePlantTypeSelect(type)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                          <Icon className="h-7 w-7 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{PLANT_TYPE_LABELS[type]}</h3>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {plantTypeDescriptions[type]}
                          </p>
                          <Badge variant="secondary" className="mt-2">
                            {cropCount} crops available
                          </Badge>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 2: Select Specific Crop */}
        {step === 2 && selectedPlantType && (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold">Select a {PLANT_TYPE_LABELS[selectedPlantType].slice(0, -1)}</h2>
              <p className="text-sm text-muted-foreground">
                Choose the crop you want to plant
              </p>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search crops..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Crop List */}
            <div className="grid grid-cols-1 gap-3">
              {filteredCrops.map((crop) => (
                <Card
                  key={crop.id}
                  className={`cursor-pointer transition-all ${
                    selectedCropId === crop.id
                      ? 'ring-2 ring-primary border-primary'
                      : 'hover:border-primary/50'
                  }`}
                  onClick={() => handleCropSelect(crop.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Sprout className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{crop.name}</h3>
                          {crop.name_local && (
                            <span className="text-sm text-muted-foreground">
                              ({crop.name_local})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{crop.days_to_harvest} days</span>
                          </div>
                          <div className={`flex items-center gap-1 ${waterNeedsLabels[crop.water_needs].color}`}>
                            <Droplets className="h-3 w-3" />
                            <span>{waterNeedsLabels[crop.water_needs].label}</span>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                          {crop.description}
                        </p>
                      </div>
                      {selectedCropId === crop.id && (
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredCrops.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No crops found matching your search</p>
              </div>
            )}

            <div className="fixed bottom-20 left-0 right-0 p-4 bg-background border-t">
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 h-12" onClick={() => {
                  setStep(1)
                  setSelectedPlantType(null)
                }}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button
                  className="flex-1 h-12"
                  disabled={!selectedCropId}
                  onClick={() => setStep(3)}
                >
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Planting Details */}
        {step === 3 && selectedCrop && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold">Planting Details</h2>
              <p className="text-sm text-muted-foreground">
                Enter details about your {selectedCrop.name} planting
              </p>
            </div>

            {/* Selected Crop Summary */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Sprout className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium">{selectedCrop.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedCrop.days_to_harvest} days to harvest
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="field_name">Field / Plot Name *</Label>
                <Input
                  id="field_name"
                  placeholder="e.g., North Field, Garden Plot A"
                  value={formData.field_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, field_name: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="area">Area (hectares) *</Label>
                <Input
                  id="area"
                  type="number"
                  step="0.1"
                  placeholder="e.g., 2.5"
                  value={formData.area_hectares}
                  onChange={(e) => setFormData(prev => ({ ...prev, area_hectares: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="planting_date">Planting Date *</Label>
                <Input
                  id="planting_date"
                  type="date"
                  value={formData.planting_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, planting_date: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional notes about this planting..."
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                />
              </div>
            </div>

            <div className="fixed bottom-20 left-0 right-0 p-4 bg-background border-t">
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(2)}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button 
                  className="flex-1 h-12" 
                  onClick={() => setStep(4)}
                  disabled={!formData.field_name || !formData.area_hectares || !formData.planting_date}
                >
                  Review
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review & Farming Guide Preview */}
        {step === 4 && selectedCrop && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-3" />
              <h2 className="text-xl font-bold">Review & Confirm</h2>
              <p className="text-sm text-muted-foreground">
                Check your planting details and preview the farming guide
              </p>
            </div>

            {/* Planting Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Planting Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Sprout className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{selectedCrop.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {PLANT_TYPE_LABELS[selectedCrop.plant_type]}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Field</p>
                    <p className="font-medium">{formData.field_name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Area</p>
                    <p className="font-medium">{formData.area_hectares} hectares</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Planting Date</p>
                    <p className="font-medium">{new Date(formData.planting_date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Expected Harvest</p>
                    <p className="font-medium">
                      {new Date(new Date(formData.planting_date).getTime() + selectedCrop.days_to_harvest * 24 * 60 * 60 * 1000).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {formData.notes && (
                  <div className="pt-4 border-t">
                    <p className="text-muted-foreground text-sm">Notes</p>
                    <p className="text-sm mt-1">{formData.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Farming Guide Preview */}
            {selectedCrop.farming_guide && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Farming Guide Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="stages" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="stages">Stages</TabsTrigger>
                      <TabsTrigger value="care">Care</TabsTrigger>
                      <TabsTrigger value="pests">Pests</TabsTrigger>
                      <TabsTrigger value="materials">Materials</TabsTrigger>
                    </TabsList>

                    <TabsContent value="stages" className="mt-4">
                      <ScrollArea className="h-64">
                        <div className="space-y-3">
                          {selectedCrop.farming_guide.growthStages.map((stage, index) => (
                            <div key={stage.stage} className="flex gap-3 p-3 rounded-lg bg-muted/50">
                              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium text-primary">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <p className="font-medium">{stage.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {stage.durationDays} days - {stage.description}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>

                    <TabsContent value="care" className="mt-4">
                      <ScrollArea className="h-64">
                        <Accordion type="single" collapsible className="w-full">
                          <AccordionItem value="land">
                            <AccordionTrigger>
                              <div className="flex items-center gap-2">
                                <Shovel className="h-4 w-4" />
                                Land Preparation
                              </div>
                            </AccordionTrigger>
                            <AccordionContent>
                              <ul className="space-y-1 text-sm">
                                {selectedCrop.farming_guide.landPreparation.steps.map((step, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <span className="text-primary">•</span>
                                    {step}
                                  </li>
                                ))}
                              </ul>
                            </AccordionContent>
                          </AccordionItem>
                          <AccordionItem value="watering">
                            <AccordionTrigger>
                              <div className="flex items-center gap-2">
                                <Droplets className="h-4 w-4" />
                                Watering Schedule
                              </div>
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="space-y-2 text-sm">
                                <p><strong>Frequency:</strong> {selectedCrop.farming_guide.wateringSchedule.frequency}</p>
                                <p><strong>Amount:</strong> {selectedCrop.farming_guide.wateringSchedule.amount}</p>
                                <p><strong>Method:</strong> {selectedCrop.farming_guide.wateringSchedule.method}</p>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                          <AccordionItem value="fertilizer">
                            <AccordionTrigger>
                              <div className="flex items-center gap-2">
                                <Package className="h-4 w-4" />
                                Fertilizer Schedule
                              </div>
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="space-y-2 text-sm">
                                <p><strong>Type:</strong> {selectedCrop.farming_guide.fertilizerSchedule.type}</p>
                                <p><strong>Frequency:</strong> {selectedCrop.farming_guide.fertilizerSchedule.frequency}</p>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      </ScrollArea>
                    </TabsContent>

                    <TabsContent value="pests" className="mt-4">
                      <ScrollArea className="h-64">
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium text-sm flex items-center gap-2 mb-2">
                              <Bug className="h-4 w-4" />
                              Common Pests
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {selectedCrop.farming_guide.pestControl.commonPests.map((pest) => (
                                <Badge key={pest} variant="outline">{pest}</Badge>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium text-sm mb-2">Prevention Methods</h4>
                            <ul className="space-y-1 text-sm">
                              {selectedCrop.farming_guide.pestControl.preventionMethods.map((method, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-primary">•</span>
                                  {method}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </ScrollArea>
                    </TabsContent>

                    <TabsContent value="materials" className="mt-4">
                      <ScrollArea className="h-64">
                        <div className="space-y-3">
                          {selectedCrop.farming_guide.materialsNeeded.map((material, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                              <div>
                                <p className="font-medium text-sm">{material.name}</p>
                                <p className="text-xs text-muted-foreground">{material.quantity}</p>
                              </div>
                              <div className="text-right">
                                {material.estimatedCost && (
                                  <p className="text-sm font-medium">N${material.estimatedCost}</p>
                                )}
                                {material.optional && (
                                  <Badge variant="secondary" className="text-xs">Optional</Badge>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}

            {/* Video Resources (if available) */}
            {selectedCrop.farming_guide?.videoUrls && selectedCrop.farming_guide.videoUrls.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Play className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Video Guides Available</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedCrop.farming_guide.videoUrls.length} video tutorial(s) for {selectedCrop.name}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Info Card */}
            <Card className="bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-800 dark:text-blue-200">What happens next?</p>
                    <p className="text-blue-700 dark:text-blue-300 mt-1">
                      After confirming, you&apos;ll receive notifications for each growth stage, watering reminders, 
                      and pest alerts to help you achieve the best harvest.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="fixed bottom-20 left-0 right-0 p-4 bg-background border-t">
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(3)}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button 
                  className="flex-1 h-12" 
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Start Planting
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

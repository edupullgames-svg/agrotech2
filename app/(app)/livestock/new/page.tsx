'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import useSWR from 'swr'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { 
  ArrowLeft, 
  ArrowRight,
  Loader2,
  CheckCircle2
} from 'lucide-react'
import type { LivestockBreed, LivestockType } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then(res => res.json())

const typeOptions: { value: LivestockType; label: string; emoji: string }[] = [
  { value: 'cattle', label: 'Cattle', emoji: '🐄' },
  { value: 'goat', label: 'Goat', emoji: '🐐' },
  { value: 'sheep', label: 'Sheep', emoji: '🐑' },
  { value: 'pig', label: 'Pig', emoji: '🐷' },
  { value: 'poultry', label: 'Poultry', emoji: '🐔' },
]

export default function NewAnimalPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    type: '' as LivestockType | '',
    breed_id: '',
    tag_number: '',
    name: '',
    gender: 'male' as 'male' | 'female',
    birth_date: '',
    acquisition_date: new Date().toISOString().split('T')[0],
    acquisition_type: 'purchased' as 'born' | 'purchased' | 'gifted',
    weight_kg: '',
    notes: '',
  })

  const { data: breedsData } = useSWR(
    formData.type ? `/api/livestock/breeds?type=${formData.type}` : null,
    fetcher
  )

  const breeds: LivestockBreed[] = breedsData?.breeds || []

  const handleSubmit = async () => {
    if (!formData.type || !formData.breed_id || !formData.tag_number || !formData.acquisition_date) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)

    try {
      const res = await fetch('/api/livestock/animals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          breed_id: parseInt(formData.breed_id),
          weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to add animal')
        return
      }

      toast.success('Animal added successfully!')
      router.push(`/livestock/${data.animal.id}`)
    } catch {
      toast.error('Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  const progress = step === 1 ? 33 : step === 2 ? 66 : 100

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b border-border p-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/livestock">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="font-semibold">Add New Animal</h1>
            <p className="text-xs text-muted-foreground">Step {step} of 3</p>
          </div>
        </div>
        <Progress value={progress} className="h-1 mt-4" />
      </header>

      <main className="p-4 pb-32">
        {/* Step 1: Select Type */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <span className="text-5xl mb-3 block">🐾</span>
              <h2 className="text-xl font-bold">What type of animal?</h2>
              <p className="text-sm text-muted-foreground">
                Select the livestock category
              </p>
            </div>

            <RadioGroup
              value={formData.type}
              onValueChange={(value) => setFormData(prev => ({ 
                ...prev, 
                type: value as LivestockType,
                breed_id: '' // Reset breed when type changes
              }))}
              className="grid grid-cols-2 gap-3"
            >
              {typeOptions.map((option) => (
                <Label
                  key={option.value}
                  htmlFor={option.value}
                  className={`flex flex-col items-center gap-2 p-4 border rounded-xl cursor-pointer transition-all ${
                    formData.type === option.value
                      ? 'border-primary bg-primary/5 ring-2 ring-primary'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <RadioGroupItem value={option.value} id={option.value} className="sr-only" />
                  <span className="text-4xl">{option.emoji}</span>
                  <span className="font-medium">{option.label}</span>
                </Label>
              ))}
            </RadioGroup>
          </div>
        )}

        {/* Step 2: Breed & Details */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <span className="text-5xl mb-3 block">
                {typeOptions.find(t => t.value === formData.type)?.emoji}
              </span>
              <h2 className="text-xl font-bold">Animal Details</h2>
              <p className="text-sm text-muted-foreground">
                Enter breed and identification info
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="breed">Breed *</Label>
                <Select
                  value={formData.breed_id}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, breed_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select breed" />
                  </SelectTrigger>
                  <SelectContent>
                    {breeds.map((breed) => (
                      <SelectItem key={breed.id} value={breed.id.toString()}>
                        {breed.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tag_number">Tag Number *</Label>
                <Input
                  id="tag_number"
                  placeholder="e.g., A001, TAG-123"
                  value={formData.tag_number}
                  onChange={(e) => setFormData(prev => ({ ...prev, tag_number: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Name (Optional)</Label>
                <Input
                  id="name"
                  placeholder="Give your animal a name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Gender *</Label>
                <RadioGroup
                  value={formData.gender}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value as 'male' | 'female' }))}
                  className="flex gap-4"
                >
                  <Label
                    htmlFor="male"
                    className={`flex-1 flex items-center justify-center gap-2 p-3 border rounded-lg cursor-pointer ${
                      formData.gender === 'male' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <RadioGroupItem value="male" id="male" />
                    <span>Male</span>
                  </Label>
                  <Label
                    htmlFor="female"
                    className={`flex-1 flex items-center justify-center gap-2 p-3 border rounded-lg cursor-pointer ${
                      formData.gender === 'female' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <RadioGroupItem value="female" id="female" />
                    <span>Female</span>
                  </Label>
                </RadioGroup>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Additional Info */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-3" />
              <h2 className="text-xl font-bold">Additional Information</h2>
              <p className="text-sm text-muted-foreground">
                Optional details about your animal
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="birth_date">Birth Date</Label>
                  <Input
                    id="birth_date"
                    type="date"
                    value={formData.birth_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, birth_date: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    placeholder="e.g., 250"
                    value={formData.weight_kg}
                    onChange={(e) => setFormData(prev => ({ ...prev, weight_kg: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="acquisition_date">Acquisition Date *</Label>
                <Input
                  id="acquisition_date"
                  type="date"
                  value={formData.acquisition_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, acquisition_date: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>How did you acquire this animal?</Label>
                <RadioGroup
                  value={formData.acquisition_type}
                  onValueChange={(value) => setFormData(prev => ({ 
                    ...prev, 
                    acquisition_type: value as 'born' | 'purchased' | 'gifted'
                  }))}
                  className="flex gap-2"
                >
                  {[
                    { value: 'born', label: 'Born on farm' },
                    { value: 'purchased', label: 'Purchased' },
                    { value: 'gifted', label: 'Gifted' },
                  ].map((option) => (
                    <Label
                      key={option.value}
                      htmlFor={`acq-${option.value}`}
                      className={`flex-1 flex items-center justify-center gap-1 p-2 border rounded-lg cursor-pointer text-sm ${
                        formData.acquisition_type === option.value 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border'
                      }`}
                    >
                      <RadioGroupItem value={option.value} id={`acq-${option.value}`} className="sr-only" />
                      <span>{option.label}</span>
                    </Label>
                  ))}
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional notes about this animal..."
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Navigation */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-background border-t">
        <div className="flex gap-3">
          {step > 1 && (
            <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(step - 1)}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          )}
          {step < 3 ? (
            <Button 
              className="flex-1 h-12" 
              onClick={() => setStep(step + 1)}
              disabled={
                (step === 1 && !formData.type) ||
                (step === 2 && (!formData.breed_id || !formData.tag_number))
              }
            >
              Continue
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button 
              className="flex-1 h-12" 
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Add Animal
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

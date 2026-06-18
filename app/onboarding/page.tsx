'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Progress } from '@/components/ui/progress'
import { Loader2, Sprout, Tractor, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { useAuthStore } from '@/lib/store'
import { NAMIBIA_REGIONS } from '@/lib/types'

export default function OnboardingPage() {
  const router = useRouter()
  const { user, setFarmerProfile, setBuyerProfile, setExpertProfile } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState(1)
  const totalSteps = user?.role === 'farmer' ? 3 : 2

  // Farmer profile data
  const [farmerData, setFarmerData] = useState({
    farm_name: '',
    region: '',
    constituency: '',
    farm_size_hectares: '',
    farming_type: 'mixed' as 'crops' | 'livestock' | 'mixed',
    years_experience: '',
    bio: '',
  })

  // Buyer profile data
  const [buyerData, setBuyerData] = useState({
    business_name: '',
    buyer_type: 'individual' as 'individual' | 'business' | 'cooperative' | 'government',
    region: '',
  })

  // Expert profile data
  const [expertData, setExpertData] = useState({
    specialization: [] as string[],
    qualifications: '',
    years_experience: '',
    organization: '',
    hourly_rate: '',
    bio: '',
  })

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  const handleSubmit = async () => {
    setIsLoading(true)

    try {
      let profileData = {}

      if (user?.role === 'farmer') {
        profileData = {
          ...farmerData,
          farm_size_hectares: parseFloat(farmerData.farm_size_hectares) || 0,
          years_experience: parseInt(farmerData.years_experience) || 0,
        }
      } else if (user?.role === 'buyer') {
        profileData = buyerData
      } else if (user?.role === 'expert') {
        profileData = {
          ...expertData,
          years_experience: parseInt(expertData.years_experience) || 0,
          hourly_rate: parseFloat(expertData.hourly_rate) || 0,
        }
      }

      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to create profile')
        return
      }

      if (user?.role === 'farmer') {
        setFarmerProfile(data.profile)
      } else if (user?.role === 'buyer') {
        setBuyerProfile(data.profile)
      } else if (user?.role === 'expert') {
        setExpertProfile(data.profile)
      }

      toast.success('Profile created successfully!')
      router.push('/dashboard')
    } catch {
      toast.error('Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  const progress = (step / totalSteps) * 100

  if (!user) return null

  const roleLabel =
    user.role === 'farmer' ? 'Farmer setup' : user.role === 'buyer' ? 'Buyer setup' : 'Expert setup'

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Brand header band */}
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-6 py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-foreground/15 ring-1 ring-primary-foreground/20">
            <Image src="/logo.png" alt="AgroTech" width={28} height={28} className="rounded-md" />
          </div>
          <div className="leading-tight">
            <p className="text-base font-bold tracking-tight">AgroTech</p>
            <p className="text-xs text-primary-foreground/70">{roleLabel}</p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-6 py-8">
        {/* Progress */}
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-foreground">
              Step {step} of {totalSteps}
            </span>
            <span className="text-muted-foreground">{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Content card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          {user.role === 'farmer' && (
            <FarmerOnboarding step={step} data={farmerData} setData={setFarmerData} />
          )}

          {user.role === 'buyer' && (
            <BuyerOnboarding step={step} data={buyerData} setData={setBuyerData} />
          )}

          {user.role === 'expert' && (
            <ExpertOnboarding step={step} data={expertData} setData={setExpertData} />
          )}

          {/* Navigation */}
          <div className="mt-8 flex gap-3">
            {step > 1 && (
              <Button variant="outline" className="h-12 flex-1" onClick={() => setStep(step - 1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            )}
            {step < totalSteps ? (
              <Button className="h-12 flex-1" onClick={() => setStep(step + 1)}>
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button className="h-12 flex-1" onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Profile...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Complete Setup
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Your information is encrypted and used only to personalize your experience.
        </p>
      </main>
    </div>
  )
}

function FarmerOnboarding({
  step,
  data,
  setData,
}: {
  step: number
  data: {
    farm_name: string
    region: string
    constituency: string
    farm_size_hectares: string
    farming_type: 'crops' | 'livestock' | 'mixed'
    years_experience: string
    bio: string
  }
  setData: React.Dispatch<React.SetStateAction<typeof data>>
}) {
  if (step === 1) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <Tractor className="h-12 w-12 text-primary mx-auto mb-3" />
          <h1 className="text-xl font-bold">Tell us about your farm</h1>
          <p className="text-muted-foreground text-sm">
            This helps us personalize your experience
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="farm_name">Farm Name</Label>
            <Input
              id="farm_name"
              placeholder="e.g., Green Valley Farm"
              value={data.farm_name}
              onChange={(e) => setData(prev => ({ ...prev, farm_name: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="region">Region</Label>
            <Select
              value={data.region}
              onValueChange={(value) => setData(prev => ({ ...prev, region: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your region" />
              </SelectTrigger>
              <SelectContent>
                {NAMIBIA_REGIONS.map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="constituency">Constituency (Optional)</Label>
            <Input
              id="constituency"
              placeholder="Enter your constituency"
              value={data.constituency}
              onChange={(e) => setData(prev => ({ ...prev, constituency: e.target.value }))}
            />
          </div>
        </div>
      </div>
    )
  }

  if (step === 2) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <Sprout className="h-12 w-12 text-primary mx-auto mb-3" />
          <h1 className="text-xl font-bold">What type of farming?</h1>
          <p className="text-muted-foreground text-sm">
            Select your primary farming activity
          </p>
        </div>

        <RadioGroup
          value={data.farming_type}
          onValueChange={(value) => setData(prev => ({ ...prev, farming_type: value as typeof data.farming_type }))}
          className="space-y-3"
        >
          {[
            { value: 'crops', label: 'Crop Farming', desc: 'Growing vegetables, grains, fruits' },
            { value: 'livestock', label: 'Livestock Farming', desc: 'Raising cattle, goats, poultry' },
            { value: 'mixed', label: 'Mixed Farming', desc: 'Both crops and livestock' },
          ].map((option) => (
            <Label
              key={option.value}
              htmlFor={option.value}
              className={`flex items-center gap-4 p-4 border rounded-xl cursor-pointer transition-all ${
                data.farming_type === option.value
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <RadioGroupItem value={option.value} id={option.value} />
              <div>
                <span className="font-medium">{option.label}</span>
                <p className="text-sm text-muted-foreground">{option.desc}</p>
              </div>
            </Label>
          ))}
        </RadioGroup>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="farm_size">Farm Size (hectares)</Label>
            <Input
              id="farm_size"
              type="number"
              placeholder="e.g., 10"
              value={data.farm_size_hectares}
              onChange={(e) => setData(prev => ({ ...prev, farm_size_hectares: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="experience">Years of Experience</Label>
            <Input
              id="experience"
              type="number"
              placeholder="e.g., 5"
              value={data.years_experience}
              onChange={(e) => setData(prev => ({ ...prev, years_experience: e.target.value }))}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-3" />
        <h1 className="text-xl font-bold">Almost done!</h1>
        <p className="text-muted-foreground text-sm">
          Add a brief description about your farm
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Farm Description (Optional)</Label>
        <Textarea
          id="bio"
          placeholder="Tell us about your farm, what you grow, and your farming goals..."
          value={data.bio}
          onChange={(e) => setData(prev => ({ ...prev, bio: e.target.value }))}
          rows={4}
        />
      </div>
    </div>
  )
}

function BuyerOnboarding({
  step,
  data,
  setData,
}: {
  step: number
  data: {
    business_name: string
    buyer_type: 'individual' | 'business' | 'cooperative' | 'government'
    region: string
  }
  setData: React.Dispatch<React.SetStateAction<typeof data>>
}) {
  if (step === 1) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h1 className="text-xl font-bold">Buyer Profile</h1>
          <p className="text-muted-foreground text-sm">
            Tell us about yourself or your business
          </p>
        </div>

        <RadioGroup
          value={data.buyer_type}
          onValueChange={(value) => setData(prev => ({ ...prev, buyer_type: value as typeof data.buyer_type }))}
          className="space-y-3"
        >
          {[
            { value: 'individual', label: 'Individual Buyer', desc: 'Purchasing for personal use' },
            { value: 'business', label: 'Business', desc: 'Restaurant, shop, or company' },
            { value: 'cooperative', label: 'Cooperative', desc: 'Farmers cooperative or group' },
            { value: 'government', label: 'Government', desc: 'Government institution' },
          ].map((option) => (
            <Label
              key={option.value}
              htmlFor={`buyer-${option.value}`}
              className={`flex items-center gap-4 p-4 border rounded-xl cursor-pointer transition-all ${
                data.buyer_type === option.value
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <RadioGroupItem value={option.value} id={`buyer-${option.value}`} />
              <div>
                <span className="font-medium">{option.label}</span>
                <p className="text-sm text-muted-foreground">{option.desc}</p>
              </div>
            </Label>
          ))}
        </RadioGroup>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold">Location & Details</h1>
        <p className="text-muted-foreground text-sm">
          Help farmers find you
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="business_name">Business Name (Optional)</Label>
          <Input
            id="business_name"
            placeholder="Enter business name if applicable"
            value={data.business_name}
            onChange={(e) => setData(prev => ({ ...prev, business_name: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="buyer_region">Region</Label>
          <Select
            value={data.region}
            onValueChange={(value) => setData(prev => ({ ...prev, region: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select your region" />
            </SelectTrigger>
            <SelectContent>
              {NAMIBIA_REGIONS.map((region) => (
                <SelectItem key={region} value={region}>
                  {region}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}

function ExpertOnboarding({
  step,
  data,
  setData,
}: {
  step: number
  data: {
    specialization: string[]
    qualifications: string
    years_experience: string
    organization: string
    hourly_rate: string
    bio: string
  }
  setData: React.Dispatch<React.SetStateAction<typeof data>>
}) {
  const specializations = [
    'Crop Science',
    'Livestock Health',
    'Soil Science',
    'Pest Management',
    'Irrigation',
    'Farm Business',
    'Organic Farming',
    'Climate Adaptation',
  ]

  if (step === 1) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h1 className="text-xl font-bold">Expert Profile</h1>
          <p className="text-muted-foreground text-sm">
            Share your expertise with farmers
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Areas of Specialization</Label>
            <div className="grid grid-cols-2 gap-2">
              {specializations.map((spec) => (
                <Label
                  key={spec}
                  className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer text-sm ${
                    data.specialization.includes(spec)
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={data.specialization.includes(spec)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setData(prev => ({ ...prev, specialization: [...prev.specialization, spec] }))
                      } else {
                        setData(prev => ({ ...prev, specialization: prev.specialization.filter(s => s !== spec) }))
                      }
                    }}
                    className="sr-only"
                  />
                  <span>{spec}</span>
                </Label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qualifications">Qualifications</Label>
            <Textarea
              id="qualifications"
              placeholder="e.g., BSc Agriculture, MSc Crop Science"
              value={data.qualifications}
              onChange={(e) => setData(prev => ({ ...prev, qualifications: e.target.value }))}
              rows={2}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold">Professional Details</h1>
        <p className="text-muted-foreground text-sm">
          Complete your expert profile
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="expert_experience">Years Experience</Label>
            <Input
              id="expert_experience"
              type="number"
              placeholder="e.g., 10"
              value={data.years_experience}
              onChange={(e) => setData(prev => ({ ...prev, years_experience: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hourly_rate">Hourly Rate (NAD)</Label>
            <Input
              id="hourly_rate"
              type="number"
              placeholder="e.g., 250"
              value={data.hourly_rate}
              onChange={(e) => setData(prev => ({ ...prev, hourly_rate: e.target.value }))}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="organization">Organization (Optional)</Label>
          <Input
            id="organization"
            placeholder="e.g., Ministry of Agriculture"
            value={data.organization}
            onChange={(e) => setData(prev => ({ ...prev, organization: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="expert_bio">Bio</Label>
          <Textarea
            id="expert_bio"
            placeholder="Tell farmers about your experience and how you can help them..."
            value={data.bio}
            onChange={(e) => setData(prev => ({ ...prev, bio: e.target.value }))}
            rows={3}
          />
        </div>
      </div>
    </div>
  )
}

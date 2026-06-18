'use client'

import { useState, use } from 'react'
import Link from 'next/link'
import useSWR, { mutate } from 'swr'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { 
  ArrowLeft,
  Loader2,
  Scale,
  Calendar,
  CircleDot,
  Heart,
  Syringe,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle2
} from 'lucide-react'
import { format, differenceInYears, differenceInMonths } from 'date-fns'
import type { Animal, LivestockBreed, HealthRecord, LivestockType } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then(res => res.json())

const typeLabels: Record<LivestockType, { label: string; emoji: string }> = {
  cattle: { label: 'Cattle', emoji: '🐄' },
  goat: { label: 'Goat', emoji: '🐐' },
  sheep: { label: 'Sheep', emoji: '🐑' },
  pig: { label: 'Pig', emoji: '🐷' },
  poultry: { label: 'Poultry', emoji: '🐔' },
  donkey: { label: 'Donkey', emoji: '🐎' },
  horse: { label: 'Horse', emoji: '🐎' },
}

export default function AnimalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data, isLoading, error } = useSWR(`/api/livestock/animals/${id}`, fetcher)
  const [showHealthDialog, setShowHealthDialog] = useState(false)
  const [isAddingHealth, setIsAddingHealth] = useState(false)
  const [healthForm, setHealthForm] = useState({
    record_type: 'vaccination' as 'vaccination' | 'treatment' | 'checkup' | 'injury' | 'illness',
    date: new Date().toISOString().split('T')[0],
    description: '',
    medication: '',
    dosage: '',
    administered_by: '',
    next_due_date: '',
    cost: '',
    notes: '',
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !data?.animal) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="font-semibold mb-2">Animal not found</h2>
        <Button asChild>
          <Link href="/livestock">Go back to livestock</Link>
        </Button>
      </div>
    )
  }

  const animal: Animal & { breed_name: string } = data.animal
  const breed: LivestockBreed = data.breed
  const healthRecords: HealthRecord[] = data.healthRecords || []
  const upcomingHealth: HealthRecord[] = data.upcomingHealth || []

  const getAge = () => {
    if (!animal.birth_date) return 'Unknown'
    const years = differenceInYears(new Date(), new Date(animal.birth_date))
    const months = differenceInMonths(new Date(), new Date(animal.birth_date)) % 12
    if (years > 0) return `${years}y ${months}m`
    return `${months} months`
  }

  const handleAddHealth = async () => {
    if (!healthForm.description) {
      toast.error('Please enter a description')
      return
    }

    setIsAddingHealth(true)

    try {
      const res = await fetch(`/api/livestock/animals/${id}/health`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...healthForm,
          cost: healthForm.cost ? parseFloat(healthForm.cost) : null,
        }),
      })

      if (!res.ok) {
        toast.error('Failed to add health record')
        return
      }

      toast.success('Health record added!')
      setShowHealthDialog(false)
      setHealthForm({
        record_type: 'vaccination',
        date: new Date().toISOString().split('T')[0],
        description: '',
        medication: '',
        dosage: '',
        administered_by: '',
        next_due_date: '',
        cost: '',
        notes: '',
      })
      mutate(`/api/livestock/animals/${id}`)
    } catch {
      toast.error('Something went wrong')
    } finally {
      setIsAddingHealth(false)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 pb-6 rounded-b-3xl">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="icon" className="text-primary-foreground" asChild>
            <Link href="/livestock">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">
                {animal.name || `#${animal.tag_number}`}
              </h1>
              <Badge variant="secondary" className={
                animal.gender === 'male' 
                  ? 'bg-blue-100 text-blue-800' 
                  : 'bg-pink-100 text-pink-800'
              }>
                {animal.gender === 'male' ? 'Male' : 'Female'}
              </Badge>
            </div>
            <p className="text-sm text-primary-foreground/80">{animal.breed_name}</p>
          </div>
          <span className="text-4xl">{typeLabels[animal.type].emoji}</span>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="p-3 text-center">
              <CircleDot className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="font-bold text-sm">{animal.tag_number}</p>
              <p className="text-xs text-muted-foreground">Tag</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <Calendar className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="font-bold text-sm">{getAge()}</p>
              <p className="text-xs text-muted-foreground">Age</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <Scale className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="font-bold text-sm">{animal.weight_kg || '--'} kg</p>
              <p className="text-xs text-muted-foreground">Weight</p>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Health Tasks */}
        {upcomingHealth.length > 0 && (
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2 text-amber-800">
                <AlertTriangle className="h-4 w-4" />
                Upcoming Health Tasks
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {upcomingHealth.map((record) => (
                <div key={record.id} className="flex items-center gap-3 text-sm">
                  <Clock className="h-4 w-4 text-amber-600" />
                  <span className="flex-1">{record.description}</span>
                  <span className="text-amber-700 font-medium">
                    {format(new Date(record.next_due_date!), 'MMM d')}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="info">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="info">Information</TabsTrigger>
            <TabsTrigger value="health">Health Records</TabsTrigger>
          </TabsList>

          <TabsContent value="info" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Animal Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Type</p>
                    <p className="font-medium">{typeLabels[animal.type].label}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Breed</p>
                    <p className="font-medium">{animal.breed_name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Gender</p>
                    <p className="font-medium capitalize">{animal.gender}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <p className="font-medium capitalize">{animal.status}</p>
                  </div>
                  {animal.birth_date && (
                    <div>
                      <p className="text-muted-foreground">Birth Date</p>
                      <p className="font-medium">{format(new Date(animal.birth_date), 'MMM d, yyyy')}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground">Acquired</p>
                    <p className="font-medium">{format(new Date(animal.acquisition_date), 'MMM d, yyyy')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {breed && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Breed Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">{breed.description}</p>
                  {breed.characteristics && (
                    <div className="flex flex-wrap gap-2">
                      {(typeof breed.characteristics === 'string' 
                        ? JSON.parse(breed.characteristics) 
                        : breed.characteristics
                      ).map((char: string) => (
                        <Badge key={char} variant="secondary" className="text-xs">
                          {char}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {animal.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{animal.notes}</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="health" className="space-y-4 mt-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Health Records</h3>
              <Dialog open={showHealthDialog} onOpenChange={setShowHealthDialog}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Record
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add Health Record</DialogTitle>
                    <DialogDescription>
                      Record a vaccination, treatment, or health check
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Record Type</Label>
                      <Select
                        value={healthForm.record_type}
                        onValueChange={(value) => setHealthForm(prev => ({ 
                          ...prev, 
                          record_type: value as typeof healthForm.record_type
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vaccination">Vaccination</SelectItem>
                          <SelectItem value="treatment">Treatment</SelectItem>
                          <SelectItem value="checkup">Checkup</SelectItem>
                          <SelectItem value="injury">Injury</SelectItem>
                          <SelectItem value="illness">Illness</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="health_date">Date</Label>
                      <Input
                        id="health_date"
                        type="date"
                        value={healthForm.date}
                        onChange={(e) => setHealthForm(prev => ({ ...prev, date: e.target.value }))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Input
                        id="description"
                        placeholder="e.g., FMD Vaccination, Deworming"
                        value={healthForm.description}
                        onChange={(e) => setHealthForm(prev => ({ ...prev, description: e.target.value }))}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="medication">Medication</Label>
                        <Input
                          id="medication"
                          placeholder="Medicine name"
                          value={healthForm.medication}
                          onChange={(e) => setHealthForm(prev => ({ ...prev, medication: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dosage">Dosage</Label>
                        <Input
                          id="dosage"
                          placeholder="e.g., 5ml"
                          value={healthForm.dosage}
                          onChange={(e) => setHealthForm(prev => ({ ...prev, dosage: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="next_due">Next Due Date</Label>
                      <Input
                        id="next_due"
                        type="date"
                        value={healthForm.next_due_date}
                        onChange={(e) => setHealthForm(prev => ({ ...prev, next_due_date: e.target.value }))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cost">Cost (NAD)</Label>
                      <Input
                        id="cost"
                        type="number"
                        placeholder="0.00"
                        value={healthForm.cost}
                        onChange={(e) => setHealthForm(prev => ({ ...prev, cost: e.target.value }))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="health_notes">Notes</Label>
                      <Textarea
                        id="health_notes"
                        placeholder="Additional notes..."
                        value={healthForm.notes}
                        onChange={(e) => setHealthForm(prev => ({ ...prev, notes: e.target.value }))}
                        rows={2}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowHealthDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddHealth} disabled={isAddingHealth}>
                      {isAddingHealth ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Adding...
                        </>
                      ) : (
                        'Add Record'
                      )}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {healthRecords.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-8 text-center">
                  <Heart className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No health records yet</p>
                  <p className="text-sm text-muted-foreground">
                    Add vaccinations, treatments, and checkups
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {healthRecords.map((record) => (
                  <Card key={record.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${
                          record.record_type === 'vaccination' ? 'bg-blue-100' :
                          record.record_type === 'treatment' ? 'bg-green-100' :
                          record.record_type === 'illness' ? 'bg-red-100' :
                          'bg-gray-100'
                        }`}>
                          {record.record_type === 'vaccination' ? (
                            <Syringe className="h-4 w-4 text-blue-600" />
                          ) : (
                            <Heart className="h-4 w-4 text-green-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-sm">{record.description}</p>
                              <p className="text-xs text-muted-foreground capitalize">
                                {record.record_type}
                              </p>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(record.date), 'MMM d, yyyy')}
                            </span>
                          </div>
                          {record.medication && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {record.medication} {record.dosage && `- ${record.dosage}`}
                            </p>
                          )}
                          {record.next_due_date && (
                            <div className="flex items-center gap-1 mt-2 text-xs text-amber-600">
                              <Clock className="h-3 w-3" />
                              <span>Next due: {format(new Date(record.next_due_date), 'MMM d, yyyy')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

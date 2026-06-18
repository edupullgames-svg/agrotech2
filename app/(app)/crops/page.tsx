'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { 
  Plus, 
  Sprout, 
  Loader2,
  ChevronRight,
  Calendar,
  Droplets,
  Clock
} from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import type { CropPlanting, CropStage } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then(res => res.json())

const stageLabels: Record<CropStage, string> = {
  land_preparation: 'Land Prep',
  planting: 'Planting',
  germination: 'Germination',
  vegetative: 'Vegetative',
  flowering: 'Flowering',
  harvest: 'Harvest',
}

const stageProgress: Record<CropStage, number> = {
  land_preparation: 10,
  planting: 25,
  germination: 40,
  vegetative: 60,
  flowering: 80,
  harvest: 100,
}

export default function CropsPage() {
  const [activeTab, setActiveTab] = useState('active')
  const { data, isLoading } = useSWR('/api/plantings', fetcher)

  const plantings: (CropPlanting & { crop_name: string; crop_image: string })[] = data?.plantings || []
  
  const activePlantings = plantings.filter(p => p.status === 'active')
  const harvestedPlantings = plantings.filter(p => p.status === 'harvested')
  const failedPlantings = plantings.filter(p => p.status === 'failed' || p.status === 'cancelled')

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 pb-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-xl font-bold">My Crops</h1>
          <Button size="sm" variant="secondary" asChild>
            <Link href="/crops/new">
              <Plus className="h-4 w-4 mr-1" />
              New Crop
            </Link>
          </Button>
        </div>
        <p className="text-sm text-primary-foreground/80">
          Track and manage your crop plantings
        </p>
      </header>

      <main className="px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="active">
              Active ({activePlantings.length})
            </TabsTrigger>
            <TabsTrigger value="harvested">
              Harvested ({harvestedPlantings.length})
            </TabsTrigger>
            <TabsTrigger value="failed">
              Failed ({failedPlantings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : activePlantings.length === 0 ? (
              <EmptyState />
            ) : (
              activePlantings.map((planting) => (
                <PlantingCard key={planting.id} planting={planting} />
              ))
            )}
          </TabsContent>

          <TabsContent value="harvested" className="space-y-4">
            {harvestedPlantings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>No harvested crops yet</p>
              </div>
            ) : (
              harvestedPlantings.map((planting) => (
                <PlantingCard key={planting.id} planting={planting} />
              ))
            )}
          </TabsContent>

          <TabsContent value="failed" className="space-y-4">
            {failedPlantings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>No failed crops</p>
              </div>
            ) : (
              failedPlantings.map((planting) => (
                <PlantingCard key={planting.id} planting={planting} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

function PlantingCard({ planting }: { planting: CropPlanting & { crop_name: string; crop_image: string } }) {
  const daysToHarvest = differenceInDays(new Date(planting.expected_harvest_date), new Date())
  const progress = stageProgress[planting.current_stage]

  return (
    <Link href={`/crops/${planting.id}`}>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Sprout className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{planting.crop_name}</h3>
                  <p className="text-sm text-muted-foreground">{planting.field_name}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-sm mb-1">
                  <Badge variant="outline" className="text-xs">
                    {stageLabels[planting.current_stage]}
                  </Badge>
                  <span className="text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>Planted {format(new Date(planting.planting_date), 'MMM d')}</span>
                </div>
                {planting.status === 'active' && daysToHarvest > 0 && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{daysToHarvest} days to harvest</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function EmptyState() {
  return (
    <Card className="border-dashed">
      <CardContent className="py-12 text-center">
        <Sprout className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-semibold mb-2">No active crops</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Start your first planting to track your crop progress
        </p>
        <Button asChild>
          <Link href="/crops/new">
            <Plus className="h-4 w-4 mr-2" />
            Start New Planting
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

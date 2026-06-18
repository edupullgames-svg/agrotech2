'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Plus, 
  Loader2,
  ChevronRight,
  CircleDot
} from 'lucide-react'
import { format } from 'date-fns'
import type { Animal, LivestockType } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then(res => res.json())

const typeLabels: Record<LivestockType, { label: string; emoji: string }> = {
  cattle: { label: 'Cattle', emoji: '🐄' },
  goat: { label: 'Goats', emoji: '🐐' },
  sheep: { label: 'Sheep', emoji: '🐑' },
  pig: { label: 'Pigs', emoji: '🐷' },
  poultry: { label: 'Poultry', emoji: '🐔' },
  donkey: { label: 'Donkey', emoji: '🫏' },
  horse: { label: 'Horse', emoji: '🐎' },
}

export default function LivestockPage() {
  const [activeType, setActiveType] = useState<LivestockType | 'all'>('all')
  const { data, isLoading } = useSWR('/api/livestock/animals', fetcher)

  const animals: (Animal & { breed_name: string })[] = data?.animals || []
  const counts: Record<LivestockType, number> = data?.counts || {}
  
  const filteredAnimals = activeType === 'all' 
    ? animals 
    : animals.filter(a => a.type === activeType)

  const totalCount = Object.values(counts).reduce((sum, c) => sum + c, 0)

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 pb-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-xl font-bold">My Livestock</h1>
          <Button size="sm" variant="secondary" asChild>
            <Link href="/livestock/new">
              <Plus className="h-4 w-4 mr-1" />
              Add Animal
            </Link>
          </Button>
        </div>
        <p className="text-sm text-primary-foreground/80">
          {totalCount} animals registered
        </p>

        {/* Type summary cards */}
        <div className="flex gap-2 mt-4 overflow-x-auto pb-2 -mx-4 px-4">
          {(Object.keys(typeLabels) as LivestockType[]).map((type) => (
            <Card 
              key={type}
              className={`flex-shrink-0 cursor-pointer transition-all ${
                activeType === type ? 'ring-2 ring-white' : 'bg-white/10 border-0'
              }`}
              onClick={() => setActiveType(activeType === type ? 'all' : type)}
            >
              <CardContent className="p-3 text-center min-w-[80px]">
                <span className="text-2xl">{typeLabels[type].emoji}</span>
                <p className={`text-sm font-bold ${activeType === type ? 'text-foreground' : 'text-primary-foreground'}`}>
                  {counts[type] || 0}
                </p>
                <p className={`text-xs ${activeType === type ? 'text-muted-foreground' : 'text-primary-foreground/70'}`}>
                  {typeLabels[type].label}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </header>

      <main className="px-4 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredAnimals.length === 0 ? (
          <EmptyState type={activeType} />
        ) : (
          <div className="space-y-3">
            {filteredAnimals.map((animal) => (
              <AnimalCard key={animal.id} animal={animal} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function AnimalCard({ animal }: { animal: Animal & { breed_name: string } }) {
  return (
    <Link href={`/livestock/${animal.id}`}>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0 text-2xl">
              {typeLabels[animal.type].emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">
                      {animal.name || `#${animal.tag_number}`}
                    </h3>
                    <Badge variant={animal.gender === 'male' ? 'default' : 'secondary'} className="text-xs">
                      {animal.gender === 'male' ? 'M' : 'F'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{animal.breed_name}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              </div>

              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <CircleDot className="h-3 w-3" />
                  <span>Tag: {animal.tag_number}</span>
                </div>
                {animal.weight_kg && (
                  <span>{animal.weight_kg} kg</span>
                )}
                {animal.birth_date && (
                  <span>Born {format(new Date(animal.birth_date), 'MMM yyyy')}</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function EmptyState({ type }: { type: LivestockType | 'all' }) {
  return (
    <Card className="border-dashed">
      <CardContent className="py-12 text-center">
        <span className="text-5xl mb-4 block">
          {type === 'all' ? '🐾' : typeLabels[type as LivestockType].emoji}
        </span>
        <h3 className="font-semibold mb-2">
          {type === 'all' ? 'No animals yet' : `No ${typeLabels[type as LivestockType].label.toLowerCase()} yet`}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Start tracking your livestock by adding your first animal
        </p>
        <Button asChild>
          <Link href="/livestock/new">
            <Plus className="h-4 w-4 mr-2" />
            Add Animal
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

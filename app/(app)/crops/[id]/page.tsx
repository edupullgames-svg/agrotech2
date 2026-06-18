'use client'

import { useState, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import useSWR, { mutate } from 'swr'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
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
  Sprout, 
  Loader2,
  Calendar,
  Droplets,
  Clock,
  CheckCircle2,
  ChevronRight,
  AlertTriangle,
  MapPin,
  Ruler,
  Lightbulb
} from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import type { CropPlanting, CropStageLog, Crop, CropStage } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then(res => res.json())

const stages: { key: CropStage; label: string; description: string }[] = [
  { key: 'land_preparation', label: 'Land Preparation', description: 'Clear, plow, and prepare the soil' },
  { key: 'planting', label: 'Planting', description: 'Sow seeds or transplant seedlings' },
  { key: 'germination', label: 'Germination', description: 'Seeds sprout and emerge from soil' },
  { key: 'vegetative', label: 'Vegetative Growth', description: 'Plants develop leaves and stems' },
  { key: 'flowering', label: 'Flowering/Fruiting', description: 'Plants flower and develop fruit' },
  { key: 'harvest', label: 'Harvest', description: 'Crops are ready to harvest' },
]

const stageProgress: Record<CropStage, number> = {
  land_preparation: 10,
  planting: 25,
  germination: 40,
  vegetative: 60,
  flowering: 80,
  harvest: 100,
}

export default function CropDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data, isLoading, error } = useSWR(`/api/plantings/${id}`, fetcher)
  const [isAdvancing, setIsAdvancing] = useState(false)
  const [stageNotes, setStageNotes] = useState('')
  const [showAdvanceDialog, setShowAdvanceDialog] = useState(false)

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !data?.planting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="font-semibold mb-2">Planting not found</h2>
        <Button asChild>
          <Link href="/crops">Go back to crops</Link>
        </Button>
      </div>
    )
  }

  const planting: CropPlanting & { crop_name: string; water_needs: string; crop_description: string } = data.planting
  const stageLogs: CropStageLog[] = data.stageLogs || []
  const crop: Crop = data.crop

  const currentStageIndex = stages.findIndex(s => s.key === planting.current_stage)
  const nextStage = stages[currentStageIndex + 1]
  const progress = stageProgress[planting.current_stage]
  const daysToHarvest = differenceInDays(new Date(planting.expected_harvest_date), new Date())

  const handleAdvanceStage = async () => {
    if (!nextStage) return
    setIsAdvancing(true)

    try {
      const res = await fetch(`/api/plantings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'advance_stage',
          stage: nextStage.key,
          notes: stageNotes,
        }),
      })

      if (!res.ok) {
        toast.error('Failed to advance stage')
        return
      }

      toast.success(`Advanced to ${nextStage.label}!`)
      setStageNotes('')
      setShowAdvanceDialog(false)
      mutate(`/api/plantings/${id}`)
    } catch {
      toast.error('Something went wrong')
    } finally {
      setIsAdvancing(false)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 pb-6 rounded-b-3xl">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="icon" className="text-primary-foreground" asChild>
            <Link href="/crops">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{planting.crop_name}</h1>
            <p className="text-sm text-primary-foreground/80">{planting.field_name}</p>
          </div>
          <Badge variant="secondary" className={
            planting.status === 'active' ? 'bg-green-100 text-green-800' :
            planting.status === 'harvested' ? 'bg-blue-100 text-blue-800' :
            'bg-red-100 text-red-800'
          }>
            {planting.status}
          </Badge>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-primary-foreground/80">
              {stages[currentStageIndex]?.label}
            </span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-2 bg-white/20" />
          {planting.status === 'active' && daysToHarvest > 0 && (
            <p className="text-xs text-primary-foreground/80 text-right">
              ~{daysToHarvest} days to harvest
            </p>
          )}
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="p-3 text-center">
              <Ruler className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="text-lg font-bold">{planting.area_hectares}</p>
              <p className="text-xs text-muted-foreground">Hectares</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <Calendar className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="text-lg font-bold">{format(new Date(planting.planting_date), 'MMM d')}</p>
              <p className="text-xs text-muted-foreground">Planted</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <Droplets className={`h-5 w-5 mx-auto mb-1 ${
                planting.water_needs === 'high' ? 'text-blue-700' :
                planting.water_needs === 'medium' ? 'text-blue-500' : 'text-amber-600'
              }`} />
              <p className="text-lg font-bold capitalize">{planting.water_needs}</p>
              <p className="text-xs text-muted-foreground">Water</p>
            </CardContent>
          </Card>
        </div>

        {/* Stage Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Growth Stages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stages.map((stage, index) => {
                const isCompleted = index < currentStageIndex
                const isCurrent = index === currentStageIndex
                const isPending = index > currentStageIndex
                const stageLog = stageLogs.find(log => log.stage === stage.key)

                return (
                  <div key={stage.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        isCompleted ? 'bg-primary text-primary-foreground' :
                        isCurrent ? 'bg-primary/20 text-primary border-2 border-primary' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {isCompleted ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <span className="text-sm font-medium">{index + 1}</span>
                        )}
                      </div>
                      {index < stages.length - 1 && (
                        <div className={`w-0.5 h-12 ${
                          isCompleted ? 'bg-primary' : 'bg-border'
                        }`} />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between">
                        <h4 className={`font-medium ${isPending ? 'text-muted-foreground' : ''}`}>
                          {stage.label}
                        </h4>
                        {stageLog?.started_at && (
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(stageLog.started_at), 'MMM d')}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{stage.description}</p>
                      {stageLog?.notes && (
                        <p className="text-sm mt-1 bg-muted p-2 rounded">
                          {stageLog.notes}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Growing Tips */}
        {crop && (
          <Card className="bg-accent/20 border-accent">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-accent-foreground mt-0.5" />
                <div>
                  <p className="font-medium text-accent-foreground">Growing Tips</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {crop.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Notes */}
        {planting.notes && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{planting.notes}</p>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Action Button */}
      {planting.status === 'active' && nextStage && (
        <div className="fixed bottom-20 left-0 right-0 p-4 bg-background border-t">
          <Dialog open={showAdvanceDialog} onOpenChange={setShowAdvanceDialog}>
            <DialogTrigger asChild>
              <Button className="w-full h-12">
                Advance to {nextStage.label}
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Advance to {nextStage.label}</DialogTitle>
                <DialogDescription>
                  Mark the current stage as complete and move to the next stage.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Stage Notes (Optional)
                  </label>
                  <Textarea
                    placeholder="Add any notes about this stage..."
                    value={stageNotes}
                    onChange={(e) => setStageNotes(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAdvanceDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAdvanceStage} disabled={isAdvancing}>
                  {isAdvancing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Advancing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Confirm
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  )
}

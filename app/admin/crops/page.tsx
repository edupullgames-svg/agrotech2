'use client'

import { useEffect, useState, useCallback } from 'react'
import { toast } from 'sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Edit, 
  Trash2,
  Download,
  Filter,
  Loader2,
  Droplets,
  Calendar,
  Sprout
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Crop } from '@/lib/types'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({
  name: '',
  name_local: '',
  plant_type: 'vegetables' as Crop['plant_type'],
  category: 'vegetable' as Crop['category'],
  growing_season_start: 1,
  growing_season_end: 12,
  days_to_harvest: 90,
  water_needs: 'medium' as Crop['water_needs'],
  soil_type: [] as string[],
  suitable_regions: [] as string[],
  description: '',
})

  const fetchCrops = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory)
      if (searchQuery) params.set('search', searchQuery)
      
      const res = await fetch(`/api/admin/crops?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setCrops(data.crops || [])
      }
    } catch (error) {
      console.error('Failed to fetch crops:', error)
      toast.error('Failed to load crops')
      
    } finally {
      setIsLoading(false)
    }
  }, [selectedCategory, searchQuery])

  useEffect(() => {
    fetchCrops()
  }, [fetchCrops])

  const handleCreate = async () => {
    if (!formData.name || !formData.category) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSaving(true)
    try {
      const res = await fetch('/api/admin/crops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        toast.success('Crop created successfully')
        setIsCreateOpen(false)
        resetForm()
        fetchCrops()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to create crop')
      }
    } catch {
      toast.error('Failed to create crop')
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdate = async () => {
    if (!selectedCrop) return

    setIsSaving(true)
    try {
      const res = await fetch(`/api/admin/crops/${selectedCrop.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        toast.success('Crop updated successfully')
        setIsEditOpen(false)
        setSelectedCrop(null)
        resetForm()
        fetchCrops()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to update crop')
      }
    } catch {
      toast.error('Failed to update crop')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedCrop) return

    setIsSaving(true)
    try {
      const res = await fetch(`/api/admin/crops/${selectedCrop.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        toast.success('Crop deleted successfully')
        setIsDeleteOpen(false)
        setSelectedCrop(null)
        fetchCrops()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to delete crop')
      }
    } catch {
      toast.error('Failed to delete crop')
    } finally {
      setIsSaving(false)
    }
  }

  const resetForm = () => {
  setFormData({
    name: '',
    name_local: '',
    plant_type: 'vegetables',
    category: 'vegetable',
    growing_season_start: 1,
    growing_season_end: 12,
    days_to_harvest: 90,
    water_needs: 'medium',
    soil_type: [],
    suitable_regions: [],
    description: '',
  })
}

  const openEditDialog = (crop: Crop) => {
  setSelectedCrop(crop)
  setFormData({
    name: crop.name,
    name_local: crop.name_local || '',
    plant_type: crop.plant_type,
    category: crop.category,
    growing_season_start: crop.growing_season_start,
    growing_season_end: crop.growing_season_end,
    days_to_harvest: crop.days_to_harvest,
    water_needs: crop.water_needs,
    soil_type: crop.soil_type || [],
    suitable_regions: crop.suitable_regions || [],
    description: crop.description || '',
  })
  setIsEditOpen(true)
}

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'grain': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
      case 'vegetable': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      case 'fruit': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'
      case 'legume': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
      case 'root': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getWaterNeedsColor = (needs: string) => {
    switch (needs) {
      case 'low': return 'text-yellow-500'
      case 'medium': return 'text-blue-500'
      case 'high': return 'text-cyan-500'
      default: return 'text-gray-500'
    }
  }

  const filteredCrops = crops.filter(crop => {
    const matchesSearch = searchQuery === '' || 
      crop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      crop.name_local?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesCategory = selectedCategory === 'all' || crop.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  const categoryCounts = {
    all: crops.length,
    grain: crops.filter(c => c.category === 'grain').length,
    vegetable: crops.filter(c => c.category === 'vegetable').length,
    fruit: crops.filter(c => c.category === 'fruit').length,
    legume: crops.filter(c => c.category === 'legume').length,
    root: crops.filter(c => c.category === 'root').length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Crop Management</h1>
          <p className="text-muted-foreground">Manage crop catalog and farming guides</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Add Crop
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Crop</DialogTitle>
                <DialogDescription>
                  Add a new crop to the catalog
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Crop Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Tomatoes"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name_local">Local Name</Label>
                    <Input
                      id="name_local"
                      value={formData.name_local}
                      onChange={(e) => setFormData({ ...formData, name_local: e.target.value })}
                      placeholder="e.g., Omatoha"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select 
                      value={formData.category} 
                      onValueChange={(value: Crop['category']) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="grain">Grain</SelectItem>
                        <SelectItem value="vegetable">Vegetable</SelectItem>
                        <SelectItem value="fruit">Fruit</SelectItem>
                        <SelectItem value="legume">Legume</SelectItem>
                        <SelectItem value="root">Root Crop</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="water_needs">Water Needs</Label>
                    <Select 
                      value={formData.water_needs} 
                      onValueChange={(value: Crop['water_needs']) => setFormData({ ...formData, water_needs: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="season_start">Season Start</Label>
                    <Select 
                      value={String(formData.growing_season_start)} 
                      onValueChange={(value) => setFormData({ ...formData, growing_season_start: parseInt(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {MONTHS.map((month, i) => (
                          <SelectItem key={i} value={String(i + 1)}>{month}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="season_end">Season End</Label>
                    <Select 
                      value={String(formData.growing_season_end)} 
                      onValueChange={(value) => setFormData({ ...formData, growing_season_end: parseInt(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {MONTHS.map((month, i) => (
                          <SelectItem key={i} value={String(i + 1)}>{month}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="days">Days to Harvest</Label>
                    <Input
                      id="days"
                      type="number"
                      value={formData.days_to_harvest}
                      onChange={(e) => setFormData({ ...formData, days_to_harvest: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of the crop..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={isSaving}>
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Add Crop
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters & Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search crops by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories ({categoryCounts.all})</SelectItem>
                <SelectItem value="grain">Grains ({categoryCounts.grain})</SelectItem>
                <SelectItem value="vegetable">Vegetables ({categoryCounts.vegetable})</SelectItem>
                <SelectItem value="fruit">Fruits ({categoryCounts.fruit})</SelectItem>
                <SelectItem value="legume">Legumes ({categoryCounts.legume})</SelectItem>
                <SelectItem value="root">Root Crops ({categoryCounts.root})</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Crops Table */}
      <Card>
        <CardHeader className="pb-0">
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="flex-wrap h-auto">
              <TabsTrigger value="all">All ({categoryCounts.all})</TabsTrigger>
              <TabsTrigger value="grain">Grains ({categoryCounts.grain})</TabsTrigger>
              <TabsTrigger value="vegetable">Vegetables ({categoryCounts.vegetable})</TabsTrigger>
              <TabsTrigger value="fruit">Fruits ({categoryCounts.fruit})</TabsTrigger>
              <TabsTrigger value="legume">Legumes ({categoryCounts.legume})</TabsTrigger>
              <TabsTrigger value="root">Root ({categoryCounts.root})</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredCrops.length === 0 ? (
            <div className="text-center py-12">
              <Sprout className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No crops found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Crop</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Growing Season</TableHead>
                    <TableHead>Harvest</TableHead>
                    <TableHead>Water</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCrops.map((crop) => (
                    <TableRow key={crop.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Sprout className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{crop.name}</p>
                            {crop.name_local && (
                              <p className="text-xs text-muted-foreground">{crop.name_local}</p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("capitalize", getCategoryColor(crop.category))}>
                          {crop.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{MONTHS[crop.growing_season_start - 1]} - {MONTHS[crop.growing_season_end - 1]}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{crop.days_to_harvest} days</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Droplets className={cn("h-4 w-4", getWaterNeedsColor(crop.water_needs))} />
                          <span className="text-sm capitalize">{crop.water_needs}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => openEditDialog(crop)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Crop
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => {
                                setSelectedCrop(crop)
                                setIsDeleteOpen(true)
                              }}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Crop
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Crop</DialogTitle>
            <DialogDescription>
              Update crop information
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Crop Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-name_local">Local Name</Label>
                <Input
                  id="edit-name_local"
                  value={formData.name_local}
                  onChange={(e) => setFormData({ ...formData, name_local: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value: Crop['category']) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="grain">Grain</SelectItem>
                    <SelectItem value="vegetable">Vegetable</SelectItem>
                    <SelectItem value="fruit">Fruit</SelectItem>
                    <SelectItem value="legume">Legume</SelectItem>
                    <SelectItem value="root">Root Crop</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Water Needs</Label>
                <Select 
                  value={formData.water_needs} 
                  onValueChange={(value: Crop['water_needs']) => setFormData({ ...formData, water_needs: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete &quot;{selectedCrop?.name}&quot;. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

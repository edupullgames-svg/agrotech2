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
  PawPrint,
  MapPin
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { LivestockBreed, LivestockType } from '@/lib/types'

export default function AdminLivestockPage() {
  const [breeds, setBreeds] = useState<LivestockBreed[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedBreed, setSelectedBreed] = useState<LivestockBreed | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    type: 'cattle' as LivestockType,
    name: '',
    origin: '',
    description: '',
    characteristics: [] as string[],
    suitable_regions: [] as string[],
  })

  const fetchBreeds = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedType && selectedType !== 'all') params.set('type', selectedType)
      if (searchQuery) params.set('search', searchQuery)
      
      const res = await fetch(`/api/admin/livestock?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setBreeds(data.breeds || [])
      }
    } catch (error) {
      console.error('Failed to fetch breeds:', error)
      toast.error('Failed to load breeds')
      // Mock data for demo
      setBreeds([
        { id: 1, type: 'cattle', name: 'Brahman', origin: 'India/USA', description: 'Heat tolerant beef breed', characteristics: ['heat tolerant', 'tick resistant'], suitable_regions: ['Otjozondjupa'] },
        { id: 2, type: 'goat', name: 'Boer Goat', origin: 'South Africa', description: 'Premier meat goat breed', characteristics: ['fast growth', 'good carcass'], suitable_regions: ['Erongo'] },
        { id: 3, type: 'sheep', name: 'Dorper', origin: 'South Africa', description: 'Meat sheep breed', characteristics: ['fast growth', 'no shearing needed'], suitable_regions: ['Hardap'] },
        { id: 4, type: 'poultry', name: 'Rhode Island Red', origin: 'USA', description: 'Dual purpose chicken', characteristics: ['good layers', 'hardy'], suitable_regions: ['Khomas'] },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [selectedType, searchQuery])

  useEffect(() => {
    fetchBreeds()
  }, [fetchBreeds])

  const handleCreate = async () => {
    if (!formData.name || !formData.type) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSaving(true)
    try {
      const res = await fetch('/api/admin/livestock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        toast.success('Breed created successfully')
        setIsCreateOpen(false)
        resetForm()
        fetchBreeds()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to create breed')
      }
    } catch {
      toast.error('Failed to create breed')
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdate = async () => {
    if (!selectedBreed) return

    setIsSaving(true)
    try {
      const res = await fetch(`/api/admin/livestock/${selectedBreed.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        toast.success('Breed updated successfully')
        setIsEditOpen(false)
        setSelectedBreed(null)
        resetForm()
        fetchBreeds()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to update breed')
      }
    } catch {
      toast.error('Failed to update breed')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedBreed) return

    setIsSaving(true)
    try {
      const res = await fetch(`/api/admin/livestock/${selectedBreed.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        toast.success('Breed deleted successfully')
        setIsDeleteOpen(false)
        setSelectedBreed(null)
        fetchBreeds()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to delete breed')
      }
    } catch {
      toast.error('Failed to delete breed')
    } finally {
      setIsSaving(false)
    }
  }

  const resetForm = () => {
    setFormData({
      type: 'cattle',
      name: '',
      origin: '',
      description: '',
      characteristics: [],
      suitable_regions: [],
    })
  }

  const openEditDialog = (breed: LivestockBreed) => {
    setSelectedBreed(breed)
    setFormData({
      type: breed.type,
      name: breed.name,
      origin: breed.origin || '',
      description: breed.description || '',
      characteristics: breed.characteristics || [],
      suitable_regions: breed.suitable_regions || [],
    })
    setIsEditOpen(true)
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'cattle': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
      case 'goat': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      case 'sheep': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
      case 'pig': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400'
      case 'poultry': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    // All use PawPrint for simplicity, could be customized
    return PawPrint
  }

  const filteredBreeds = breeds.filter(breed => {
    const matchesSearch = searchQuery === '' || 
      breed.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      breed.origin?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesType = selectedType === 'all' || breed.type === selectedType
    
    return matchesSearch && matchesType
  })

  const typeCounts = {
    all: breeds.length,
    cattle: breeds.filter(b => b.type === 'cattle').length,
    goat: breeds.filter(b => b.type === 'goat').length,
    sheep: breeds.filter(b => b.type === 'sheep').length,
    pig: breeds.filter(b => b.type === 'pig').length,
    poultry: breeds.filter(b => b.type === 'poultry').length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Livestock Management</h1>
          <p className="text-muted-foreground">Manage livestock breeds and guides</p>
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
                Add Breed
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Breed</DialogTitle>
                <DialogDescription>
                  Add a new livestock breed to the catalog
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="type">Animal Type *</Label>
                    <Select 
                      value={formData.type} 
                      onValueChange={(value: LivestockType) => setFormData({ ...formData, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cattle">Cattle</SelectItem>
                        <SelectItem value="goat">Goat</SelectItem>
                        <SelectItem value="sheep">Sheep</SelectItem>
                        <SelectItem value="pig">Pig</SelectItem>
                        <SelectItem value="poultry">Poultry</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Breed Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Brahman"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="origin">Origin</Label>
                  <Input
                    id="origin"
                    value={formData.origin}
                    onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                    placeholder="e.g., South Africa"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of the breed..."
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
                  Add Breed
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { type: 'cattle', label: 'Cattle', color: 'bg-amber-500' },
          { type: 'goat', label: 'Goats', color: 'bg-green-500' },
          { type: 'sheep', label: 'Sheep', color: 'bg-blue-500' },
          { type: 'pig', label: 'Pigs', color: 'bg-pink-500' },
          { type: 'poultry', label: 'Poultry', color: 'bg-orange-500' },
        ].map((item) => (
          <Card 
            key={item.type} 
            className={cn(
              "cursor-pointer transition-all hover:shadow-lg",
              selectedType === item.type && "ring-2 ring-primary"
            )}
            onClick={() => setSelectedType(selectedType === item.type ? 'all' : item.type)}
          >
            <CardContent className="p-4">
              <div className={`w-10 h-10 rounded-lg ${item.color} flex items-center justify-center mb-3`}>
                <PawPrint className="h-5 w-5 text-white" />
              </div>
              <p className="text-2xl font-bold">{typeCounts[item.type as keyof typeof typeCounts]}</p>
              <p className="text-sm text-muted-foreground">{item.label} Breeds</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters & Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search breeds by name or origin..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types ({typeCounts.all})</SelectItem>
                <SelectItem value="cattle">Cattle ({typeCounts.cattle})</SelectItem>
                <SelectItem value="goat">Goats ({typeCounts.goat})</SelectItem>
                <SelectItem value="sheep">Sheep ({typeCounts.sheep})</SelectItem>
                <SelectItem value="pig">Pigs ({typeCounts.pig})</SelectItem>
                <SelectItem value="poultry">Poultry ({typeCounts.poultry})</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Breeds Table */}
      <Card>
        <CardHeader className="pb-0">
          <Tabs value={selectedType} onValueChange={setSelectedType}>
            <TabsList className="flex-wrap h-auto">
              <TabsTrigger value="all">All ({typeCounts.all})</TabsTrigger>
              <TabsTrigger value="cattle">Cattle ({typeCounts.cattle})</TabsTrigger>
              <TabsTrigger value="goat">Goats ({typeCounts.goat})</TabsTrigger>
              <TabsTrigger value="sheep">Sheep ({typeCounts.sheep})</TabsTrigger>
              <TabsTrigger value="pig">Pigs ({typeCounts.pig})</TabsTrigger>
              <TabsTrigger value="poultry">Poultry ({typeCounts.poultry})</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredBreeds.length === 0 ? (
            <div className="text-center py-12">
              <PawPrint className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No breeds found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Breed</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Origin</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBreeds.map((breed) => {
                    const Icon = getTypeIcon(breed.type)
                    return (
                      <TableRow key={breed.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Icon className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{breed.name}</p>
                              {breed.characteristics && breed.characteristics.length > 0 && (
                                <div className="flex gap-1 mt-1">
                                  {breed.characteristics.slice(0, 2).map((char, i) => (
                                    <Badge key={i} variant="outline" className="text-xs">
                                      {char}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={cn("capitalize", getTypeColor(breed.type))}>
                            {breed.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{breed.origin || 'Unknown'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-muted-foreground line-clamp-2 max-w-xs">
                            {breed.description || '-'}
                          </p>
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
                              <DropdownMenuItem onClick={() => openEditDialog(breed)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Breed
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-destructive"
                                onClick={() => {
                                  setSelectedBreed(breed)
                                  setIsDeleteOpen(true)
                                }}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Breed
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    )
                  })}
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
            <DialogTitle>Edit Breed</DialogTitle>
            <DialogDescription>
              Update breed information
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Animal Type</Label>
                <Select 
                  value={formData.type} 
                  onValueChange={(value: LivestockType) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cattle">Cattle</SelectItem>
                    <SelectItem value="goat">Goat</SelectItem>
                    <SelectItem value="sheep">Sheep</SelectItem>
                    <SelectItem value="pig">Pig</SelectItem>
                    <SelectItem value="poultry">Poultry</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Breed Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Origin</Label>
              <Input
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
              />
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
              This will permanently delete &quot;{selectedBreed?.name}&quot;. 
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

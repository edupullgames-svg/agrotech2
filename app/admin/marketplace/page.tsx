'use client'

import { useEffect, useState, useCallback } from 'react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
  MoreHorizontal, 
  Eye,
  Trash2,
  Filter,
  Loader2,
  Package,
  MapPin,
  Calendar,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign
} from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

interface MarketListing {
  id: number
  farmer_id: number
  listing_type: 'crop' | 'livestock' | 'produce'
  title: string
  description: string
  quantity: number
  unit: string
  price_per_unit: number
  currency: string
  available_date: string
  location_region: string
  status: 'draft' | 'active' | 'sold' | 'expired' | 'cancelled'
  views_count: number
  created_at: string
  farmer_name?: string
  farmer_email?: string
}

export default function AdminMarketplacePage() {
  const [listings, setListings] = useState<MarketListing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedListing, setSelectedListing] = useState<MarketListing | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const fetchListings = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedStatus && selectedStatus !== 'all') params.set('status', selectedStatus)
      if (selectedType && selectedType !== 'all') params.set('type', selectedType)
      if (searchQuery) params.set('search', searchQuery)
      
      const res = await fetch(`/api/admin/marketplace?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setListings(data.listings || [])
      }
    } catch (error) {
      console.error('Failed to fetch listings:', error)
      toast.error('Failed to load listings')
      // Mock data for demo
      setListings([
        { id: 1, farmer_id: 1, listing_type: 'crop', title: 'Fresh Tomatoes', description: 'Organic tomatoes', quantity: 500, unit: 'kg', price_per_unit: 25, currency: 'NAD', available_date: new Date().toISOString(), location_region: 'Khomas', status: 'active', views_count: 45, created_at: new Date().toISOString(), farmer_name: 'John Farmer', farmer_email: 'john@farm.com' },
        { id: 2, farmer_id: 2, listing_type: 'livestock', title: 'Brahman Cattle', description: 'Healthy cattle', quantity: 10, unit: 'head', price_per_unit: 15000, currency: 'NAD', available_date: new Date().toISOString(), location_region: 'Otjozondjupa', status: 'active', views_count: 128, created_at: new Date().toISOString(), farmer_name: 'Maria Farm', farmer_email: 'maria@farm.com' },
        { id: 3, farmer_id: 1, listing_type: 'produce', title: 'Organic Maize', description: 'Freshly harvested', quantity: 2000, unit: 'kg', price_per_unit: 8, currency: 'NAD', available_date: new Date().toISOString(), location_region: 'Omusati', status: 'sold', views_count: 89, created_at: new Date().toISOString(), farmer_name: 'John Farmer', farmer_email: 'john@farm.com' },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [selectedStatus, selectedType, searchQuery])

  useEffect(() => {
    fetchListings()
  }, [fetchListings])

  const handleUpdateStatus = async (listing: MarketListing, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/marketplace/${listing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (res.ok) {
        toast.success(`Listing ${newStatus === 'active' ? 'approved' : newStatus}`)
        fetchListings()
      }
    } catch {
      toast.error('Failed to update listing status')
    }
  }

  const handleDelete = async () => {
    if (!selectedListing) return

    setIsSaving(true)
    try {
      const res = await fetch(`/api/admin/marketplace/${selectedListing.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        toast.success('Listing deleted successfully')
        setIsDeleteOpen(false)
        setSelectedListing(null)
        fetchListings()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to delete listing')
      }
    } catch {
      toast.error('Failed to delete listing')
    } finally {
      setIsSaving(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle }
      case 'sold': return { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', icon: DollarSign }
      case 'draft': return { color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400', icon: Clock }
      case 'expired': return { color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400', icon: Clock }
      case 'cancelled': return { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', icon: XCircle }
      default: return { color: 'bg-gray-100 text-gray-800', icon: Clock }
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'crop': return 'bg-green-500'
      case 'livestock': return 'bg-amber-500'
      case 'produce': return 'bg-blue-500'
      default: return 'bg-gray-500'
    }
  }

  const filteredListings = listings.filter(listing => {
    const matchesSearch = searchQuery === '' || 
      listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.farmer_name?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = selectedStatus === 'all' || listing.status === selectedStatus
    const matchesType = selectedType === 'all' || listing.listing_type === selectedType
    
    return matchesSearch && matchesStatus && matchesType
  })

  const statusCounts = {
    all: listings.length,
    active: listings.filter(l => l.status === 'active').length,
    sold: listings.filter(l => l.status === 'sold').length,
    draft: listings.filter(l => l.status === 'draft').length,
    expired: listings.filter(l => l.status === 'expired').length,
  }

  const totalValue = listings.reduce((acc, l) => acc + (l.quantity * l.price_per_unit), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Marketplace Management</h1>
          <p className="text-muted-foreground">Manage all marketplace listings</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{statusCounts.active}</p>
                <p className="text-xs text-muted-foreground">Active Listings</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <DollarSign className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{statusCounts.sold}</p>
                <p className="text-xs text-muted-foreground">Sold</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <TrendingUp className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">N${(totalValue / 1000).toFixed(0)}k</p>
                <p className="text-xs text-muted-foreground">Total Value</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Eye className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{listings.reduce((acc, l) => acc + l.views_count, 0)}</p>
                <p className="text-xs text-muted-foreground">Total Views</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search listings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="crop">Crops</SelectItem>
                <SelectItem value="livestock">Livestock</SelectItem>
                <SelectItem value="produce">Produce</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full sm:w-40">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="sold">Sold</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Listings Table */}
      <Card>
        <CardHeader className="pb-0">
          <Tabs value={selectedStatus} onValueChange={setSelectedStatus}>
            <TabsList>
              <TabsTrigger value="all">All ({statusCounts.all})</TabsTrigger>
              <TabsTrigger value="active">Active ({statusCounts.active})</TabsTrigger>
              <TabsTrigger value="sold">Sold ({statusCounts.sold})</TabsTrigger>
              <TabsTrigger value="draft">Draft ({statusCounts.draft})</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No listings found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Listing</TableHead>
                    <TableHead>Farmer</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredListings.map((listing) => {
                    const statusInfo = getStatusBadge(listing.status)
                    return (
                      <TableRow key={listing.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", getTypeColor(listing.listing_type))}>
                              <Package className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <p className="font-medium">{listing.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {listing.quantity} {listing.unit} - {listing.listing_type}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">
                                {listing.farmer_name?.charAt(0) || 'F'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{listing.farmer_name || 'Unknown'}</p>
                              <p className="text-xs text-muted-foreground">{listing.farmer_email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-semibold">N${listing.price_per_unit.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">per {listing.unit}</p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {listing.location_region}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={cn("capitalize gap-1", statusInfo.color)}>
                            <statusInfo.icon className="h-3 w-3" />
                            {listing.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Eye className="h-3 w-3 text-muted-foreground" />
                            {listing.views_count}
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
                              <DropdownMenuItem>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              {listing.status === 'draft' && (
                                <DropdownMenuItem onClick={() => handleUpdateStatus(listing, 'active')}>
                                  <CheckCircle className="mr-2 h-4 w-4" />
                                  Approve
                                </DropdownMenuItem>
                              )}
                              {listing.status === 'active' && (
                                <DropdownMenuItem onClick={() => handleUpdateStatus(listing, 'expired')}>
                                  <XCircle className="mr-2 h-4 w-4" />
                                  Expire
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-destructive"
                                onClick={() => {
                                  setSelectedListing(listing)
                                  setIsDeleteOpen(true)
                                }}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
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

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete &quot;{selectedListing?.title}&quot;. 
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

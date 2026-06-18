'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  Phone,
  MapPin,
  ShoppingBag
} from 'lucide-react'

interface Order {
  id: number
  listing_id: number
  listing_title: string
  buyer_id: number
  buyer_name: string
  buyer_phone: string
  farmer_name: string
  farm_name: string
  region: string
  quantity: number
  unit: string
  price_per_unit: number
  total_amount: number
  delivery_method: string
  delivery_address: string
  notes: string
  is_preorder: boolean
  status: string
  created_at: string
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: <Clock className="h-4 w-4" /> },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: <CheckCircle2 className="h-4 w-4" /> },
  ready: { label: 'Ready', color: 'bg-green-100 text-green-800', icon: <Package className="h-4 w-4" /> },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-800', icon: <CheckCircle2 className="h-4 w-4" /> },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: <XCircle className="h-4 w-4" /> }
}

export default function OrdersPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [updating, setUpdating] = useState(false)

  const isFarmer = user?.role === 'farmer'
  const isBuyer = user?.role === 'buyer'

  useEffect(() => {
    fetchOrders()
  }, [])

  async function fetchOrders() {
    try {
      setLoading(true)
      const role = isFarmer ? 'farmer' : 'buyer'
      const response = await fetch(`/api/marketplace/orders?role=${role}`)
      const data = await response.json()
      
      if (data.orders) {
        setOrders(data.orders)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  async function updateOrderStatus(orderId: number, status: string) {
    setUpdating(true)
    try {
      const response = await fetch(`/api/marketplace/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      
      const data = await response.json()
      
      if (data.success) {
        toast.success(`Order ${status}`)
        setSelectedOrder(null)
        fetchOrders()
      } else {
        toast.error(data.error || 'Failed to update order')
      }
    } catch (error) {
      console.error('Error updating order:', error)
      toast.error('Failed to update order')
    } finally {
      setUpdating(false)
    }
  }

  const filteredOrders = orders.filter(order => {
    if (activeTab === 'all') return true
    if (activeTab === 'active') return ['pending', 'confirmed', 'ready'].includes(order.status)
    if (activeTab === 'completed') return order.status === 'completed'
    if (activeTab === 'cancelled') return order.status === 'cancelled'
    return true
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NA', {
      style: 'currency',
      currency: 'NAD'
    }).format(amount)
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-primary text-primary-foreground p-4">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.back()}
            className="text-primary-foreground hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">
              {isFarmer ? 'Received Orders' : 'My Orders'}
            </h1>
            <p className="text-sm opacity-90">
              {orders.length} total orders
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full rounded-none border-b grid grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="completed">Done</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Orders List */}
      <div className="p-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner className="h-8 w-8 text-primary" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium text-lg mb-1">No orders found</h3>
            <p className="text-muted-foreground text-sm mb-4">
              {activeTab === 'all' 
                ? "You don't have any orders yet"
                : `No ${activeTab} orders`}
            </p>
            {isBuyer && (
              <Button onClick={() => router.push('/marketplace')}>
                Browse Marketplace
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
              
              return (
                <Card 
                  key={order.id}
                  className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedOrder(order)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{order.listing_title}</h3>
                          {order.is_preorder && (
                            <Badge variant="outline" className="text-xs">Pre-order</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Order #{order.id} - {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={statusConfig.color}>
                        {statusConfig.icon}
                        <span className="ml-1">{statusConfig.label}</span>
                      </Badge>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                      <span>{isFarmer ? order.buyer_name : order.farmer_name}</span>
                      <span>-</span>
                      <span>{order.farm_name}</span>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t">
                      <div>
                        <span className="text-sm text-muted-foreground">
                          {order.quantity} {order.unit}
                        </span>
                      </div>
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(order.total_amount)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-md">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle>Order #{selectedOrder.id}</DialogTitle>
                <DialogDescription>
                  {new Date(selectedOrder.created_at).toLocaleString()}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-2">
                  <Badge className={STATUS_CONFIG[selectedOrder.status]?.color}>
                    {STATUS_CONFIG[selectedOrder.status]?.label}
                  </Badge>
                  {selectedOrder.is_preorder && (
                    <Badge variant="outline">Pre-order</Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold">{selectedOrder.listing_title}</h4>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Quantity</span>
                    <span>{selectedOrder.quantity} {selectedOrder.unit}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Price</span>
                    <span>{formatCurrency(selectedOrder.price_per_unit)}/{selectedOrder.unit}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(selectedOrder.total_amount)}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedOrder.region} - {selectedOrder.farm_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Truck className="h-4 w-4 text-muted-foreground" />
                    <span className="capitalize">{selectedOrder.delivery_method.replace('_', ' ')}</span>
                  </div>
                  {selectedOrder.delivery_address && (
                    <p className="text-sm text-muted-foreground pl-6">
                      {selectedOrder.delivery_address}
                    </p>
                  )}
                </div>

                {/* Contact */}
                <div className="flex items-center justify-between pt-2 border-t">
                  <div>
                    <p className="font-medium">
                      {isFarmer ? selectedOrder.buyer_name : selectedOrder.farmer_name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {isFarmer ? 'Buyer' : 'Farmer'}
                    </p>
                  </div>
                  {(isFarmer ? selectedOrder.buyer_phone : true) && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={`tel:${isFarmer ? selectedOrder.buyer_phone : ''}`}>
                        <Phone className="h-4 w-4 mr-2" />
                        Call
                      </a>
                    </Button>
                  )}
                </div>

                {selectedOrder.notes && (
                  <div className="pt-2 border-t">
                    <p className="text-sm font-medium mb-1">Notes</p>
                    <p className="text-sm text-muted-foreground">{selectedOrder.notes}</p>
                  </div>
                )}
              </div>

              <DialogFooter className="flex-col gap-2 sm:flex-col">
                {/* Farmer actions */}
                {isFarmer && selectedOrder.status === 'pending' && (
                  <div className="flex gap-2 w-full">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled')}
                      disabled={updating}
                    >
                      Decline
                    </Button>
                    <Button 
                      className="flex-1"
                      onClick={() => updateOrderStatus(selectedOrder.id, 'confirmed')}
                      disabled={updating}
                    >
                      {updating ? <Spinner className="h-4 w-4 mr-2" /> : null}
                      Confirm
                    </Button>
                  </div>
                )}
                
                {isFarmer && selectedOrder.status === 'confirmed' && (
                  <Button 
                    className="w-full"
                    onClick={() => updateOrderStatus(selectedOrder.id, 'ready')}
                    disabled={updating}
                  >
                    {updating ? <Spinner className="h-4 w-4 mr-2" /> : null}
                    Mark as Ready
                  </Button>
                )}
                
                {isFarmer && selectedOrder.status === 'ready' && (
                  <Button 
                    className="w-full"
                    onClick={() => updateOrderStatus(selectedOrder.id, 'completed')}
                    disabled={updating}
                  >
                    {updating ? <Spinner className="h-4 w-4 mr-2" /> : null}
                    Complete Order
                  </Button>
                )}

                {/* Buyer actions */}
                {isBuyer && selectedOrder.status === 'pending' && (
                  <Button 
                    variant="outline"
                    className="w-full"
                    onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled')}
                    disabled={updating}
                  >
                    Cancel Order
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

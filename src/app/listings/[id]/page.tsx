'use client'

import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Package, MapPin, Calendar, User, Star, Truck, Shield } from 'lucide-react'
import Link from 'next/link'
import { useStore, useCapability } from '@/store/useStore'
import { useParams } from 'next/navigation'

interface Listing {
  id: string
  title: string
  description: string
  price: number
  quantity: number
  available_quantity: number
  location: string
  quality_grade?: string
  payment_terms?: string
  created_at: string
  delivery_options: {
    type: 'ex-farm' | 'delivered'
  }
  seller: {
    id: string
    name: string
    location: string
    rating: number
    capabilities: string[]
  }
  product: {
    category: string
    unit: string
  }
}

export default function ListingDetailPage() {
  const params = useParams()
  const listingId = params.id as string
  const { user } = useStore()
  const canBuy = useCapability('buy')
  const canSell = useCapability('sell')

  const { data: listingData, isLoading, error } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const response = await fetch(`/api/listings/${listingId}`)
      if (!response.ok) throw new Error('Failed to fetch listing')
      return response.json()
    },
  })

  const listing: Listing = listingData?.data

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-64 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
              <div className="space-y-4">
                <div className="h-32 bg-gray-200 rounded"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (error || !listing) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto text-center">
          <Card>
            <CardContent className="p-6">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Listing not found</h3>
              <p className="text-gray-600 mb-4">
                This listing may have been removed or doesn't exist.
              </p>
              <Link href="/listings">
                <Button className="btn-primary">Browse Listings</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  const isOwner = user?.id === listing.seller.id
  const canMakeOffer = canBuy && !isOwner && listing.available_quantity > 0

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Breadcrumb */}
        <nav className="text-sm">
          <Link href="/listings" className="text-primary hover:underline">
            Listings
          </Link>
          <span className="mx-2 text-gray-400">/</span>
          <span className="text-gray-600">{listing.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Product Info */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">{listing.title}</CardTitle>
                    <CardDescription className="mt-2">
                      {listing.product.category.charAt(0).toUpperCase() + listing.product.category.slice(1)} • {listing.product.unit}
                    </CardDescription>
                  </div>
                  {listing.quality_grade && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      Grade {listing.quality_grade}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap">{listing.description}</p>
                </div>
              </CardContent>
            </Card>

            {/* Seller Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Seller Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{listing.seller.name}</span>
                    {listing.seller.rating > 0 && (
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="ml-1 text-sm">{listing.seller.rating}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-1" />
                    {listing.seller.location}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {listing.seller.capabilities.map((capability) => (
                      <span
                        key={capability}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        {capability.charAt(0).toUpperCase() + capability.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Additional Details */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Delivery</h4>
                    <div className="flex items-center text-sm text-gray-600">
                      <Truck className="h-4 w-4 mr-1" />
                      {listing.delivery_options.type === 'ex-farm' ? 'Ex-Farm (Buyer collects)' : 'Delivered'}
                    </div>
                  </div>
                  
                  {listing.payment_terms && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Payment Terms</h4>
                      <p className="text-sm text-gray-600">{listing.payment_terms}</p>
                    </div>
                  )}
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Listed</h4>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(listing.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price Card */}
            <Card>
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  <div>
                    <div className="text-3xl font-bold text-primary">
                      R{listing.price.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">
                      per {listing.product.unit}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Available:</span>
                      <span className="font-medium">
                        {listing.available_quantity.toLocaleString()} {listing.product.unit}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Total:</span>
                      <span className="font-medium">
                        {listing.quantity.toLocaleString()} {listing.product.unit}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    {isOwner ? (
                      <div className="space-y-2">
                        <Button className="w-full btn-secondary">
                          Edit Listing
                        </Button>
                        <Button variant="outline" className="w-full">
                          View Offers
                        </Button>
                      </div>
                    ) : canMakeOffer ? (
                      <Button className="w-full btn-primary">
                        Make Offer
                      </Button>
                    ) : !canBuy ? (
                      <div className="text-center">
                        <Shield className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">
                          Upgrade to Basic plan to make offers
                        </p>
                      </div>
                    ) : (
                      <div className="text-center">
                        <p className="text-sm text-gray-600">
                          This listing is no longer available
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Safety Notice */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">Safe Trading</h4>
                    <p className="text-sm text-gray-600">
                      All transactions are protected by Farm Feed's secure platform. 
                      Verify seller credentials before making payments.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

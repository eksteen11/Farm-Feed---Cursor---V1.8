'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Package, MapPin, Calendar, User, Star } from 'lucide-react'
import Link from 'next/link'
import { useStore, useCapability } from '@/store/useStore'

interface Listing {
  id: string
  title: string
  description: string
  price: number
  quantity: number
  location: string
  quality_grade?: string
  created_at: string
  seller: {
    name: string
    location: string
    rating: number
  }
  product: {
    category: string
    unit: string
  }
}

export default function ListingsPage() {
  const { user } = useStore()
  const canSell = useCapability('sell')
  
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    location: '',
    page: 1,
  })

  const { data: listingsData, isLoading, error } = useQuery({
    queryKey: ['listings', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters.search) params.append('search', filters.search)
      if (filters.category && filters.category !== 'all') params.append('category', filters.category)
      if (filters.location) params.append('location', filters.location)
      params.append('page', filters.page.toString())
      params.append('limit', '12')

      const response = await fetch(`/api/listings?${params}`)
      if (!response.ok) throw new Error('Failed to fetch listings')
      return response.json()
    },
  })

  const listings: Listing[] = listingsData?.data || []
  const pagination = listingsData?.pagination

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }))
  }

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }))
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-headline text-gray-900">Browse Listings</h1>
            <p className="text-caption mt-2">
              Find agricultural products from verified sellers
            </p>
          </div>
          {canSell && (
            <Link href="/listings/create">
              <Button className="btn-primary">
                <Package className="h-4 w-4 mr-2" />
                Create Listing
              </Button>
            </Link>
          )}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Search</label>
                <Input
                  placeholder="Search products..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Select
                  value={filters.category}
                  onValueChange={(value) => handleFilterChange('category', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="grain">Grain</SelectItem>
                    <SelectItem value="feed">Feed</SelectItem>
                    <SelectItem value="seed">Seed</SelectItem>
                    <SelectItem value="fertilizer">Fertilizer</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Location</label>
                <Input
                  placeholder="Enter location..."
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">&nbsp;</label>
                <Button
                  variant="outline"
                  onClick={() => setFilters({ search: '', category: 'all', location: '', page: 1 })}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="h-6 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-red-600">Failed to load listings. Please try again.</p>
            </CardContent>
          </Card>
        ) : listings.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No listings found</h3>
              <p className="text-gray-600">
                {filters.search || filters.category || filters.location
                  ? 'Try adjusting your search filters'
                  : 'Be the first to create a listing!'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Listings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <Card key={listing.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg line-clamp-2">{listing.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {listing.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-primary">
                          R{listing.price.toLocaleString()}
                        </span>
                        <span className="text-sm text-gray-600">
                          per {listing.product.unit}
                        </span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <Package className="h-4 w-4 mr-1" />
                        {listing.quantity.toLocaleString()} {listing.product.unit}
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="h-4 w-4 mr-1" />
                        {listing.location}
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <User className="h-4 w-4 mr-1" />
                        {listing.seller.name}
                        {listing.seller.rating > 0 && (
                          <div className="flex items-center ml-2">
                            <Star className="h-3 w-3 text-yellow-400 fill-current" />
                            <span className="ml-1">{listing.seller.rating}</span>
                          </div>
                        )}
                      </div>
                      
                      {listing.quality_grade && (
                        <div className="text-sm">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Grade {listing.quality_grade}
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center text-xs text-gray-500">
                        <Calendar className="h-3 w-3 mr-1" />
                        {new Date(listing.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t">
                      <Link href={`/listings/${listing.id}`}>
                        <Button className="w-full btn-primary">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() => handlePageChange(filters.page - 1)}
                  disabled={filters.page === 1}
                >
                  Previous
                </Button>
                
                <span className="text-sm text-gray-600">
                  Page {filters.page} of {pagination.totalPages}
                </span>
                
                <Button
                  variant="outline"
                  onClick={() => handlePageChange(filters.page + 1)}
                  disabled={filters.page === pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

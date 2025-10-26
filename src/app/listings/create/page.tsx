'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'react-hot-toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DashboardLayout } from '@/components/DashboardLayout'
import { useStore } from '@/store/useStore'

const CreateListingSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.number()
    .positive('Price must be positive')
    .max(999999.99, 'Price cannot exceed R999,999.99')
    .refine(val => val <= 999999.99, 'Price is too large for our system'),
  quantity: z.number()
    .positive('Quantity must be positive')
    .max(999999, 'Quantity cannot exceed 999,999'),
  location: z.string().min(2, 'Location is required'),
  category: z.enum(['grain', 'feed', 'seed', 'fertilizer', 'other']),
  unit: z.enum(['kg', 'ton', 'bag', 'liter']),
  delivery_type: z.enum(['ex-farm', 'delivered']),
  quality_grade: z.enum(['A', 'B', 'C', 'D']).optional(),
  payment_terms: z.string().optional(),
})

type CreateListingFormData = z.infer<typeof CreateListingSchema>

export default function CreateListingPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user } = useStore()

  const form = useForm<CreateListingFormData>({
    resolver: zodResolver(CreateListingSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      quantity: 0,
      location: '',
      category: 'grain',
      unit: 'ton',
      delivery_type: 'ex-farm',
      quality_grade: 'A',
      payment_terms: '',
    }
  })

  const createMutation = useMutation({
    mutationFn: async (data: CreateListingFormData) => {
      if (!user?.id) {
        throw new Error('Not authenticated')
      }

      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data, userId: user.id }),
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create listing')
      }
      
      return response.json()
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['listings'] })
      toast.success('Listing created successfully!')
      router.push(`/listings/${result.data.id}`)
    },
    onError: (error) => {
      toast.error(error.message)
    }
  })

  const onSubmit = (data: CreateListingFormData) => {
    createMutation.mutate(data)
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-headline text-gray-900">Create New Listing</h1>
          <p className="text-caption mt-2">
            List your agricultural products for sale on Farm Feed
          </p>
          {user && (
            <div className="mt-2 p-2 bg-green-100 rounded text-sm">
              ✅ Logged in as: {user.name} (ID: {user.id})
            </div>
          )}
          {!user && (
            <div className="mt-2 p-2 bg-red-100 rounded text-sm">
              ❌ Not logged in
            </div>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
            <CardDescription>
              Provide detailed information about your product
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Product Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Yellow Maize Grade A"
                    {...form.register('title')}
                  />
                  {form.formState.errors.title && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={form.watch('category')}
                    onValueChange={(value) => form.setValue('category', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="grain">Grain</SelectItem>
                      <SelectItem value="feed">Feed</SelectItem>
                      <SelectItem value="seed">Seed</SelectItem>
                      <SelectItem value="fertilizer">Fertilizer</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your product in detail..."
                  rows={4}
                  {...form.register('description')}
                />
                {form.formState.errors.description && (
                  <p className="text-sm text-red-600">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Price (ZAR)</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        max="999999.99"
                        placeholder="0.00"
                        {...form.register('price', { valueAsNumber: true })}
                      />
                      {form.formState.errors.price && (
                        <p className="text-sm text-red-600">
                          {form.formState.errors.price.message}
                        </p>
                      )}
                    </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    max="999999"
                    placeholder="0"
                    {...form.register('quantity', { valueAsNumber: true })}
                  />
                  {form.formState.errors.quantity && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.quantity.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Select
                    value={form.watch('unit')}
                    onValueChange={(value) => form.setValue('unit', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">Kilograms (kg)</SelectItem>
                      <SelectItem value="ton">Tons</SelectItem>
                      <SelectItem value="bag">Bags</SelectItem>
                      <SelectItem value="liter">Liters</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    placeholder="e.g., Cape Town, Western Cape"
                    {...form.register('location')}
                  />
                  {form.formState.errors.location && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.location.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quality_grade">Quality Grade</Label>
                  <Select
                    value={form.watch('quality_grade')}
                    onValueChange={(value) => form.setValue('quality_grade', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Grade A (Premium)</SelectItem>
                      <SelectItem value="B">Grade B (Good)</SelectItem>
                      <SelectItem value="C">Grade C (Standard)</SelectItem>
                      <SelectItem value="D">Grade D (Basic)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="delivery_type">Delivery Type</Label>
                <Select
                  value={form.watch('delivery_type')}
                  onValueChange={(value) => form.setValue('delivery_type', value as any)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select delivery type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ex-farm">Ex-Farm (Buyer collects)</SelectItem>
                    <SelectItem value="delivered">Delivered (We deliver)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_terms">Payment Terms (Optional)</Label>
                <Input
                  id="payment_terms"
                  placeholder="e.g., Cash on delivery, 30 days credit"
                  {...form.register('payment_terms')}
                />
              </div>

              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="btn-primary"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Listing'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

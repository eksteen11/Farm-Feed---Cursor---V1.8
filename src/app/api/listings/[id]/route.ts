import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerClient } from '@/shared/api/supabase'

const UpdateListingSchema = z.object({
  title: z.string().min(5).optional(),
  description: z.string().min(20).optional(),
  price: z.number().positive().optional(),
  quantity: z.number().positive().optional(),
  location: z.string().min(2).optional(),
  quality_grade: z.enum(['A', 'B', 'C', 'D']).optional(),
  payment_terms: z.string().optional(),
  is_active: z.boolean().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createServerClient()
    
    const { data: listing, error } = await supabase
      .from('listings')
      .select(`
        *,
        seller:users!listings_seller_id_fkey(name, location, rating, capabilities),
        product:products(*)
      `)
      .eq('id', id)
      .eq('is_active', true)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Listing not found' },
          { status: 404 }
        )
      }
      throw error
    }
    
    return NextResponse.json({
      success: true,
      data: listing
    })
    
  } catch (error) {
    console.error('Get listing error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch listing' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validatedData = UpdateListingSchema.parse(body)
    
    const supabase = createServerClient()
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    
    // Check if user owns the listing
    const { data: listing, error: listingError } = await supabase
      .from('listings')
      .select('seller_id')
      .eq('id', id)
      .single()
    
    if (listingError || !listing) {
      return NextResponse.json(
        { success: false, error: 'Listing not found' },
        { status: 404 }
      )
    }
    
    if (listing.seller_id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'You can only edit your own listings' },
        { status: 403 }
      )
    }
    
    // Update listing
    const { data: updatedListing, error: updateError } = await supabase
      .from('listings')
      .update(validatedData)
      .eq('id', id)
      .select(`
        *,
        seller:users!listings_seller_id_fkey(name, location, rating),
        product:products(*)
      `)
      .single()
    
    if (updateError) throw updateError
    
    return NextResponse.json({
      success: true,
      data: updatedListing
    })
    
  } catch (error) {
    console.error('Update listing error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.issues },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: 'Failed to update listing' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createServerClient()
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    
    // Check if user owns the listing
    const { data: listing, error: listingError } = await supabase
      .from('listings')
      .select('seller_id')
      .eq('id', id)
      .single()
    
    if (listingError || !listing) {
      return NextResponse.json(
        { success: false, error: 'Listing not found' },
        { status: 404 }
      )
    }
    
    if (listing.seller_id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'You can only delete your own listings' },
        { status: 403 }
      )
    }
    
    // Soft delete by setting is_active to false
    const { error: deleteError } = await supabase
      .from('listings')
      .update({ is_active: false })
      .eq('id', id)
    
    if (deleteError) throw deleteError
    
    return NextResponse.json({
      success: true,
      message: 'Listing deleted successfully'
    })
    
  } catch (error) {
    console.error('Delete listing error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete listing' },
      { status: 500 }
    )
  }
}

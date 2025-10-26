import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabase } from '@/shared/api/supabase'
import { createServerClient } from '@/shared/api/supabase'
import { createClient } from '@supabase/supabase-js'

const CreateListingSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.number().positive('Price must be positive'),
  quantity: z.number().positive('Quantity must be positive'),
  location: z.string().min(2, 'Location is required'),
  category: z.enum(['grain', 'feed', 'seed', 'fertilizer', 'other']),
  unit: z.enum(['kg', 'ton', 'bag', 'liter']),
  delivery_type: z.enum(['ex-farm', 'delivered']),
  quality_grade: z.enum(['A', 'B', 'C', 'D']).optional(),
  payment_terms: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const category = searchParams.get('category')
    const location = searchParams.get('location')
    const search = searchParams.get('search')
    
    const supabase = createServerClient()
    
    let query = supabase
      .from('listings')
      .select(`
        *,
        seller:users!listings_seller_id_fkey(name, location, rating),
        product:products(*)
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
    
    // Apply filters
    if (category) {
      query = query.eq('product.category', category)
    }
    
    if (location) {
      query = query.ilike('location', `%${location}%`)
    }
    
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
    }
    
    // Pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    
    const { data: listings, error, count } = await query
      .range(from, to)
      .limit(limit)
    
    if (error) throw error
    
    return NextResponse.json({
      success: true,
      data: listings,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })
    
  } catch (error) {
    console.error('Get listings error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch listings' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreateListingSchema.parse(body)
    
    // Use service role client for everything - bypass RLS for now
    const serverSupabase = createServerClient()
    
    // Get user from the request body (we'll pass it from frontend)
    const { userId } = body
    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID required' }, { status: 401 })
    }
    
    // Check if user has 'sell' capability
    const { data: userProfile, error: userError } = await serverSupabase
      .from('users')
      .select('capabilities')
      .eq('id', userId)
      .single()
    
    if (userError || !userProfile?.capabilities.includes('sell')) {
      console.error('User capability error:', userError)
      return NextResponse.json(
        { success: false, error: 'You do not have permission to create listings' },
        { status: 403 }
      )
    }
    
    // Create or find product
    const { data: product, error: productError } = await serverSupabase
      .from('products')
      .upsert({
        name: validatedData.title,
        category: validatedData.category,
        description: validatedData.description,
        unit: validatedData.unit,
        min_quantity: 1,
        max_quantity: validatedData.quantity,
      })
      .select()
      .single()
    
    if (productError) throw productError
    
    // Create listing
    const { data: listing, error: listingError } = await serverSupabase
      .from('listings')
      .insert({
        seller_id: userId,
        product_id: product.id,
        title: validatedData.title,
        description: validatedData.description,
        price: validatedData.price,
        quantity: validatedData.quantity,
        available_quantity: validatedData.quantity,
        location: validatedData.location,
        quality_grade: validatedData.quality_grade,
        payment_terms: validatedData.payment_terms,
        delivery_options: {
          type: validatedData.delivery_type,
        },
      })
      .select(`
        *,
        seller:users!listings_seller_id_fkey(name, location, rating),
        product:products(*)
      `)
      .single()
    
    if (listingError) throw listingError
    
    return NextResponse.json({
      success: true,
      data: listing
    })
    
          } catch (error) {
            console.error('Create listing error:', error)
            
            if (error instanceof z.ZodError) {
              return NextResponse.json(
                { success: false, error: 'Invalid request data', details: error.issues },
                { status: 400 }
              )
            }
            
            // Handle database errors
            if (error && typeof error === 'object' && 'code' in error) {
              const dbError = error as any
              if (dbError.code === '22003') {
                return NextResponse.json(
                  { success: false, error: 'Value too large for database field. Please check your price and quantity values.' },
                  { status: 400 }
                )
              }
            }
            
            return NextResponse.json(
              { success: false, error: 'Failed to create listing' },
              { status: 500 }
            )
          }
}

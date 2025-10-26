import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabase } from '@/shared/api/supabase'
import { createServerClient } from '@/shared/api/supabase'
import type { UserCapability } from '@/types'

const RegisterSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  location: z.string().min(2),
  capabilities: z.array(z.enum(['sell', 'buy', 'transport'])).min(1),
  business_type: z.enum(['individual', 'company', 'cooperative']),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password, location, capabilities, business_type } = RegisterSchema.parse(body)
    
    // Create auth user using anon key
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })
    
    if (authError || !authData.user) {
      return NextResponse.json(
        { success: false, error: authError?.message || 'Registration failed' },
        { status: 400 }
      )
    }
    
    // Create user profile using service role key
    const serverSupabase = createServerClient()
    
    // Confirm the user email automatically
    await serverSupabase.auth.admin.updateUserById(authData.user.id, {
      email_confirm: true
    })
    
    const { data: user, error: userError } = await serverSupabase
      .from('users')
      .insert({
        id: authData.user.id,
        email,
        name,
        location,
        capabilities,
        business_type,
        subscription_status: 'free',
        fica_status: 'pending',
        rating: 0.00,
        total_deals: 0,
        total_transactions: 0,
        reputation_score: 0,
      })
      .select()
      .single()
    
    if (userError) {
      console.error('User profile creation error:', userError)
      // Clean up auth user if profile creation fails
      await serverSupabase.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json(
        { success: false, error: 'Failed to create user profile' },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: {
        user,
        session: authData.session,
      }
    })
    
  } catch (error) {
    console.error('Registration error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.issues },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

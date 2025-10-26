'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/store/useStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, ShoppingCart, Truck, Users } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  const { isAuthenticated } = useStore()
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard')
    }
  }, [isAuthenticated, router])

  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  const features = [
    {
      icon: Package,
      title: 'Sell Products',
      description: 'List your agricultural products and reach buyers across South Africa',
    },
    {
      icon: ShoppingCart,
      title: 'Buy Products',
      description: 'Find quality agricultural products from verified sellers',
    },
    {
      icon: Truck,
      title: 'Transport Services',
      description: 'Offer transport services or find reliable transporters',
    },
    {
      icon: Users,
      title: 'Unified Platform',
      description: 'One account for selling, buying, and transporting',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <img src="/images/logo-colored.png?v=2" alt="Farm Feed" className="h-10 w-auto" />
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button className="btn-primary">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-display text-gray-900 mb-6">
            South Africa's Unified Agricultural Trading Platform
          </h1>
          <p className="text-body text-gray-600 mb-8 max-w-3xl mx-auto">
            Every user can sell, buy, AND transport from a single account. 
            Join the agricultural revolution with capability-based trading.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="btn-primary">
                Start Trading Today
              </Button>
            </Link>
            <Link href="/listings">
              <Button size="lg" variant="outline">
                Browse Listings
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-headline text-gray-900 mb-4">
              Everything You Need for Agricultural Trading
            </h2>
            <p className="text-body text-gray-600 max-w-2xl mx-auto">
              Our unified platform brings together sellers, buyers, and transporters 
              in one seamless experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <Card key={feature.title} className="text-center">
                  <CardHeader>
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="py-20 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-headline text-white mb-4">
            Ready to Transform Your Agricultural Business?
          </h2>
          <p className="text-body text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of farmers, traders, and transporters already using Farm Feed 
            to grow their agricultural business.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-primary hover:bg-gray-100">
              Create Your Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
                <img src="/images/logo-white.png?v=2" alt="Farm Feed" className="h-8 w-auto mx-auto mb-4" />
            <p className="text-caption text-gray-400">
              © 2024 Farm Feed. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

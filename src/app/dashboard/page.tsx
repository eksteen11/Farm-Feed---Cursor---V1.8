'use client'

import { DashboardLayout } from '@/components/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useStore, useCapability } from '@/store/useStore'
import { Package, ShoppingCart, Truck, TrendingUp } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const { user } = useStore()
  const canSell = useCapability('sell')
  const canBuy = useCapability('buy')
  const canTransport = useCapability('transport')

  const stats = [
    {
      title: 'Active Listings',
      value: '0',
      description: 'Your current listings',
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Pending Offers',
      value: '0',
      description: 'Offers awaiting response',
      icon: ShoppingCart,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Transport Requests',
      value: '0',
      description: 'Active transport requests',
      icon: Truck,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Total Deals',
      value: '0',
      description: 'Completed transactions',
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ]

  const quickActions = [
    {
      title: 'Create Listing',
      description: 'List your products for sale',
      href: '/listings/create',
      icon: Package,
      show: canSell,
    },
    {
      title: 'Browse Listings',
      description: 'Find products to buy',
      href: '/listings',
      icon: ShoppingCart,
      show: canBuy,
    },
    {
      title: 'Transport Request',
      description: 'Request transport services',
      href: '/transport/requests/create',
      icon: Truck,
      show: canTransport,
    },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome section */}
        <div>
          <h1 className="text-headline text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-caption mt-2">
            Here's what's happening with your agricultural trading today.
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">
                        {stat.title}
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="text-title text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {quickActions.map((action) => {
              if (!action.show) return null
              
              const Icon = action.icon
              return (
                <Card key={action.title} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <Icon className="h-6 w-6 text-primary" />
                      <CardTitle className="text-lg">{action.title}</CardTitle>
                    </div>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href={action.href}>
                      <Button className="w-full btn-primary">
                        Get Started
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Recent activity */}
        <div>
          <h2 className="text-title text-gray-900 mb-4">Recent Activity</h2>
          <Card>
            <CardContent className="p-6">
              <div className="text-center text-gray-500">
                <p>No recent activity yet.</p>
                <p className="text-sm mt-2">
                  Start by creating a listing or browsing available products.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}

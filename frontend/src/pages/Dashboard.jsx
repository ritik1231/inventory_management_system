import { useQuery } from '@tanstack/react-query'
import { Package, Users, ShoppingCart, AlertTriangle, TrendingUp } from 'lucide-react'
import { dashboardService } from '../services/dashboardService'
import { orderService } from '../services/orderService'
import StatsCard from '../components/ui/StatsCard'
import { PageSpinner } from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardService.getSummary,
    refetchInterval: 60_000,
  })

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: orderService.getAll,
  })

  if (statsLoading) return <PageSpinner />

  const recentOrders = orders.slice(0, 5)

  return (
    <div className="p-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back — here's what's happening today.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Products"  value={stats?.total_products}  icon={Package}      color="indigo" />
        <StatsCard label="Total Customers" value={stats?.total_customers} icon={Users}        color="blue"   />
        <StatsCard label="Total Orders"    value={stats?.total_orders}    icon={ShoppingCart} color="green"  />
        <StatsCard
          label="Low Stock Alerts"
          value={stats?.low_stock_products?.length ?? 0}
          icon={AlertTriangle}
          color="amber"
          sub="≤ 10 units remaining"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-indigo-600" />
              <h2 className="text-sm font-semibold text-gray-900">Recent Orders</h2>
            </div>
          </div>
          {ordersLoading ? (
            <div className="p-8 flex justify-center"><div className="animate-spin rounded-full border-2 border-gray-200 border-t-indigo-600 w-6 h-6" /></div>
          ) : recentOrders.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">No orders yet</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentOrders.map(o => (
                <div key={o.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Order #{o.id}</p>
                    <p className="text-xs text-gray-400">{new Date(o.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">${parseFloat(o.total_amount).toFixed(2)}</p>
                    <Badge variant={{ pending: 'amber', completed: 'green', cancelled: 'red' }[o.status] || 'gray'} className="capitalize text-xs">
                      {o.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock */}
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            <h2 className="text-sm font-semibold text-gray-900">Low Stock Products</h2>
          </div>
          {!stats?.low_stock_products?.length ? (
            <div className="py-10 text-center text-sm text-gray-400">All products are well stocked</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {stats.low_stock_products.map(p => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{p.name}</p>
                    <code className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded font-mono">{p.sku}</code>
                  </div>
                  <div>
                    {p.quantity_in_stock === 0
                      ? <Badge variant="red">Out of Stock</Badge>
                      : <Badge variant="amber">{p.quantity_in_stock} left</Badge>
                    }
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

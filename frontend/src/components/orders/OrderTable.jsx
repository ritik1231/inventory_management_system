import { Eye, Trash2 } from 'lucide-react'
import Badge from '../ui/Badge'
import EmptyState from '../ui/EmptyState'

const statusColor = { pending: 'amber', completed: 'green', cancelled: 'red' }

export default function OrderTable({ orders, customers, onView, onDelete }) {
  const getCustomer = (id) => customers?.find(c => c.id === id)

  if (orders.length === 0) {
    return (
      <div className="card">
        <EmptyState title="No orders yet" message="Create your first order to get started." />
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100 bg-gray-50/60">
              <th className="px-5 py-3">Order ID</th>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Items</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.map(o => {
              const customer = getCustomer(o.customer_id)
              return (
                <tr key={o.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">#{o.id}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold shrink-0">
                        {(customer?.full_name || '?').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-xs">{customer?.full_name || `Customer #${o.customer_id}`}</p>
                        <p className="text-xs text-gray-400">{customer?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600">
                    {o.items.length} item{o.items.length !== 1 ? 's' : ''}
                  </td>
                  <td className="px-5 py-3.5 font-bold text-gray-900">
                    ${parseFloat(o.total_amount).toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusColor[o.status] || 'gray'} className="capitalize">{o.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500 text-xs">
                    {new Date(o.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5 justify-end">
                      <button onClick={() => onView(o)} className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors" title="View Details">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => onDelete(o)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
        {orders.length} order{orders.length !== 1 ? 's' : ''}
      </div>
    </div>
  )
}

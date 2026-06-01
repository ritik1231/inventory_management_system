import Modal from '../ui/Modal'
import Badge from '../ui/Badge'

const statusColor = { pending: 'amber', completed: 'green', cancelled: 'red' }

export default function OrderDetailModal({ open, onClose, order, products, customers }) {
  if (!order) return null

  const customer = customers?.find(c => c.id === order.customer_id)

  return (
    <Modal open={open} onClose={onClose} title={`Order #${order.id}`} size="md">
      <div className="space-y-5">
        {/* Meta */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-500 mb-0.5">Customer</p>
            <p className="font-medium text-gray-900">{customer?.full_name || `#${order.customer_id}`}</p>
            <p className="text-xs text-gray-500">{customer?.email}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-500 mb-0.5">Status</p>
            <Badge variant={statusColor[order.status] || 'gray'} className="capitalize">{order.status}</Badge>
            <p className="text-xs text-gray-500 mt-1">{new Date(order.created_at).toLocaleString()}</p>
          </div>
        </div>

        {/* Items */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Items</p>
          <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
            {order.items.map((item, idx) => {
              const product = products?.find(p => p.id === item.product_id)
              return (
                <div key={idx} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-gray-900">{product?.name || `Product #${item.product_id}`}</p>
                    <p className="text-xs text-gray-500">{product?.sku} · Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">${(item.unit_price * item.quantity).toFixed(2)}</p>
                    <p className="text-xs text-gray-400">${parseFloat(item.unit_price).toFixed(2)} each</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Total */}
        <div className="bg-indigo-50 rounded-xl px-4 py-3 flex justify-between items-center">
          <span className="text-sm font-semibold text-indigo-700">Order Total</span>
          <span className="text-xl font-bold text-indigo-700">${parseFloat(order.total_amount).toFixed(2)}</span>
        </div>
      </div>
    </Modal>
  )
}

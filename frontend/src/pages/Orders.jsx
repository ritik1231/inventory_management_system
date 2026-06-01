import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Plus } from 'lucide-react'
import { orderService } from '../services/orderService'
import { productService } from '../services/productService'
import { customerService } from '../services/customerService'
import OrderTable from '../components/orders/OrderTable'
import OrderForm from '../components/orders/OrderForm'
import OrderDetailModal from '../components/orders/OrderDetailModal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import PageHeader from '../components/ui/PageHeader'
import { PageSpinner } from '../components/ui/Spinner'

export default function Orders() {
  const qc = useQueryClient()
  const [formOpen, setFormOpen]       = useState(false)
  const [viewTarget, setViewTarget]   = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: orders    = [], isLoading: oLoad } = useQuery({ queryKey: ['orders'],    queryFn: orderService.getAll })
  const { data: products  = [], isLoading: pLoad } = useQuery({ queryKey: ['products'],  queryFn: productService.getAll })
  const { data: customers = [], isLoading: cLoad } = useQuery({ queryKey: ['customers'], queryFn: customerService.getAll })

  const createMut = useMutation({
    mutationFn: orderService.create,
    onSuccess: () => {
      qc.invalidateQueries(['orders'])
      qc.invalidateQueries(['products'])
      qc.invalidateQueries(['dashboard'])
      toast.success('Order placed successfully')
      setFormOpen(false)
    },
    onError: (err) => toast.error(err.response?.data?.detail || 'Failed to place order'),
  })

  const deleteMut = useMutation({
    mutationFn: orderService.remove,
    onSuccess: () => {
      qc.invalidateQueries(['orders'])
      qc.invalidateQueries(['dashboard'])
      toast.success('Order cancelled')
      setDeleteTarget(null)
    },
    onError: (err) => toast.error(err.response?.data?.detail || 'Failed to cancel order'),
  })

  if (oLoad || pLoad || cLoad) return <PageSpinner />

  return (
    <div className="p-8">
      <PageHeader
        title="Orders"
        subtitle={`${orders.length} total order${orders.length !== 1 ? 's' : ''}`}
        action={
          <button onClick={() => setFormOpen(true)} className="btn-primary" disabled={customers.length === 0 || products.length === 0}>
            <Plus size={16} /> New Order
          </button>
        }
      />

      {(customers.length === 0 || products.length === 0) && (
        <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl px-4 py-3">
          You need at least one customer and one product before creating an order.
        </div>
      )}

      <OrderTable
        orders={orders}
        customers={customers}
        onView={(o) => setViewTarget(o)}
        onDelete={(o) => setDeleteTarget(o)}
      />

      <OrderForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => createMut.mutate(data)}
        loading={createMut.isPending}
        customers={customers}
        products={products}
      />

      <OrderDetailModal
        open={!!viewTarget}
        onClose={() => setViewTarget(null)}
        order={viewTarget}
        products={products}
        customers={customers}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMut.mutate(deleteTarget?.id)}
        loading={deleteMut.isPending}
        title="Cancel Order?"
        message={`Order #${deleteTarget?.id} will be permanently deleted.`}
      />
    </div>
  )
}

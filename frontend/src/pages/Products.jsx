import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Plus } from 'lucide-react'
import { productService } from '../services/productService'
import ProductTable from '../components/products/ProductTable'
import ProductForm from '../components/products/ProductForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import PageHeader from '../components/ui/PageHeader'
import { PageSpinner } from '../components/ui/Spinner'

export default function Products() {
  const qc = useQueryClient()
  const [formOpen, setFormOpen]       = useState(false)
  const [editTarget, setEditTarget]   = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: productService.getAll,
  })

  const createMut = useMutation({
    mutationFn: productService.create,
    onSuccess: () => { qc.invalidateQueries(['products']); qc.invalidateQueries(['dashboard']); toast.success('Product created'); setFormOpen(false) },
    onError: (err) => toast.error(err.response?.data?.detail || 'Failed to create product'),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => productService.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['products']); qc.invalidateQueries(['dashboard']); toast.success('Product updated'); setEditTarget(null) },
    onError: (err) => toast.error(err.response?.data?.detail || 'Failed to update product'),
  })

  const deleteMut = useMutation({
    mutationFn: productService.remove,
    onSuccess: () => { qc.invalidateQueries(['products']); qc.invalidateQueries(['dashboard']); toast.success('Product deleted'); setDeleteTarget(null) },
    onError: (err) => toast.error(err.response?.data?.detail || 'Failed to delete product'),
  })

  if (isLoading) return <PageSpinner />

  return (
    <div className="p-8">
      <PageHeader
        title="Products"
        subtitle={`${products.length} product${products.length !== 1 ? 's' : ''} in inventory`}
        action={
          <button onClick={() => setFormOpen(true)} className="btn-primary">
            <Plus size={16} /> Add Product
          </button>
        }
      />

      <ProductTable
        products={products}
        onEdit={(p) => setEditTarget(p)}
        onDelete={(p) => setDeleteTarget(p)}
      />

      {/* Add form */}
      <ProductForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => createMut.mutate(data)}
        loading={createMut.isPending}
      />

      {/* Edit form */}
      <ProductForm
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        defaultValues={editTarget}
        onSubmit={(data) => updateMut.mutate({ id: editTarget.id, data })}
        loading={updateMut.isPending}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMut.mutate(deleteTarget?.id)}
        loading={deleteMut.isPending}
        title="Delete Product?"
        message={`"${deleteTarget?.name}" will be permanently removed. This cannot be undone.`}
      />
    </div>
  )
}

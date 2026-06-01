import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Plus } from 'lucide-react'
import { customerService } from '../services/customerService'
import CustomerTable from '../components/customers/CustomerTable'
import CustomerForm from '../components/customers/CustomerForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import PageHeader from '../components/ui/PageHeader'
import { PageSpinner } from '../components/ui/Spinner'

export default function Customers() {
  const qc = useQueryClient()
  const [formOpen, setFormOpen]         = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: customerService.getAll,
  })

  const createMut = useMutation({
    mutationFn: customerService.create,
    onSuccess: () => { qc.invalidateQueries(['customers']); qc.invalidateQueries(['dashboard']); toast.success('Customer added'); setFormOpen(false) },
    onError: (err) => toast.error(err.response?.data?.detail || 'Failed to add customer'),
  })

  const deleteMut = useMutation({
    mutationFn: customerService.remove,
    onSuccess: () => { qc.invalidateQueries(['customers']); qc.invalidateQueries(['dashboard']); toast.success('Customer removed'); setDeleteTarget(null) },
    onError: (err) => toast.error(err.response?.data?.detail || 'Failed to remove customer'),
  })

  if (isLoading) return <PageSpinner />

  return (
    <div className="p-8">
      <PageHeader
        title="Customers"
        subtitle={`${customers.length} registered customer${customers.length !== 1 ? 's' : ''}`}
        action={
          <button onClick={() => setFormOpen(true)} className="btn-primary">
            <Plus size={16} /> Add Customer
          </button>
        }
      />

      <CustomerTable customers={customers} onDelete={(c) => setDeleteTarget(c)} />

      <CustomerForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => createMut.mutate(data)}
        loading={createMut.isPending}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMut.mutate(deleteTarget?.id)}
        loading={deleteMut.isPending}
        title="Remove Customer?"
        message={`"${deleteTarget?.full_name}" and all associated data will be removed.`}
      />
    </div>
  )
}

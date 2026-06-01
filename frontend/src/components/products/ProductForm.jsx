import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import Modal from '../ui/Modal'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku:  z.string().min(1, 'SKU is required'),
  price: z.coerce.number().min(0, 'Price must be ≥ 0'),
  quantity_in_stock: z.coerce.number().int().min(0, 'Quantity must be ≥ 0'),
})

export default function ProductForm({ open, onClose, onSubmit, defaultValues, loading }) {
  const isEdit = !!defaultValues

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaultValues || { name: '', sku: '', price: '', quantity_in_stock: '' },
  })

  useEffect(() => {
    reset(defaultValues || { name: '', sku: '', price: '', quantity_in_stock: '' })
  }, [defaultValues, reset])

  const submit = (data) => onSubmit(data)

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit Product' : 'Add New Product'}>
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div>
          <label className="label">Product Name</label>
          <input {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Wireless Mouse" />
          {errors.name && <p className="error-text">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label">SKU / Code</label>
          <input {...register('sku')} className={`input ${errors.sku ? 'input-error' : ''}`} placeholder="e.g. WM-001" />
          {errors.sku && <p className="error-text">{errors.sku.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Price ($)</label>
            <input type="number" step="0.01" {...register('price')} className={`input ${errors.price ? 'input-error' : ''}`} placeholder="0.00" />
            {errors.price && <p className="error-text">{errors.price.message}</p>}
          </div>
          <div>
            <label className="label">Stock Quantity</label>
            <input type="number" {...register('quantity_in_stock')} className={`input ${errors.quantity_in_stock ? 'input-error' : ''}`} placeholder="0" />
            {errors.quantity_in_stock && <p className="error-text">{errors.quantity_in_stock.message}</p>}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Product'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

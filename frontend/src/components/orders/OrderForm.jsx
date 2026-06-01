import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import Modal from '../ui/Modal'

const schema = z.object({
  customer_id: z.coerce.number().min(1, 'Select a customer'),
})

export default function OrderForm({ open, onClose, onSubmit, loading, customers, products }) {
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }])
  const [itemErrors, setItemErrors] = useState([])

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const addItem = () => setItems(prev => [...prev, { product_id: '', quantity: 1 }])

  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx))

  const updateItem = (idx, field, value) => {
    setItems(prev => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item))
  }

  const validateItems = () => {
    const errs = items.map(item => {
      if (!item.product_id) return 'Select a product'
      if (!item.quantity || item.quantity < 1) return 'Qty must be ≥ 1'
      return null
    })
    setItemErrors(errs)
    return errs.every(e => e === null)
  }

  const submit = (data) => {
    if (!validateItems()) return
    onSubmit({
      customer_id: data.customer_id,
      items: items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) })),
    })
  }

  const handleClose = () => {
    reset()
    setItems([{ product_id: '', quantity: 1 }])
    setItemErrors([])
    onClose()
  }

  const getProduct = (id) => products.find(p => p.id === parseInt(id))

  const total = items.reduce((sum, item) => {
    const p = getProduct(item.product_id)
    return sum + (p ? parseFloat(p.price) * (parseInt(item.quantity) || 0) : 0)
  }, 0)

  return (
    <Modal open={open} onClose={handleClose} title="Create New Order" size="lg">
      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        {/* Customer */}
        <div>
          <label className="label">Customer</label>
          <select {...register('customer_id')} className={`input ${errors.customer_id ? 'input-error' : ''}`}>
            <option value="">Select a customer…</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.full_name} — {c.email}</option>
            ))}
          </select>
          {errors.customer_id && <p className="error-text">{errors.customer_id.message}</p>}
        </div>

        {/* Items */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="label mb-0">Order Items</label>
            <button type="button" onClick={addItem} className="btn-ghost text-xs py-1 px-2">
              <Plus size={13} /> Add Item
            </button>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => {
              const prod = getProduct(item.product_id)
              return (
                <div key={idx} className="flex gap-2 items-start">
                  <div className="flex-1">
                    <select
                      value={item.product_id}
                      onChange={e => updateItem(idx, 'product_id', e.target.value)}
                      className={`input text-sm ${itemErrors[idx] && !item.product_id ? 'input-error' : ''}`}
                    >
                      <option value="">Select product…</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id} disabled={p.quantity_in_stock === 0}>
                          {p.name} — ${parseFloat(p.price).toFixed(2)} ({p.quantity_in_stock} in stock)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <input
                      type="number"
                      min={1}
                      max={prod?.quantity_in_stock || 9999}
                      value={item.quantity}
                      onChange={e => updateItem(idx, 'quantity', e.target.value)}
                      className={`input text-sm ${itemErrors[idx] && item.quantity < 1 ? 'input-error' : ''}`}
                      placeholder="Qty"
                    />
                  </div>
                  <div className="w-24 h-[38px] flex items-center">
                    <span className="text-sm text-gray-600 font-medium">
                      {prod ? `$${(parseFloat(prod.price) * (parseInt(item.quantity) || 0)).toFixed(2)}` : '—'}
                    </span>
                  </div>
                  {items.length > 1 && (
                    <button type="button" onClick={() => removeItem(idx)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          {itemErrors.some(Boolean) && (
            <p className="error-text mt-1">Please fix item errors above.</p>
          )}
        </div>

        {/* Total */}
        <div className="bg-indigo-50 rounded-xl px-4 py-3 flex justify-between items-center">
          <span className="text-sm font-medium text-indigo-700">Estimated Total</span>
          <span className="text-lg font-bold text-indigo-700">${total.toFixed(2)}</span>
        </div>

        <div className="flex gap-3 pt-1">
          <button type="button" onClick={handleClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Placing Order…' : 'Place Order'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

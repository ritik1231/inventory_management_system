import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import Modal from '../ui/Modal'

const schema = z.object({
  full_name: z.string().min(1, 'Name is required'),
  email:     z.string().email('Enter a valid email'),
  phone:     z.string().optional(),
})

export default function CustomerForm({ open, onClose, onSubmit, loading }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { full_name: '', email: '', phone: '' },
  })

  const submit = (data) => {
    onSubmit(data)
    reset()
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} title="Add New Customer">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div>
          <label className="label">Full Name</label>
          <input {...register('full_name')} className={`input ${errors.full_name ? 'input-error' : ''}`} placeholder="e.g. Jane Doe" />
          {errors.full_name && <p className="error-text">{errors.full_name.message}</p>}
        </div>
        <div>
          <label className="label">Email Address</label>
          <input type="email" {...register('email')} className={`input ${errors.email ? 'input-error' : ''}`} placeholder="jane@example.com" />
          {errors.email && <p className="error-text">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label">Phone <span className="text-gray-400 font-normal">(optional)</span></label>
          <input {...register('phone')} className="input" placeholder="+1 555 000 0000" />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => { reset(); onClose() }} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Saving…' : 'Add Customer'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

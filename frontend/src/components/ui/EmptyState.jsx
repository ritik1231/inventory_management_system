import { PackageOpen } from 'lucide-react'

export default function EmptyState({ title = 'No data yet', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <PackageOpen size={26} className="text-gray-400" />
      </div>
      <p className="text-sm font-medium text-gray-600">{title}</p>
      {message && <p className="text-xs text-gray-400 mt-1 max-w-xs">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

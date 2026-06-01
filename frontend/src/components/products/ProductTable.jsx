import { useState } from 'react'
import { Pencil, Trash2, Search } from 'lucide-react'
import Badge from '../ui/Badge'
import EmptyState from '../ui/EmptyState'

function StockBadge({ qty }) {
  if (qty === 0)  return <Badge variant="red">Out of Stock</Badge>
  if (qty <= 10)  return <Badge variant="amber">{qty} Low</Badge>
  return <Badge variant="green">{qty} In Stock</Badge>
}

export default function ProductTable({ products, onEdit, onDelete }) {
  const [search, setSearch] = useState('')

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="card">
      {/* Search bar */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="relative max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or SKU…"
            className="input pl-9 py-2"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
              <th className="px-5 py-3">Product</th>
              <th className="px-5 py-3">SKU</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Stock</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={5}><EmptyState title="No products found" message="Try adjusting your search." /></td></tr>
            ) : (
              filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-gray-900">{p.name}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <code className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-mono">{p.sku}</code>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-gray-800">
                    ${parseFloat(p.price).toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StockBadge qty={p.quantity_in_stock} />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5 justify-end">
                      <button onClick={() => onEdit(p)} className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors" title="Edit">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => onDelete(p)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 && (
        <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
          {filtered.length} of {products.length} product{products.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}

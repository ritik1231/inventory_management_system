import clsx from 'clsx'

const variants = {
  green:  'bg-green-100 text-green-700 ring-green-200',
  red:    'bg-red-100 text-red-700 ring-red-200',
  amber:  'bg-amber-100 text-amber-700 ring-amber-200',
  blue:   'bg-blue-100 text-blue-700 ring-blue-200',
  gray:   'bg-gray-100 text-gray-600 ring-gray-200',
  indigo: 'bg-indigo-100 text-indigo-700 ring-indigo-200',
}

export default function Badge({ variant = 'gray', children, className }) {
  return (
    <span className={clsx(
      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset',
      variants[variant],
      className
    )}>
      {children}
    </span>
  )
}

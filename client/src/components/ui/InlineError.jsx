import { AlertCircle, RotateCw } from 'lucide-react'

export default function InlineError({ message = 'Something went wrong while loading this page.', onRetry }) {
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100 sm:flex-row sm:items-center sm:justify-between">
      <span className="flex items-start gap-2"><AlertCircle size={17} className="mt-0.5 shrink-0 text-red-300" />{message}</span>
      {onRetry && <button type="button" onClick={onRetry} className="inline-flex items-center gap-2 self-start rounded-lg border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-100 hover:bg-red-400/10 sm:self-auto"><RotateCw size={14} /> Try again</button>}
    </div>
  )
}

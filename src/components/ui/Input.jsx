export default function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3.5 text-sm text-neutral-100 placeholder:text-neutral-500 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/40 transition ${className}`}
      {...props}
    />
  )
}
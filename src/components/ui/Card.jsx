export default function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-3xl bg-white/[0.04] border border-white/10 backdrop-blur-xl shadow-2xl shadow-black/40 ${className}`}
    >
      {children}
    </div>
  )
}
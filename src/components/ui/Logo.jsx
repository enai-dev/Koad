import { Link } from 'react-router-dom'

export default function Logo({ withText = true, size = 40, to = '/' }) {
  const content = (
    <div className="flex items-center gap-3">
      <img
        src="/icons/icon-192.png"
        alt="Koad"
        style={{ width: size, height: size }}
        className="rounded-2xl shadow-lg shadow-indigo-500/20"
      />
      {withText && (
        <span className="font-display text-2xl font-semibold tracking-tight text-white">
          koad
        </span>
      )}
    </div>
  )
  if (!to) return content
  return <Link to={to}>{content}</Link>
}
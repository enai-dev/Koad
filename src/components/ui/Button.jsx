import { motion } from 'framer-motion'

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 font-medium text-sm transition-colors disabled:opacity-50 disabled:pointer-events-none'

  const variants = {
    primary:
      'bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-400 hover:to-violet-400',
    secondary:
      'bg-white/[0.06] text-neutral-100 border border-white/10 backdrop-blur-xl hover:bg-white/[0.1]',
    ghost:
      'text-neutral-300 hover:text-white hover:bg-white/[0.06]',
    danger:
      'bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25',
  }

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
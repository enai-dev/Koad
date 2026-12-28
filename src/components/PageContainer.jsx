export default function PageContainer({ children, className = '' }) {
  return (
    <div className="w-full min-h-screen flex justify-center">
      <div className={`w-full max-w-md px-6 py-10 pb-20 ${className}`}>
        {children}
      </div>
    </div>
  )
}
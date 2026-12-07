import { motion } from 'framer-motion'
import { useLocation, Outlet } from 'react-router-dom'

export function PageTransition() {
  const location = useLocation()

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
    >
      <Outlet />
    </motion.div>
  )
}

import '../styles/globals.css'
import Layout from '../components/layout'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '../context/auth'
import { AppProvider } from '../context/app'
import { AnimatePresence, motion } from 'framer-motion'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import { useAuth } from '../context/auth'

export default function App({ Component, pageProps }) {
  const router = useRouter()
  function AuthGate({ children }){
    const { isAuthenticated, initializing } = useAuth()
    useEffect(() => {
      const publicPaths = ['/login']
      if (!initializing && !isAuthenticated && !publicPaths.includes(router.pathname)) {
        router.replace('/login')
      }
    }, [isAuthenticated, initializing, router.pathname])
    return children
  }
  return (
    <AuthProvider>
      <AppProvider>
        <Layout>
          <AuthGate>
            <AnimatePresence mode="wait">
              <motion.div
                key={router.asPath}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                <Component {...pageProps} />
              </motion.div>
            </AnimatePresence>
          </AuthGate>
        </Layout>
        <Toaster position="bottom-right" toastOptions={{ duration: 3200, className: 'toast-pop' }} />
      </AppProvider>
    </AuthProvider>
  )
}

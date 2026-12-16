import { Suspense, useLayoutEffect, useRef } from 'react'
import { BrowserRouter, HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Header, Footer, FloatingActions } from './components/Layout'
import { ScrollProgress, useGlobalRipple } from './components/Cinematic'
import Intro from './components/Intro'
import { pageVariants } from './lib/pageTransitions'
import { useSmoothScroll, scrollToTop } from './lib/smooth'

import Home from './pages/Home'
import * as P from './pages/Pages'

const Router = (
  import.meta.env.MODE === 'single' ||
  import.meta.env.MODE === 'preview'
) ? HashRouter : BrowserRouter

/* Lightweight route fallback */
function Loader() {
  return (
    <div
      className="grid min-h-screen place-items-center bg-jl-black"
      role="status"
      aria-label="Loading page"
    >
      <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
        <div className="loader-bar h-full w-1/3 bg-jl-yellow" />
      </div>
    </div>
  )
}

function Shell() {
  const loc = useLocation()
  const reduced = useReducedMotion()
  const stage = useRef(null)

  useLayoutEffect(() => {
    const el = stage.current

    if (!el || reduced) return

    el.style.setProperty(
      'perspective-origin',
      `50% ${window.scrollY + window.innerHeight / 2}px`
    )

    el.classList.add('is-moving')

    const t = setTimeout(
      () => el.classList.remove('is-moving'),
      850
    )

    return () => clearTimeout(t)
  }, [loc.pathname, reduced])

  useGlobalRipple()
  useSmoothScroll()

  return (
    <>
      <Intro />

      <ScrollProgress />

      <Header />

      <div ref={stage} className="page-stage">

        <AnimatePresence
          initial={false}
          mode="wait"
          custom={{
            y: window.scrollY,
            h: window.innerHeight
          }}
          onExitComplete={() => {
            scrollToTop()

            stage.current?.style.setProperty(
              'perspective-origin',
              `50% ${window.innerHeight / 2}px`
            )
          }}
        >

          <motion.main
            id="main"
            tabIndex={-1}
            key={loc.pathname}
            variants={pageVariants(loc.pathname, reduced)}
            initial="initial"
            animate="enter"
            exit="exit"
            onAnimationComplete={(d) => {
              if (d === 'enter')
                stage.current?.classList.remove('is-moving')
            }}
            className="outline-none"
          >

            <Suspense fallback={<Loader />}>

              <Routes location={loc}>

                <Route
                  path="/"
                  element={<Home />}
                />

                <Route
                  path="/products"
                  element={<P.Products />}
                />

                <Route
                  path="/products/:slug"
                  element={<P.ProductDetail />}
                />

                <Route
                  path="/lorry-delivery"
                  element={<P.LorryDelivery />}
                />

                <Route
                  path="/prices"
                  element={<P.Prices />}
                />

                <Route
                  path="/services"
                  element={<P.Services />}
                />

                <Route
                  path="/delivery-areas"
                  element={<P.DeliveryAreas />}
                />

                <Route
                  path="/about"
                  element={<P.About />}
                />

                <Route
                  path="/reviews-faq"
                  element={<P.ReviewsFaq />}
                />

                <Route
                  path="/contact"
                  element={<P.Contact />}
                />

                <Route
                  path="*"
                  element={<P.NotFound />}
                />

              </Routes>

            </Suspense>

          </motion.main>

        </AnimatePresence>

      </div>

      <Footer />

      <FloatingActions />

    </>
  )
}

export default function App() {
  return (
    <Router>
      <Shell />
    </Router>
  )
}
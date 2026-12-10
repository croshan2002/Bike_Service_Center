import { useCallback, useEffect, useState } from 'react'
import Nav from './components/Nav'
import Bench from './components/Bench'
import Garage from './components/Garage'
import Services from './components/Services'
import Estimator from './components/Estimator'
import Visit from './components/Visit'
import Faq from './components/Faq'
import Footer from './components/Footer'
import { initSmoothScroll } from './lib/smooth'

const readTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
const THEME_COLOUR = { light: '#eeeeea', dark: '#131518' }

export default function App() {
  const [theme, setTheme] = useState('light')
  const [mounted, setMounted] = useState(false)
  const [fitted, setFitted] = useState([])
  const [band, setBand] = useState('small')

  useEffect(() => {
    setTheme(readTheme())
    setMounted(true)
    return initSmoothScroll()
  }, [])

  const fit = useCallback((id) => setFitted((l) => (l.includes(id) ? l : [...l, id])), [])
  const reset = useCallback(() => setFitted([]), [])

  const toggleTheme = () => {
    const next = readTheme() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('spanner-theme', next)
    } catch {
      /* private mode */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOUR[next])
    setTheme(next)
  }

  return (
    <>
      <Nav onToggleTheme={toggleTheme} theme={mounted ? theme : null} />
      <main id="main">
        <Bench theme={theme} mounted={mounted} fitted={fitted} fit={fit} reset={reset} />
        <Garage band={band} />
        <Services band={band} setBand={setBand} fitted={fitted} />
        <Estimator band={band} setBand={setBand} />
        <Visit />
        <Faq />
      </main>
      <Footer />
    </>
  )
}

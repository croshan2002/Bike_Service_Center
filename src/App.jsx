import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Garage from './components/Garage'
import GarageVideo from './components/GarageVideo'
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
  const [band, setBand] = useState('small')

  useEffect(() => {
    setTheme(readTheme())
    setMounted(true)
    return initSmoothScroll()
  }, [])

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
        <Hero />
        <Garage band={band} />
        <GarageVideo />
        <Services band={band} setBand={setBand} />
        <Estimator band={band} setBand={setBand} />
        <Visit />
        <Faq />
      </main>
      <Footer />
    </>
  )
}

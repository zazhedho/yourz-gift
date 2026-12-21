import { Link, Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Footer from './Footer'

const PublicShell = () => {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="app-shell">
      <header className={`app-shell__header ${scrolled ? 'header-capsule' : ''}`}>
        <Link className="brand-logo" to="/">
          <span className="brand-logo__mark"><img alt="Yourz Gift" src="/logo-nobg.png" /></span>
          <span className="brand-logo__text">Yourz <span>Gift</span></span>
        </Link>
        <div className="app-shell__actions">
          <Link to="/register" className="public-cta-button sticker-button sticker-button--pink">
            Create your list
          </Link>
        </div>
      </header>
      <main className="app-shell__main app-shell__main--public">
        <Outlet />
      </main>
      <Footer />

    </div>
  )
}

export default PublicShell

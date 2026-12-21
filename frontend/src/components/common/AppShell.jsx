import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Lightbulb,
  LogOut,
  Menu,
  MonitorSmartphone,
  Plus,
  Search,
  ShoppingBag,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

import useAuth from '../../hooks/useAuth'
import Footer from './Footer'

const AppShell = () => {
  const auth = useAuth()
  const navigate = useNavigate()
  const menuRef = useRef(null)
  const navRef = useRef(null)
  const searchRef = useRef(null)
  const [navMenu, setNavMenu] = useState('')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const userInitial = (auth.user?.name || auth.user?.email || 'Y').charAt(0).toUpperCase()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!navMenu) return undefined
    const close = (event) => {
      if (event.key === 'Escape' || !navRef.current?.contains(event.target)) setNavMenu('')
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [navMenu])

  useEffect(() => {
    if (!mobileNavOpen) return undefined
    const close = (event) => {
      if (event.key === 'Escape' || (!navRef.current?.contains(event.target) && !event.target.closest('.mobile-nav-toggle'))) {
        setMobileNavOpen(false)
        setNavMenu('')
      }
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [mobileNavOpen])

  useEffect(() => {
    if (!profileOpen) return undefined
    const close = (event) => {
      if (event.key === 'Escape' || !menuRef.current?.contains(event.target)) setProfileOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [profileOpen])

  useEffect(() => {
    if (!searchOpen) return undefined
    const close = (event) => {
      if (event.key === 'Escape' || !searchRef.current?.contains(event.target)) setSearchOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [searchOpen])

  const handleLogout = async () => {
    await auth.logout()
    navigate('/login', { replace: true })
  }

  const submitSearch = (event) => {
    event.preventDefault()
    const query = searchQuery.trim()
    setSearchOpen(false)
    navigate(query ? `/lists?search=${encodeURIComponent(query)}` : '/lists')
  }

  const openNav = (menu) => {
    setSearchOpen(false)
    setProfileOpen(false)
    setMobileNavOpen(true)
    setNavMenu((current) => (current === menu ? '' : menu))
  }

  const closeNav = () => {
    setNavMenu('')
    setMobileNavOpen(false)
  }

  const navSections = {
    lists: [
      { icon: ClipboardList, title: 'Your lists', description: 'See your lists in one place', to: '/lists', tone: 'green' },
      { icon: UsersRound, title: 'Shared lists', description: 'See lists your friends have shared', to: '/lists?friends=1', tone: 'blue' },
      { icon: UserRound, title: 'Friends', description: 'Manage friend requests and connections', to: '/friends', tone: 'blue' },
      { icon: Lightbulb, title: 'Gift ideas', description: 'Save ideas for later', disabled: true, tone: 'amber' },
      { divider: true },
      { icon: Plus, title: 'Create a list', description: 'Start a list for a special moment', to: '/lists/new', tone: 'pink' },
    ],
    gifts: [
      { icon: ShoppingBag, title: 'Shopping list', description: "Gifts you've reserved to buy", disabled: true, tone: 'green' },
      { icon: Check, title: 'Received', description: 'Gifts marked as received', to: '/gifts/received', tone: 'blue' },
    ],
  }

  const renderDropdown = (items) => (
    <div className="nav-dropdown" role="menu">
      {items.map((item, index) => {
        if (item.divider) return <div className="nav-dropdown__divider" key={`divider-${index}`} />
        const Icon = item.icon
        const content = (
          <>
            <span className={`nav-dropdown__icon nav-dropdown__icon--${item.tone}`}><Icon size={20} /></span>
            <span>
              <strong>{item.title}</strong>
              <small>{item.description}</small>
            </span>
          </>
        )
        if (item.disabled) {
          return (
            <button className="nav-dropdown__item is-disabled" disabled key={item.title} role="menuitem" type="button">
              {content}
            </button>
          )
        }
        return (
          <Link className="nav-dropdown__item" key={item.title} onClick={closeNav} role="menuitem" to={item.to}>
            {content}
          </Link>
        )
      })}
    </div>
  )

  return (
    <div className="app-shell">
      <header className={`app-shell__header ${scrolled ? 'header-capsule' : ''}`}>
        <Link className="brand-logo" to="/lists">
          <span className="brand-logo__mark"><img alt="Yourz Gift" src="/logo-nobg.png" /></span>
          <span className="brand-logo__text">Yourz <span>Gift</span></span>
        </Link>
        <button
          aria-expanded={mobileNavOpen}
          aria-label="Open navigation"
          className="mobile-nav-toggle"
          onClick={() => {
            setSearchOpen(false)
            setProfileOpen(false)
            setMobileNavOpen((open) => !open)
            setNavMenu('')
          }}
          type="button"
        >
          <Menu size={22} />
        </button>
        <nav className={`app-shell__nav ${mobileNavOpen ? 'is-mobile-open' : ''}`} ref={navRef}>
          <div className="nav-menu">
            <button aria-expanded={navMenu === 'lists'} className={`nav-trigger ${navMenu === 'lists' ? 'is-active' : ''}`} onClick={() => openNav('lists')} type="button">
              Lists {navMenu === 'lists' ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
            </button>
            {navMenu === 'lists' ? renderDropdown(navSections.lists) : null}
          </div>
          <div className="nav-menu">
            <button aria-expanded={navMenu === 'gifts'} className={`nav-trigger ${navMenu === 'gifts' ? 'is-active' : ''}`} onClick={() => openNav('gifts')} type="button">
              Gifts {navMenu === 'gifts' ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
            </button>
            {navMenu === 'gifts' ? renderDropdown(navSections.gifts) : null}
          </div>
        </nav>
        <div className="app-shell__actions">
          <div className="header-search" ref={searchRef}>
            <button
              aria-expanded={searchOpen}
              aria-label="Search"
              className="icon-button"
              onClick={() => setSearchOpen((open) => !open)}
              type="button"
            >
              <Search size={22} />
            </button>
            {searchOpen ? (
              <form className="header-search__panel" onSubmit={submitSearch}>
                <Search size={17} />
                <input
                  autoFocus
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search lists"
                  value={searchQuery}
                />
                <button type="submit">Search</button>
              </form>
            ) : null}
          </div>
          <div className="quick-create">
            <Link
              aria-label="Create"
              className="icon-button"
              onClick={() => {
                setNavMenu('')
                setProfileOpen(false)
              }}
              to="/lists/new"
            >
              <Plus size={23} />
            </Link>
          </div>
          <div className="profile-menu" ref={menuRef}>
            <button
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              aria-label="Open profile menu"
              className="profile-button"
              onClick={() => setProfileOpen((open) => !open)}
              type="button"
            >
              {auth.user?.avatar_url ? <img alt="" src={auth.user.avatar_url} /> : <span>{userInitial}</span>}
              {profileOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {profileOpen ? (
              <div className="profile-menu__panel" role="menu">
                <Link className="profile-menu__identity" onClick={() => setProfileOpen(false)} role="menuitem" to="/profile">
                  {auth.user?.avatar_url ? <img alt="" src={auth.user.avatar_url} /> : <span>{userInitial}</span>}
                  <div>
                    <strong>{auth.user?.name || 'You'}</strong>
                    <small>View profile</small>
                  </div>
                </Link>
                <Link onClick={() => setProfileOpen(false)} role="menuitem" to="/friends">
                  <UsersRound size={17} /> Friends
                </Link>
                <Link onClick={() => setProfileOpen(false)} role="menuitem" to="/gifts/received">
                  <Check size={17} /> Received
                </Link>
                <Link onClick={() => setProfileOpen(false)} role="menuitem" to="/sessions">
                  <MonitorSmartphone size={17} /> Sessions
                </Link>
                <button onClick={handleLogout} role="menuitem" type="button">
                  <LogOut size={17} /> Logout
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>
      <main className="app-shell__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default AppShell

import { Link, Navigate } from 'react-router-dom'
import { ArrowUpRight, Sparkles } from 'lucide-react'

import Footer from '../../components/common/Footer'
import FloatingStickers from '../../components/common/FloatingStickers'
import useAuth from '../../hooks/useAuth'

const Landing = () => {
  const { user } = useAuth()

  if (user) return <Navigate replace to="/lists" />

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-header-inner">
          <Link className="brand-logo" to="/" aria-label="Yourz Gift home">
            <span className="brand-logo__mark"><img alt="" src="/logo-nobg.png" /></span>
            <span className="brand-logo__text">Yourz <span>Gift</span></span>
          </Link>
          <nav aria-label="Account" className="landing-nav">
            <Link className="nav-login" to="/login">Sign in</Link>
            <Link className="nav-register sticker-button sticker-button--pink" to="/register">Get started <ArrowUpRight size={17} /></Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <FloatingStickers variant="landing" />
          <div className="landing-hero__inner">
            <div className="landing-hero__copy">
              <h1>Make a wish list that feels like you.</h1>
              <p>Add the gifts you love, share one link, and let friends and family choose what’s still available.</p>
              <Link className="sticker-button sticker-button--pink landing-hero__cta" to="/register">
                Create your list <ArrowUpRight size={20} />
              </Link>
              <p className="landing-hero__note">Guests can reserve a gift without signing up.</p>
            </div>

            <div aria-label="Sample gift stickers" className="landing-sheet">
              <article className="landing-sticker landing-sticker--moon">
                <span className="landing-sticker__art">
                  <svg aria-hidden="true" viewBox="0 0 100 100">
                    <defs><linearGradient id="moon-gloss" x1="0" x2="1" y1="1" y2="0"><stop offset="25%" stopColor="var(--color-white)" stopOpacity="0" /><stop offset="45%" stopColor="var(--color-white)" stopOpacity=".55" /><stop offset="57%" stopColor="var(--color-white)" stopOpacity=".04" /><stop offset="76%" stopColor="var(--color-white)" stopOpacity="0" /></linearGradient></defs>
                    <path d="M72 10C43 10 21 32 21 60c0 26 21 46 47 44 8 0 15-2 22-6-25-1-44-21-44-46 0-19 11-35 27-42Z" fill="var(--color-lilac)" stroke="var(--color-white)" strokeLinejoin="round" strokeWidth="10" />
                    <path d="M72 10C43 10 21 32 21 60c0 26 21 46 47 44 8 0 15-2 22-6-25-1-44-21-44-46 0-19 11-35 27-42Z" fill="url(#moon-gloss)" />
                  </svg>
                </span>
                <div className="landing-sticker__name">Moon night light</div>
                <div className="sticker-labels"><span>IDR 125.000</span><span>Qty 1</span><span>Priority 1</span></div>
              </article>
              <div className="landing-sticker-wrap landing-sticker-wrap--book">
                <article className="landing-sticker landing-sticker--book">
                  <span className="landing-sticker__art">
                    <svg aria-hidden="true" viewBox="0 0 100 100">
                      <defs><linearGradient id="book-gloss" x1="0" x2="1" y1="1" y2="0"><stop offset="25%" stopColor="var(--color-white)" stopOpacity="0" /><stop offset="45%" stopColor="var(--color-white)" stopOpacity=".55" /><stop offset="57%" stopColor="var(--color-white)" stopOpacity=".04" /><stop offset="76%" stopColor="var(--color-white)" stopOpacity="0" /></linearGradient></defs>
                      <path d="M9 19c17-7 30-4 41 5 11-9 24-12 41-5v63c-17-7-30-4-41 6-11-10-24-13-41-6Z" fill="var(--color-blush)" stroke="var(--color-white)" strokeLinejoin="round" strokeWidth="10" />
                      <path d="M9 19c17-7 30-4 41 5 11-9 24-12 41-5v63c-17-7-30-4-41 6-11-10-24-13-41-6Z" fill="url(#book-gloss)" />
                      <path d="M50 24v59M19 33c10-3 18-2 24 2m-24 9c10-3 18-2 24 2m38-13c-10-3-18-2-24 2m24 9c-10-3-18-2-24 2" fill="none" stroke="var(--color-violet)" strokeLinecap="round" strokeWidth="4" />
                    </svg>
                  </span>
                  <div className="landing-sticker__name">Bedtime story set</div>
                  <div className="sticker-labels"><span>IDR 245.000</span><span>Qty 1</span><span>Priority 2</span></div>
                </article>
                <span aria-hidden="true" className="landing-sticker__flap" />
              </div>
              <article className="landing-sticker landing-sticker--keepsake">
                <span className="landing-sticker__art">
                  <svg aria-hidden="true" viewBox="0 0 100 100">
                    <defs><linearGradient id="heart-gloss" x1="0" x2="1" y1="1" y2="0"><stop offset="25%" stopColor="var(--color-white)" stopOpacity="0" /><stop offset="45%" stopColor="var(--color-white)" stopOpacity=".55" /><stop offset="57%" stopColor="var(--color-white)" stopOpacity=".04" /><stop offset="76%" stopColor="var(--color-white)" stopOpacity="0" /></linearGradient></defs>
                    <path d="M50 88 15 55C-4 36 10 12 30 15c10 1 16 8 20 16 4-8 10-15 20-16 20-3 34 21 15 40Z" fill="var(--color-butter)" stroke="var(--color-white)" strokeLinejoin="round" strokeWidth="10" />
                    <path d="M50 88 15 55C-4 36 10 12 30 15c10 1 16 8 20 16 4-8 10-15 20-16 20-3 34 21 15 40Z" fill="url(#heart-gloss)" />
                  </svg>
                </span>
                <div className="landing-sticker__name">Tiny keepsake box</div>
                <div className="sticker-labels"><span>IDR 180.000</span><span>Qty 1</span><span>Priority 3</span></div>
              </article>
              <article className="landing-sticker landing-sticker--ghost">
                <span className="landing-sticker__art">
                  <svg aria-hidden="true" viewBox="0 0 100 100">
                    <path d="M20 43h60v39H20zM13 29h74v18H13zM50 29v53M50 29c-17 2-24-5-20-13 5-8 19-2 20 13Zm0 0c17 2 24-5 20-13-5-8-19-2-20 13Z" fill="none" stroke="var(--color-white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" />
                  </svg>
                </span>
                <div className="landing-sticker__name">Soft knit blanket</div>
                <div className="landing-sticker__reserved"><Sparkles size={13} /> Reserved by a friend</div>
              </article>
              <span className="landing-sheet__caption">A sample list, made for imagining.</span>
            </div>
          </div>
          <div className="landing-hero__edge" aria-hidden="true" />
        </section>

        <section className="landing-story">
          <div className="landing-story__intro">
            <h2>Nobody buys the same gift twice.</h2>
            <p>Friends can see what’s still available and what someone has already chosen.</p>
          </div>
          <div aria-label="How Yourz Gift works" className="landing-story__strip">
            <article className="landing-story__sticker landing-story__sticker--waiting">
              <svg aria-hidden="true" className="landing-story__art" viewBox="0 0 100 100">
                <path d="M72 10C43 10 21 32 21 60c0 26 21 46 47 44 8 0 15-2 22-6-25-1-44-21-44-46 0-19 11-35 27-42Z" fill="var(--color-lilac)" stroke="var(--color-white)" strokeLinejoin="round" strokeWidth="8" />
              </svg>
              <strong>Moon night light</strong>
              <span className="landing-story__status">Still waiting</span>
              <p>For softer bedtimes.</p>
            </article>
            <div className="landing-story__peel-wrap">
              <article className="landing-story__sticker landing-story__sticker--peel">
                <svg aria-hidden="true" className="landing-story__art" viewBox="0 0 100 100">
                  <path d="M9 19c17-7 30-4 41 5 11-9 24-12 41-5v63c-17-7-30-4-41 6-11-10-24-13-41-6Z" fill="var(--color-blush)" stroke="var(--color-white)" strokeLinejoin="round" strokeWidth="8" />
                  <path d="M50 24v59M19 33c10-3 18-2 24 2m-24 9c10-3 18-2 24 2m38-13c-10-3-18-2-24 2m24 9c-10-3-18-2-24 2" fill="none" stroke="var(--color-violet)" strokeLinecap="round" strokeWidth="4" />
                </svg>
                <strong>Bedtime story set</strong>
                <span className="landing-story__status">See what’s taken</span>
                <p>One more story before lights out.</p>
              </article>
              <span aria-hidden="true" className="landing-story__flap" />
            </div>
            <article className="landing-story__sticker landing-story__sticker--ghost">
              <svg aria-hidden="true" className="landing-story__art" viewBox="0 0 100 100">
                <path d="M20 43h60v39H20zM13 29h74v18H13zM50 29v53M50 29c-17 2-24-5-20-13 5-8 19-2 20 13Zm0 0c17 2 24-5 20-13-5-8-19-2-20 13Z" fill="none" stroke="var(--color-white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" />
              </svg>
              <strong>Soft cotton blanket</strong>
              <span className="landing-story__status">Reserved by Dina</span>
              <p>For chilly morning cuddles.</p>
            </article>
          </div>
        </section>

        <section className="landing-last-call">
          <div>
            <h2>Ready to make your list?</h2>
            <p>Add the gifts you love, then share the list with friends and family.</p>
          </div>
          <Link className="sticker-button sticker-button--pink" to="/register">Create your list <ArrowUpRight size={18} /></Link>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default Landing

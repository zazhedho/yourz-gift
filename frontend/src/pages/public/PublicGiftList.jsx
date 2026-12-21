import { ExternalLink, Gift, CheckCircle2, ShoppingBag, Package, PackageX, RotateCw, Search, X, Globe } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams } from 'react-router-dom'

import Button from '../../components/common/Button'
import FloatingStickers from '../../components/common/FloatingStickers'
import Loading from '../../components/common/Loading'
import ScrollUpButton from '../../components/common/ScrollUpButton'
import giftService from '../../services/giftService'
import { getListData, getResponseData } from '../../services/api'
import { flattenDescription, formatOccasion } from '../../utils/giftDisplay'
import ReservationForm from './ReservationForm'
import ShippingModal from '../giftlists/ShippingModal'
import { cssUrl } from '../../utils/cssUrl'

const formatPrice = (item) => {
  if (item.price === null || item.price === undefined) return ''
  return `${item.currency || 'IDR'} ${Number(item.price).toLocaleString('id-ID')}`
}

const shouldShowReadMore = (value) => {
  const text = String(value || '').trim()
  return text.length > 180 || text.split(/\r?\n/).length > 3
}

const remainingQuantity = (item) => Number(item.quantity_remaining ?? item.quantity ?? 0)

const isItemAvailable = (item) => item.can_reserve !== false && remainingQuantity(item) > 0

const isItemFullyReserved = (item) => remainingQuantity(item) === 0 && Number(item.quantity ?? 1) > 0

const stickerFills = ['var(--color-lilac)', 'var(--color-blush)', 'var(--color-butter)']

const stickerFillFor = (item, index) => {
  const priority = Number(item.priority)
  return stickerFills[(Number.isFinite(priority) ? Math.abs(priority) : index) % stickerFills.length]
}

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const sourceHost = (url) => {
  if (!url) return null
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return null
  }
}

const PublicGiftList = () => {
  const { code } = useParams()
  const [list, setList] = useState(null)
  const [items, setItems] = useState([])
  const [selectedItem, setSelectedItem] = useState(null)
  const [peelingItemId, setPeelingItemId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showDescription, setShowDescription] = useState(false)
  const [showShipping, setShowShipping] = useState(false)

  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('preferred')

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    setError('')
    try {
      const [listResponse, itemResponse] = await Promise.all([
        giftService.getPublicList(code),
        giftService.listPublicItems(code),
      ])
      setList(getResponseData(listResponse))
      setItems(getListData(itemResponse))
    } catch (err) {
      setError(err?.response?.status === 404 ? 'not-found' : 'load-failed')
    } finally {
      setLoading(false)
    }
  }, [code])

  useEffect(() => {
    load()
  }, [load])

  const reserved = async (quantity) => {
    const reservedItem = selectedItem
    const reservedId = reservedItem?.id
    const remaining = reservedItem ? Math.max(remainingQuantity(reservedItem) - quantity, 0) : 0
    const becomesFullyReserved = Boolean(reservedItem && isItemFullyReserved({ ...reservedItem, quantity_remaining: remaining }))
    const animatePeel = becomesFullyReserved && !prefersReducedMotion()
    if (reservedId) {
      setPeelingItemId(animatePeel ? reservedId : '')
      setItems((current) => current.map((item) => item.id === reservedId
        ? { ...item, quantity_remaining: remaining, can_reserve: remaining > 0 }
        : item))
    }
    setSelectedItem(null)
    setNotice('Gift reserved. Thank you.')
    setTimeout(() => setNotice(''), 3000)
    if (animatePeel) await new Promise((resolve) => window.setTimeout(resolve, 400))
    setPeelingItemId('')
    await load({ silent: true })
  }

  if (loading) return <Loading label="Loading gift list" />
  if (error || !list) return (
    <div className="public-error">
      <div className="public-error__card">
        <div className="public-error__icon"><PackageX size={38} /></div>
        <h2>{error === 'not-found' ? 'List not found' : 'This list couldn’t be loaded'}</h2>
        <p>{error === 'not-found' ? 'We couldn’t find this gift list. The link may be out of date, or the owner may have removed it.' : 'We couldn’t load this gift list. Check your connection, then try again.'}</p>
        {error === 'not-found' ? (
          <Link className="button button--primary" to="/">Go to Yourz Gift</Link>
        ) : (
          <button className="button button--primary" onClick={load} type="button">
            <RotateCw size={16} /> Try again
          </button>
        )}
      </div>
    </div>
  )

  const searchTerm = search.trim().toLowerCase()
  const filteredItems = items
    .filter((item) => {
      if (!searchTerm) return true
      return item.name?.toLowerCase().includes(searchTerm) || item.description?.toLowerCase().includes(searchTerm)
    })
    .sort((a, b) => {
      const availabilityOrder = Number(isItemAvailable(b)) - Number(isItemAvailable(a))
      if (availabilityOrder !== 0) return availabilityOrder
      if (sortBy === 'price-asc') return Number(a.price || 0) - Number(b.price || 0)
      if (sortBy === 'price-desc') return Number(b.price || 0) - Number(a.price || 0)
      if (sortBy === 'newest') return new Date(b.created_at || 0) - new Date(a.created_at || 0)
      if (sortBy === 'name') return String(a.name || '').localeCompare(String(b.name || ''))
      return Number(a.priority || 0) - Number(b.priority || 0)
    })

  const availableItems = items.filter(isItemAvailable).length
  const fullyReservedItems = items.filter(isItemFullyReserved).length
  const showReadMore = shouldShowReadMore(list.description)

  return (
    <>
      <div className="gift-detail-hero gift-detail-hero--public">
        {list.cover_image_url ? (
          <div className="gift-detail-hero__bg" style={{ backgroundImage: cssUrl(list.cover_image_url) }} />
        ) : null}
        <FloatingStickers variant="hero" />
        <div className="gift-detail-hero__content">
          <div className="gift-detail-hero__copy">
            <h1>{list.title}</h1>
            <span className="gift-detail-hero__meta">
              <span>{formatOccasion(list.occasion_type)}</span>
              {list.owner_name ? <span className="gift-detail-hero__owner">by {list.owner_name}</span> : null}
            </span>
            <p>{flattenDescription(list.description) || 'Choose something you’d love to give, then reserve it for the person you’re celebrating.'}</p>
            {showReadMore ? (
              <button className="gift-detail-description-button" onClick={() => setShowDescription(true)} type="button">
                Read more
              </button>
            ) : null}
          </div>
          <div className="gift-detail-hero__media">
            {list.cover_image_url ? <img alt="" src={list.cover_image_url} /> : <Gift size={64} />}
          </div>
        </div>
        <div className="gift-detail-hero__wave">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path fill="currentColor" d="M0,82 C220,108 420,108 650,90 C890,72 1055,68 1240,74 C1330,77 1395,82 1440,78 L1440,120 L0,120 Z"></path>
          </svg>
        </div>
      </div>

      <section className="gift-detail-page gift-detail-page--public">
        <p className="gift-detail-summary">
          {fullyReservedItems} of {items.length} {items.length === 1 ? 'gift' : 'gifts'} reserved · {availableItems} still available
        </p>

        <div className="gift-detail-controls">
          <label>
            Search
            <div className="gift-detail-search">
              <Search size={18} color="var(--color-muted)" />
              <input 
                placeholder="E.g. bunny toy" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </label>

          <label>
            Sort by
            <select 
              className="gift-detail-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="preferred">Preferred</option>
              <option value="price-asc">Price (Low to High)</option>
              <option value="price-desc">Price (High to Low)</option>
              <option value="newest">Newest</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </label>
          <button className="gift-detail-shipping" onClick={() => setShowShipping(true)} type="button">Shipping details</button>
        </div>

        {notice ? (
          <div className="gift-detail-notice">
            <CheckCircle2 size={18} color="var(--color-pink)" /> <strong>{notice}</strong>
          </div>
        ) : null}

        {filteredItems.length === 0 ? (
          <div className="gift-detail-empty">
            <Package size={48} color="var(--color-muted)" />
            <h2>{searchTerm ? 'No gifts match your search' : 'No gifts yet'}</h2>
            <p>{searchTerm ? 'Try a different search term.' : 'The owner hasn’t added any gifts to this list yet.'}</p>
          </div>
        ) : (
          <div className="gift-detail-items">
            {filteredItems.map((item, index) => {
              const remaining = remainingQuantity(item)
              const canReserve = isItemAvailable(item)
              const fullyReserved = isItemFullyReserved(item)
              const host = sourceHost(item.product_url)
              
              return (
                <div className={`gift-detail-item gift-detail-item--public ${fullyReserved ? 'gift-detail-item--reserved' : ''}`} key={item.id} style={{ '--gift-sticker-fill': stickerFillFor(item, index) }}>
                  <div className={`gift-detail-item__status${remaining === 1 ? ' gift-detail-item__status--last-one' : ''}`}>
                    <div className="gift-detail-item__source">
                      {host ? <><Globe size={12} /><a href={item.product_url} rel="noreferrer" target="_blank">{host}</a></> : <><Package size={12} /> manual item</>}
                      {item.product_url ? <a className="gift-detail-online" href={item.product_url} rel="noreferrer" target="_blank">View online <ExternalLink size={13} /></a> : null}
                    </div>
                    <span className="gift-detail-item__status-text">
                      {canReserve ? `${remaining} left` : fullyReserved ? 'Fully reserved' : 'Unavailable'}
                    </span>
                  </div>

                  <div className="gift-detail-item__body">
                    <div className="gift-detail-item__main">
                      <div className="gift-detail-item__image">
                        {item.image_url ? (
                          <img alt={item.name} src={item.image_url} />
                        ) : (
                          <Package size={24} color="var(--color-muted)" />
                        )}
                      </div>
                      <div className="gift-detail-item__text">
                        <h2>{item.name}</h2>
                        <div className="sticker-labels sticker-labels--item">
                          {formatPrice(item) ? <span>{formatPrice(item)}</span> : null}
                          <span>Qty {item.quantity ?? 1}</span>
                          <span>Priority {Number(item.priority || 0) + 1}</span>
                        </div>
                        {item.description ? <p>{item.description}</p> : null}
                      </div>
                    </div>
                  </div>

                  <div className="gift-detail-item__footer">
                    <Button className="gift-detail-item__reserve button--primary"
                      disabled={!canReserve}
                      onClick={() => setSelectedItem(item)}
                    >
                      <ShoppingBag size={16} /> {canReserve ? 'Reserve' : fullyReserved ? 'Reserved' : 'Unavailable'}
                    </Button>
                  </div>
                  {peelingItemId === item.id ? (
                    <span
                      aria-hidden="true"
                      className="gift-detail-item__peel-layer"
                      onAnimationEnd={() => setPeelingItemId('')}
                    >{item.name}</span>
                  ) : null}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {selectedItem ? (
        <ReservationForm
          code={code}
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onReserved={reserved}
        />
      ) : null}

      <ScrollUpButton />

      {showShipping && (
        <ShippingModal note={list.shipping_note} onClose={() => setShowShipping(false)} />
      )}

      {showDescription && createPortal(
        <div className="dialog-backdrop dialog-backdrop--elevated" role="presentation">
          <div className="dialog gift-description-dialog" role="dialog" aria-modal="true" aria-label="Gift list description">
            <div className="gift-description-dialog__header">
              <div>
                <h2>{list.title}</h2>
              </div>
              <button aria-label="Close description" onClick={() => setShowDescription(false)} type="button">
                <X size={18} />
              </button>
            </div>
            <div className="gift-description-dialog__body">
              <p>{list.description}</p>
            </div>
            <div className="gift-description-dialog__footer">
              <button onClick={() => setShowDescription(false)} type="button">Close</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}

export default PublicGiftList

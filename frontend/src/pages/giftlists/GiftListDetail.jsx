import {
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Globe,
  Package,
  Search,
  Settings,
  Share2,
  X,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import Loading from '../../components/common/Loading'
import FloatingStickers from '../../components/common/FloatingStickers'
import RetryState from '../../components/common/RetryState'
import ScrollUpButton from '../../components/common/ScrollUpButton'
import giftService from '../../services/giftService'
import { getErrorMessage, getListData, getResponseData } from '../../services/api'
import { flattenDescription, formatOccasion } from '../../utils/giftDisplay'
import ShippingModal from './ShippingModal'
import ReservationsModal from './ReservationsModal'
import useAuth from '../../hooks/useAuth'
import { cssUrl } from '../../utils/cssUrl'

const publicUrl = (shareCode) => `${window.location.origin}/g/${shareCode}`

const formatPrice = (item) => {
  if (item.price === null || item.price === undefined) return ''
  return `${item.currency || 'IDR'} ${Number(item.price).toLocaleString('id-ID')}`
}

const sourceHost = (url) => {
  if (!url) return ''
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

const reservationQuantity = (reservations, itemId) =>
  reservations
    .filter((reservation) => reservation.item_id === itemId && reservation.status !== 'canceled')
    .reduce((total, reservation) => total + Number(reservation.quantity || 0), 0)

const isItemFullyReserved = (item, reservations) => {
  const reservedQuantity = reservationQuantity(reservations, item.id)
  return Number(item.quantity_remaining ?? Math.max(Number(item.quantity || 0) - reservedQuantity, 0)) === 0 && Number(item.quantity || reservedQuantity) > 0
}

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const shouldShowReadMore = (value) => {
  const text = String(value || '').trim()
  return text.length > 180 || text.split(/\r?\n/).length > 3
}

const GiftListDetail = () => {
  const auth = useAuth()
  const { listId } = useParams()
  const navigate = useNavigate()
  const hasLoadedRef = useRef(false)
  const [list, setList] = useState(null)
  const [items, setItems] = useState([])
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showDescription, setShowDescription] = useState(false)
  const [showShipping, setShowShipping] = useState(false)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('preferred')
  const [itemView, setItemView] = useState('active')
  const [expandedItemId, setExpandedItemId] = useState('')
  const [peelingItemIds, setPeelingItemIds] = useState([])
  const [cancelingReservationId, setCancelingReservationId] = useState('')
  const [releaseTarget, setReleaseTarget] = useState(null)

  const load = useCallback(async () => {
    if (!hasLoadedRef.current) setLoading(true)
    setError('')
    try {
      const [listResponse, itemResponse, reservationResponse] = await Promise.all([
        giftService.getList(listId),
        giftService.listItems(listId, itemView === 'archived' ? { archived: true } : undefined),
        giftService.listReservations(listId),
      ])
        const nextItems = getListData(itemResponse)
        const nextReservations = getListData(reservationResponse)
        setList(getResponseData(listResponse))
        setItems(nextItems)
        setReservations(nextReservations)

        if (itemView === 'active') {
          const storageKey = `yourz-gift:list:${listId}:fully-reserved`
          const fullyReservedIds = nextItems.filter((item) => isItemFullyReserved(item, nextReservations)).map((item) => String(item.id))
          let previousIds
          try {
            const storedIds = window.localStorage.getItem(storageKey)
            if (storedIds !== null) {
              const parsedIds = JSON.parse(storedIds)
              if (Array.isArray(parsedIds)) previousIds = parsedIds.map(String)
            }
            window.localStorage.setItem(storageKey, JSON.stringify(fullyReservedIds))
          } catch {
            previousIds = undefined
          }
          const newlyReservedIds = previousIds ? fullyReservedIds.filter((id) => !previousIds.includes(id)) : []
          setPeelingItemIds(prefersReducedMotion() ? [] : newlyReservedIds)
        } else {
          setPeelingItemIds([])
        }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load gift list detail'))
    } finally {
      hasLoadedRef.current = true
      setLoading(false)
    }
  }, [itemView, listId])

  useEffect(() => {
    load()
  }, [load])

  const copyLink = async () => {
    await navigator.clipboard.writeText(publicUrl(list.share_code))
    setNotice('Public link copied')
    setTimeout(() => setNotice(''), 3000)
  }

  const archiveItem = async (item) => {
    await giftService.updateItem(item.id, { is_archived: true })
    setNotice('Item archived')
    setTimeout(() => setNotice(''), 3000)
    await load()
  }

  const restoreItem = async (item) => {
    await giftService.updateItem(item.id, { is_archived: false })
    setNotice('Item restored')
    setTimeout(() => setNotice(''), 3000)
    await load()
  }

  const requestCancelReservation = (reservation) => {
    setReleaseTarget(reservation)
  }

  const cancelReservation = async (reservation, reason) => {
    setError('')
    setCancelingReservationId(reservation.id)
    try {
      await giftService.cancelReservation(reservation.id, { cancel_reason: reason })
      setNotice('Reservation released')
      setTimeout(() => setNotice(''), 3000)
      setReleaseTarget(null)
      await load()
    } catch (err) {
      setNotice(getErrorMessage(err, 'Failed to release reservation'))
      setTimeout(() => setNotice(''), 3000)
    } finally {
      setCancelingReservationId('')
    }
  }

  const reorderItem = async (itemId, direction) => {
    const currentIndex = items.findIndex((item) => item.id === itemId)
    const nextIndex = currentIndex + direction
    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= items.length) return

    const nextItems = [...items]
    const [moved] = nextItems.splice(currentIndex, 1)
    nextItems.splice(nextIndex, 0, moved)
    const payload = {
      items: nextItems.map((item, index) => ({ id: item.id, priority: index })),
    }

    setItems(nextItems.map((item, index) => ({ ...item, priority: index })))
    try {
      await giftService.reorderItems(listId, payload)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to reorder item'))
      await load()
    }
  }

  const editItem = (item) => {
    navigate(`/items/${item.id}/edit`, { state: { item, listId } })
  }

  const viewReservations = (itemId) => {
    setExpandedItemId(itemId)
  }

  const visibleItems = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const viewItems = itemView === 'archived'
      ? items.filter((item) => item.is_archived === true)
      : items.filter((item) => item.is_archived !== true)
    const filtered = keyword
      ? viewItems.filter((item) =>
          [item.name, item.description, sourceHost(item.product_url)]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(keyword)),
        )
      : viewItems

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price_asc') return Number(a.price || 0) - Number(b.price || 0)
      if (sortBy === 'price_desc') return Number(b.price || 0) - Number(a.price || 0)
      if (sortBy === 'newest') return new Date(b.created_at || 0) - new Date(a.created_at || 0)
      if (sortBy === 'name') return String(a.name).localeCompare(String(b.name))
      if (sortBy === 'reserved') return reservationQuantity(reservations, b.id) - reservationQuantity(reservations, a.id)
      return Number(a.priority || 0) - Number(b.priority || 0)
    })
  }, [itemView, items, reservations, search, sortBy])

  if (loading) return <Loading label="Loading gift list detail" />
  if (error || !list) {
    return (
      <>
        <div className="gift-detail-hero gift-detail-hero--owner">
          <FloatingStickers variant="hero" />
          <div className="gift-detail-hero__content">
            <div className="gift-detail-hero__copy">
              <h1>Your gift list</h1>
              <p>Review the list details and gifts you’ve added.</p>
            </div>
            <div className="gift-detail-hero__media"><Package size={64} /></div>
          </div>
        </div>
        <section className="gift-detail-page">
          <RetryState message={error || 'This gift list could not be found.'} onRetry={load} title="We couldn’t open this gift list" />
        </section>
      </>
    )
  }

  const summaryItems = items.filter((item) => item.is_active !== false && item.is_archived !== true)
  const availableItems = summaryItems.filter((item) => Number(item.quantity_remaining ?? item.quantity ?? 0) > 0).length
  const fullyReservedItems = summaryItems.filter((item) => isItemFullyReserved(item, reservations)).length
  const showReadMore = shouldShowReadMore(list.description)

  return (
    <>
      <div className="gift-detail-hero gift-detail-hero--owner">
        {list.cover_image_url ? (
          <div className="gift-detail-hero__bg" style={{ backgroundImage: cssUrl(list.cover_image_url) }} />
        ) : null}
        <FloatingStickers variant="hero" />
        <div className="gift-detail-hero__content">
          <div className="gift-detail-hero__copy">
            <h1>{list.title}</h1>
            <span className="gift-detail-hero__meta">{formatOccasion(list.occasion_type)}</span>
            <p>{flattenDescription(list.description) || 'Share this list so friends and family know what you’d love.'}</p>
            {showReadMore ? (
              <button className="gift-detail-description-button" onClick={() => setShowDescription(true)} type="button">
                Read more
              </button>
            ) : null}
            <div className="gift-detail-owner">
              <div className="gift-detail-owner__avatar">
                {auth.user?.avatar_url ? (
                  <img alt="" src={auth.user.avatar_url} />
                ) : (
                  String(auth.user?.name || auth.user?.email || 'Y').charAt(0).toUpperCase()
                )}
              </div>
              <span>Yours</span>
            </div>
          </div>
          <div className="gift-detail-hero__media">
            {list.cover_image_url ? <img alt="" src={list.cover_image_url} /> : <Package size={64} />}
          </div>
        </div>
        <div className="gift-detail-hero__wave">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path fill="currentColor" d="M0,82 C220,108 420,108 650,90 C890,72 1055,68 1240,74 C1330,77 1395,82 1440,78 L1440,120 L0,120 Z"></path>
          </svg>
        </div>
      </div>

      <section className="gift-detail-page gift-detail-page--owner">
        {itemView === 'active' ? (
          <p className="gift-detail-summary">
            {fullyReservedItems} of {summaryItems.length} {summaryItems.length === 1 ? 'gift' : 'gifts'} reserved · {availableItems} still available
          </p>
        ) : null}

      {notice ? createPortal(
        <div className="gift-detail-notice" role="alert">
          <CheckCircle2 size={18} /> {notice}
        </div>,
        document.body
      ) : null}

      <div className="gift-detail-controls">
        <div className="gift-detail-view-toggle" role="tablist" aria-label="Item view">
          <button className={itemView === 'active' ? 'is-active' : ''} onClick={() => setItemView('active')} type="button">Active</button>
          <button className={itemView === 'archived' ? 'is-active' : ''} onClick={() => setItemView('archived')} type="button">Archived</button>
        </div>
        <label>
          <span>Search</span>
          <div className="gift-detail-search">
            <Search size={16} />
            <input aria-label="Search" onChange={(event) => setSearch(event.target.value)} placeholder="E.g. bunny toy" value={search} />
          </div>
        </label>
        <label>
          <span>Sort by</span>
          <select aria-label="Sort by" className="gift-detail-sort" onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
            <option value="preferred">Preferred</option>
            <option value="newest">Newest</option>
            <option value="name">Name (A-Z)</option>
            <option value="reserved">Reserved first</option>
            <option value="price_asc">Price low to high</option>
            <option value="price_desc">Price high to low</option>
          </select>
        </label>
        <button className="gift-detail-shipping" onClick={() => setShowShipping(true)} type="button">Shipping details</button>
      </div>

      <div className="gift-detail-items">
        {visibleItems.length === 0 ? (
          <div className="gift-detail-empty">
            <Package size={32} />
            <h2>{search.trim() ? 'No items found' : itemView === 'archived' ? 'No archived items yet' : 'Ready for your first gift?'}</h2>
            <p>{search.trim()
              ? 'Try a different search term or clear your search.'
              : itemView === 'archived'
                ? 'Items you archive will appear here.'
                : 'Add the first gift to start building this list.'}</p>
            {itemView === 'active' ? <Link className="button button--primary" to={`/lists/${listId}/items/new`}>Add a gift</Link> : null}
          </div>
        ) : (
          visibleItems.map((item) => {
            const itemIndex = items.findIndex((currentItem) => currentItem.id === item.id)
            const fullyReserved = isItemFullyReserved(item, reservations)
            const availableQuantity = Math.max(Number(item.quantity_remaining ?? item.quantity ?? 0), 0)
            const reservedQuantity = reservationQuantity(reservations, item.id)
            const host = sourceHost(item.product_url)
            const isPeeling = peelingItemIds.includes(String(item.id))
            const status = item.is_archived
              ? 'Archived'
              : fullyReserved
                ? 'Fully reserved'
                : reservedQuantity
                  ? `${reservedQuantity} reserved · ${availableQuantity} left`
                  : `No reservations yet · ${availableQuantity} left`
            return (
              <article className={`gift-detail-item gift-detail-item--owner ${fullyReserved ? 'gift-detail-item--reserved' : ''}`} key={item.id}>
                <div className="gift-detail-item__status">
                  <span className={`gift-detail-item__status-text${availableQuantity === 1 && !fullyReserved ? ' gift-detail-item__status-text--last-one' : ''}`}>
                    {fullyReserved ? <CheckCircle2 size={13} /> : null}
                    {status}
                  </span>
                  {item.is_archived ? (
                    <button aria-label="Restore item" className="gift-detail-item__archive" onClick={() => restoreItem(item)} type="button"><CheckCircle2 size={14} /></button>
                  ) : (
                    <button aria-label="Archive item" className="gift-detail-item__archive" onClick={() => archiveItem(item)} type="button"><Archive size={14} /></button>
                  )}
                </div>

                <div className="gift-detail-item__body">
                  <div className="gift-detail-item__main">
                    <div className="gift-detail-item__image">
                      {item.image_url ? <img alt="" src={item.image_url} /> : <Package size={24} />}
                    </div>
                    <div className="gift-detail-item__text">
                      <h2>{item.name}</h2>
                      <div className="sticker-labels sticker-labels--item">
                        {formatPrice(item) ? <span>{formatPrice(item)}</span> : null}
                        <span>Qty {item.quantity ?? 1}</span>
                        <span>Priority {Number(item.priority || 0) + 1}</span>
                      </div>
                      {item.description ? <p>{item.description}</p> : null}
                      <div className="gift-detail-item__source">
                        {host ? <><Globe size={12} /><a href={item.product_url} rel="noreferrer" target="_blank">{host}</a></> : <><Package size={12} /> manual item</>}
                        {item.product_url ? <a className="gift-detail-online" href={item.product_url} rel="noreferrer" target="_blank">View online <ExternalLink size={13} /></a> : null}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="gift-detail-item__footer">
                  {!item.is_archived ? <div className="gift-detail-item__reorder" aria-label={`Reorder ${item.name}`}>
                    <button aria-label={`Move ${item.name} up`} disabled={itemIndex <= 0} onClick={() => reorderItem(item.id, -1)} type="button">
                      <ArrowUp size={14} />
                    </button>
                    <button aria-label={`Move ${item.name} down`} disabled={itemIndex === items.length - 1} onClick={() => reorderItem(item.id, 1)} type="button">
                      <ArrowDown size={14} />
                    </button>
                  </div> : null}
                  <div className="gift-detail-item__footer-actions">
                    <button onClick={() => editItem(item)} type="button">Edit</button>
                    <button onClick={() => viewReservations(item.id)} type="button" className="text-green">View reservations</button>
                  </div>
                </div>
                {isPeeling ? (
                  <span
                    aria-hidden="true"
                    className="gift-detail-item__peel-layer"
                    onAnimationEnd={() => setPeelingItemIds((current) => current.filter((id) => id !== String(item.id)))}
                  >{item.name}</span>
                ) : null}
              </article>
            )
          })
        )}
      </div>

      {createPortal(
        <div className="gift-detail-actionbar" aria-label="Gift list actions">
          <Link to={`/lists/${listId}/edit`}><Settings size={20} /> List settings</Link>
          <button onClick={copyLink} type="button"><Share2 size={20} /> Share</button>
          <Link className="gift-detail-actionbar__primary" to={`/lists/${listId}/items/new`}>Add gift</Link>
        </div>,
        document.body
      )}

      <ScrollUpButton />

      <ReservationsModal 
        item={items.find(i => i.id === expandedItemId)}
        reservations={reservations.filter(r => r.item_id === expandedItemId)}
        cancelingReservationId={cancelingReservationId}
        releaseTarget={releaseTarget}
        onCancelReservation={requestCancelReservation}
        onCloseRelease={() => setReleaseTarget(null)}
        onConfirmRelease={cancelReservation}
        onClose={() => setExpandedItemId('')} 
      />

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
    </section>
    </>
  )
}

export default GiftListDetail

import { Gift, CheckCircle2, Package, PackageX, Search, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useParams } from 'react-router-dom'

import Loading from '../../components/common/Loading'
import ScrollUpButton from '../../components/common/ScrollUpButton'
import PublicGiftCard from '../../components/gift/PublicGiftCard'
import giftService from '../../services/giftService'
import { getErrorMessage, getListData, getResponseData } from '../../services/api'
import { flattenDescription, formatOccasion } from '../../utils/giftDisplay'
import HeroBubbles from '../../components/common/HeroBubbles'
import ReservationForm from './ReservationForm'
import ShippingModal from '../giftlists/ShippingModal'

const shouldShowReadMore = (value) => {
  const text = String(value || '').trim()
  return text.length > 180 || text.split(/\r?\n/).length > 3
}

const remainingQuantity = (item) => Number(item.quantity_remaining ?? item.quantity ?? 0)

const isItemAvailable = (item) => item.can_reserve !== false && remainingQuantity(item) > 0

const PublicGiftList = () => {
  const { code } = useParams()
  const [list, setList] = useState(null)
  const [items, setItems] = useState([])
  const [selectedItem, setSelectedItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showDescription, setShowDescription] = useState(false)
  const [showShipping, setShowShipping] = useState(false)

  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('preferred')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [listResponse, itemResponse] = await Promise.all([
        giftService.getPublicList(code),
        giftService.listPublicItems(code),
      ])
      setList(getResponseData(listResponse))
      setItems(getListData(itemResponse))
    } catch (err) {
      setError(getErrorMessage(err, 'Gift list is unavailable'))
    } finally {
      setLoading(false)
    }
  }, [code])

  useEffect(() => {
    load()
  }, [load])

  const reserved = async () => {
    setSelectedItem(null)
    setNotice('Gift reserved. Thank you.')
    setTimeout(() => setNotice(''), 3000)
    await load()
  }

  if (loading) return <Loading label="Loading gift list" />
  if (error || !list) return (
    <div style={{ minHeight: 'calc(100dvh - 92px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ 
        background: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        borderRadius: '32px', padding: '60px 40px', textAlign: 'center',
        boxShadow: '0 24px 48px rgba(15, 23, 42, 0.05), 0 0 0 1px rgba(255, 255, 255, 0.8) inset',
        maxWidth: '400px', width: '100%'
      }}>
        <div style={{ 
          background: 'linear-gradient(135deg, #fecdd3, #fda4af)', color: '#be123c',
          width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 12px 24px rgba(253, 164, 175, 0.3)'
        }}>
          <PackageX size={40} />
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', marginBottom: '12px', letterSpacing: '-0.5px' }}>List Not Found</h2>
        <p style={{ color: '#64748b', fontSize: '15px', lineHeight: 1.6, marginBottom: '32px' }}>
          We couldn't find the gift list you're looking for. The owner might have deleted it, or the link may be incorrect.
        </p>
        <button onClick={load} style={{
          background: '#0f172a', color: '#ffffff', border: 'none', borderRadius: '999px',
          padding: '12px 32px', fontSize: '15px', fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 8px 16px rgba(15, 23, 42, 0.15)', transition: 'transform 0.2s',
          display: 'inline-flex', alignItems: 'center', gap: '8px'
        }} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
          <Search size={16} /> Try Again
        </button>
      </div>
    </div>
  )

  const filteredItems = items
    .filter((item) => {
      if (!search) return true
      const s = search.toLowerCase()
      return item.name?.toLowerCase().includes(s) || item.description?.toLowerCase().includes(s)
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
  const showReadMore = shouldShowReadMore(list.description)

  return (
    <>
      <div className="gift-detail-hero">
        {list.cover_image_url ? (
          <div className="gift-detail-hero__bg" style={{ backgroundImage: `url(${list.cover_image_url})` }} />
        ) : null}
        <HeroBubbles />
        <div className="gift-detail-hero__content">
          <div className="gift-detail-hero__copy">
            <span className="gift-detail-hero__eyebrow">
              <span>{formatOccasion(list.occasion_type)}</span>
              {list.owner_name ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="gift-detail-hero__owner">by {list.owner_name}</span>
                </>
              ) : null}
            </span>
            <h1>{list.title}</h1>
            <p>{flattenDescription(list.description) || 'Choose a gift and reserve it for the owner.'}</p>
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
        <div className="gift-detail-stats">
          <div>
            <span>AVAILABLE ITEMS</span>
            <strong>{availableItems}</strong>
          </div>
          <div>
            <span>TOTAL ITEMS</span>
            <strong>{items.length}</strong>
          </div>
          <div>
            <span>SHIPPING ADDRESS</span>
            <button onClick={() => setShowShipping(true)} type="button">View</button>
          </div>
        </div>

        <div className="gift-detail-controls">
          <label>
            Search
            <div className="gift-detail-search">
              <Search size={18} color="#9ca3af" />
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
        </div>

        {notice ? (
          <div className="gift-detail-notice">
            <CheckCircle2 size={18} color="#e879f9" /> <strong>{notice}</strong>
          </div>
        ) : null}

        {filteredItems.length === 0 ? (
          <div className="gift-detail-empty">
            <Package size={48} color="#94a3b8" />
            <h2>No items found</h2>
            <p>{search ? 'Change the search term.' : 'The owner has not added public gift items yet.'}</p>
          </div>
        ) : (
          <div className="gift-detail-items">
            {filteredItems.map((item) => (
              <PublicGiftCard key={item.id} item={item} onReserve={setSelectedItem} />
            ))}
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
        <div className="dialog-backdrop" role="presentation" style={{ zIndex: 9999 }}>
          <div className="dialog gift-description-dialog" role="dialog" aria-modal="true" aria-label="Gift list description">
            <div className="gift-description-dialog__header">
              <div>
                <span>{formatOccasion(list.occasion_type)}</span>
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

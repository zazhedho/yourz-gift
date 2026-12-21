import { ExternalLink, Gift, Globe, Package, ShoppingBag } from 'lucide-react'

import Button from '../common/Button'

const remainingQuantity = (item) => Number(item.quantity_remaining ?? item.quantity ?? 0)

const isItemAvailable = (item) => item.can_reserve !== false && remainingQuantity(item) > 0

const formatPrice = (item) => {
  if (item.price === null || item.price === undefined) return ''
  return `${item.currency || 'IDR'} ${Number(item.price).toLocaleString('id-ID')}`
}

const sourceHost = (url) => {
  if (!url) return null
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return null
  }
}

const PublicGiftCard = ({ inert = false, item, onReserve }) => {
  const remaining = remainingQuantity(item)
  const canReserve = isItemAvailable(item)
  const host = sourceHost(item.product_url)

  return (
    <div className={`gift-detail-item ${!canReserve ? 'gift-detail-item--reserved' : ''}`}>
      <div className="gift-detail-item__status" style={{ background: canReserve ? '#e879f9' : '#64748b' }}>
        <div className="gift-detail-item__status-text">
          <Gift size={16} />
          {canReserve ? `${remaining} remaining` : 'Fully reserved'}
        </div>
      </div>

      <div className="gift-detail-item__body">
        <div className="gift-detail-item__source">{host ? <><Globe size={12} /> {host}</> : <><Package size={12} /> manual item</>}</div>
        <div className="gift-detail-item__main">
          <div className="gift-detail-item__image">
            {item.image_url ? (
              <img alt={item.name} src={item.image_url} />
            ) : (
              <Package size={24} color="#94a3b8" />
            )}
          </div>
          <div className="gift-detail-item__text">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
              <h2 style={{ margin: 0, flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{item.name}</h2>
              {item.price && (
                <div className="gift-detail-item__price" style={{ color: '#e879f9', margin: 0, whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {formatPrice(item)}
                </div>
              )}
            </div>
            <p>{item.description || item.name}</p>

            {item.product_url ? (
              <a className="gift-detail-online" href={item.product_url} rel="noreferrer" target="_blank" style={{ marginTop: '8px', textDecoration: 'none' }}>
                View online <ExternalLink size={14} />
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <div className="gift-detail-item__footer">
        <div></div>
        <Button
          disabled={!canReserve || inert}
          onClick={inert ? undefined : () => onReserve?.(item)}
          style={{
            background: canReserve ? 'linear-gradient(135deg, #e879f9 0%, #f9a8d4 100%)' : '#e2e8f0',
            color: canReserve ? 'white' : '#64748b',
            border: 'none',
            boxShadow: canReserve ? '0 4px 12px rgba(217, 70, 239, 0.25)' : 'none',
            minHeight: '44px',
            padding: '0 24px',
            borderRadius: '99px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: inert ? 'default' : canReserve ? 'pointer' : 'not-allowed',
          }}
        >
          <ShoppingBag size={18} /> {canReserve ? 'Reserve' : 'Reserved'}
        </Button>
      </div>
    </div>
  )
}

export default PublicGiftCard

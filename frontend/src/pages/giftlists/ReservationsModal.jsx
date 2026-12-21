import { createPortal } from 'react-dom'
import { Loader2, Package, User, X } from 'lucide-react'
import { useState } from 'react'

const reservationDisplayName = (reservation) => {
  if (reservation.show_name === false) return 'Anonymous guest'
  return reservation.guest_name || reservation.guest_email || 'Guest'
}

const ReservationsModal = ({
  cancelingReservationId = '',
  item,
  reservations,
  releaseTarget,
  onCancelReservation,
  onClose,
  onCloseRelease,
  onConfirmRelease,
}) => {
  const [releaseReason, setReleaseReason] = useState('')
  if (!item) return null

  const closeRelease = () => {
    setReleaseReason('')
    onCloseRelease?.()
  }

  const confirmRelease = () => {
    if (!releaseTarget || !onConfirmRelease) return
    onConfirmRelease(releaseTarget, releaseReason.trim())
  }

  return createPortal(
    <div className="dialog-backdrop" onClick={onClose} role="presentation" style={{ zIndex: 9999 }}>
      <section aria-label={`Reservations for ${item.name}`} aria-modal="true" className="dialog dialog--reservations" onClick={(event) => event.stopPropagation()} role="dialog">
        <button aria-label="Close" className="dialog__close" onClick={onClose} type="button"><X size={18} /></button>

        <h2 className="reservations-title"><span><Package size={22} /></span>Reservations</h2>
        <div className="reservations-item-label">
          <strong>{item.name}</strong>
        </div>

        <div className="reservations-list">
          {reservations.length === 0 ? (
            <div className="reservations-empty-state">
              <Package size={34} />
              <p>No reservations for this item yet.</p>
            </div>
          ) : (
            reservations.map((reservation) => {
              const isCanceled = reservation.status === 'canceled'
              const isCanceling = cancelingReservationId === reservation.id
              const createdAt = reservation.created_at || reservation.updated_at

              return (
                <article className={`reservation-row${isCanceled ? ' is-canceled' : ''}`} key={reservation.id}>
                  <div className="reservation-row__person">
                    <span className="reservation-row__avatar"><User size={18} /></span>
                    <div className="reservation-row__details">
                      <strong>{reservationDisplayName(reservation)}</strong>
                      {reservation.guest_email ? <span className="reservation-row__email">{reservation.guest_email}</span> : null}
                      <div className="reservation-row__meta">
                        <span className={`reservation-status reservation-status--${reservation.status || 'pending'}`}>
                          <span aria-hidden="true" />{reservation.status || 'pending'}
                        </span>
                        {createdAt ? <time dateTime={createdAt}>{new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(createdAt))}</time> : null}
                      </div>
                      {isCanceled && reservation.cancel_reason ? <p className="reservation-row__note">Reason: {reservation.cancel_reason}</p> : null}
                      {reservation.note ? <p className="reservation-row__note"><strong>Note:</strong> {reservation.note}</p> : null}
                    </div>
                  </div>

                  <div className="reservation-row__actions">
                    <div className="reservation-row__quantity"><span>Qty</span><strong>{reservation.quantity}</strong></div>
                    {!isCanceled && onCancelReservation ? (
                      <button
                        aria-label={`Release reservation from ${reservationDisplayName(reservation)}`}
                        className="button button--danger reservation-row__release"
                        disabled={isCanceling}
                        onClick={() => onCancelReservation(reservation)}
                        type="button"
                      >
                        {isCanceling ? <Loader2 className="spinner" size={14} /> : null}
                        Release
                      </button>
                    ) : null}
                  </div>
                </article>
              )
            })
          )}
        </div>
      </section>

      {releaseTarget ? (
        <div className="dialog-backdrop dialog-backdrop--nested" onClick={(event) => { event.stopPropagation(); closeRelease() }} role="presentation" style={{ zIndex: 10000 }}>
          <section aria-label="Release reservation" aria-modal="true" className="dialog dialog--release" onClick={(event) => event.stopPropagation()} role="dialog">
            <h2>Release reservation</h2>
            <p>Share an optional note about why this reservation is being released.</p>
            <textarea
              autoFocus
              className="textarea"
              maxLength={500}
              onChange={(event) => setReleaseReason(event.target.value)}
              placeholder="For example, the guest changed plans"
              value={releaseReason}
            />
            <div className="dialog--release__count">{releaseReason.length}/500</div>
            <div className="dialog--release__actions">
              <button className="button button--ghost" onClick={closeRelease} type="button">Cancel</button>
              <button className="button button--danger" disabled={cancelingReservationId === releaseTarget.id} onClick={confirmRelease} type="button">
                {cancelingReservationId === releaseTarget.id ? <Loader2 className="spinner" size={16} /> : null}
                Release
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>,
    document.body,
  )
}

export default ReservationsModal

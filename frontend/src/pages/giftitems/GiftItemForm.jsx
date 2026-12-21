import { useState } from 'react'
import { ArrowLeft, Eye, Package } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import Button from '../../components/common/Button'
import ErrorBanner from '../../components/common/ErrorBanner'
import FormField from '../../components/common/FormField'
import ImageUploadField from '../../components/common/ImageUploadField'
import giftService from '../../services/giftService'
import { getErrorMessage } from '../../services/api'

const defaultForm = {
  name: '',
  description: '',
  product_url: '',
  image_url: '',
  price: '',
  currency: 'IDR',
  quantity: 1,
  priority: 0,
  is_active: true,
  is_archived: false,
}

const toPayload = (form) => ({
  ...form,
  price: form.price === '' ? null : Number(form.price),
  quantity: Number(form.quantity),
  priority: Number(form.priority || 0),
})

const GiftItemForm = () => {
  const { itemId, listId: routeListId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const editing = Boolean(itemId)
  const stateItem = location.state?.item
  const listId = routeListId || location.state?.listId || stateItem?.list_id
  const [form, setForm] = useState(() => ({ ...defaultForm, ...(stateItem || {}) }))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const update = (event) => {
    const { checked, name, type, value } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }
  const updateField = (name, value) => setForm((current) => ({ ...current, [name]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      if (editing) {
        await giftService.updateItem(itemId, toPayload(form))
      } else {
        await giftService.createItem(listId, toPayload(form))
      }
      navigate(`/lists/${listId}`)
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t save this gift. Try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (editing && !stateItem) {
    return (
      <section className="gift-item-form-unavailable">
        <Package aria-hidden="true" className="gift-item-form-unavailable__icon" size={44} />
        <h1>Edit gift</h1>
        <p>Open this page from a gift list to edit the gift.</p>
        <Link className="button button--secondary" to="/lists">Back to your lists</Link>
      </section>
    )
  }

  const visibility = form.is_archived ? 'archived' : form.is_active ? 'visible' : 'hidden'
  const guestVisible = form.is_active && !form.is_archived
  const previewPrice = form.price === '' || form.price === null || form.price === undefined
    ? ''
    : `${form.currency || 'IDR'} ${Number(form.price).toLocaleString('id-ID')}`

  const setVisibility = (value) => {
    if (value === 'archived') {
      setForm((current) => ({ ...current, is_archived: true }))
      return
    }
    setForm((current) => ({ ...current, is_active: value === 'visible', is_archived: false }))
  }

  return (
    <section className="gift-item-form-page">
      <header className="gift-form-header">
        <Link className="gift-form-header__back" to={`/lists/${listId}`}>
          <ArrowLeft aria-hidden="true" size={17} /> Back to list
        </Link>
        <div className="gift-form-header__copy">
          <span className="gift-form-header__kicker">Gift sticker</span>
          <h1>{editing ? 'Edit gift' : 'Add a gift'}</h1>
          <p>Add the details guests need before they reserve it.</p>
        </div>
      </header>

      <ErrorBanner message={error} />

      <form className="gift-item-form" onSubmit={submit}>
        <div className="gift-item-form__layout">
          <div className="gift-item-form__fields">
            <section className="gift-form-section">
              <div className="gift-form-section__heading">
                <span className="gift-form-section__number">01</span>
                <div>
                  <h2>Gift details</h2>
                  <p>Give guests the details they need.</p>
                </div>
              </div>
              <FormField label="Gift name">
                <input className="input" maxLength="100" name="name" onChange={update} placeholder="e.g. Espresso machine" required value={form.name} />
              </FormField>
              <FormField label="Description">
                <textarea className="textarea" maxLength="1000" name="description" onChange={update} placeholder="Add a colour, size, or other helpful detail" value={form.description} />
              </FormField>
            </section>

            <section className="gift-form-section">
              <div className="gift-form-section__heading">
                <span className="gift-form-section__number">02</span>
                <div>
                  <h2>Price and quantity</h2>
                  <p>Help guests plan what to buy.</p>
                </div>
              </div>
              <div className="form-grid pricing-quantity-grid">
                <FormField label="Currency">
                  <select className="select" name="currency" onChange={update} value={form.currency}>
                    <option value="IDR">IDR - Rupiah</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="SGD">SGD - Singapore Dollar</option>
                    <option value="AUD">AUD - Australian Dollar</option>
                  </select>
                </FormField>
                <FormField label="Estimated price">
                  <div className="price-input">
                    <span className="price-input__currency">{form.currency}</span>
                    <input className="input price-input__control" min="0" max="999999999999" name="price" onChange={update} onBlur={(event) => { if (Number(event.target.value) > 999999999999) updateField('price', 999999999999) }} onKeyDown={(event) => ['e', 'E', '+', '-', '.', ','].includes(event.key) && event.preventDefault()} type="number" value={form.price ?? ''} placeholder="0" />
                  </div>
                </FormField>
                <FormField label="Quantity">
                  <input className="input" min="1" max="999" name="quantity" onChange={update} onBlur={(event) => { const value = Number(event.target.value); if (!event.target.value || value < 1) updateField('quantity', 1); else if (value > 999) updateField('quantity', 999) }} onKeyDown={(event) => { if (['e', 'E', '+', '-', '.', ','].includes(event.key)) event.preventDefault(); if (event.key === '0' && (event.target.value === '' || event.target.value === '0')) event.preventDefault(); }} required type="number" value={form.quantity} />
                </FormField>
              </div>
            </section>

            <section className="gift-form-section">
              <div className="gift-form-section__heading">
                <span className="gift-form-section__number">03</span>
                <div>
                  <h2>Photo and shop</h2>
                  <p>Add a picture or a link to the exact item.</p>
                </div>
              </div>
              <div className="gift-item-form__media">
                <ImageUploadField
                  folder="gift-items"
                  label="Item image"
                  onChange={(url) => updateField('image_url', url)}
                  value={form.image_url}
                />
                <FormField label="Product URL">
                  <input className="input" name="product_url" onChange={update} placeholder="https://store.com/item" value={form.product_url} />
                </FormField>
              </div>
            </section>

            <section className="gift-form-section gift-form-section--visibility">
              <div className="gift-form-section__heading">
                <span className="gift-form-section__number">04</span>
                <div>
                  <h2>Guest visibility</h2>
                  <p>Choose where this sticker lives.</p>
                </div>
              </div>
              <div aria-label="Gift visibility" className="gift-visibility-options" role="group">
                <button aria-pressed={visibility === 'visible'} className={`gift-visibility-option${visibility === 'visible' ? ' is-selected' : ''}`} onClick={() => setVisibility('visible')} type="button">
                  <strong>Shown to guests</strong>
                  <span>Guests can see and reserve it.</span>
                </button>
                <button aria-pressed={visibility === 'hidden'} className={`gift-visibility-option${visibility === 'hidden' ? ' is-selected' : ''}`} onClick={() => setVisibility('hidden')} type="button">
                  <strong>Hidden</strong>
                  <span>Keep it here, out of guest view.</span>
                </button>
                <button aria-pressed={visibility === 'archived'} className={`gift-visibility-option${visibility === 'archived' ? ' is-selected' : ''}`} onClick={() => setVisibility('archived')} type="button">
                  <strong>Archived</strong>
                  <span>Keep it in your archived gifts.</span>
                </button>
              </div>
            </section>
          </div>

          <aside aria-label="Live gift preview" className="gift-item-preview">
            <div className="gift-item-preview__heading">
              <span><Eye aria-hidden="true" size={16} /> Guest preview</span>
              <span className={`gift-item-preview__live${guestVisible ? '' : ' is-hidden'}`}>{guestVisible ? 'Guest view' : 'Not shown'}</span>
            </div>
            <article className="gift-item-preview__sticker">
              <div className="gift-item-preview__status">Your gift</div>
              <div className="gift-item-preview__main">
                <div className="gift-item-preview__image">
                  {form.image_url ? <img alt="" src={form.image_url} /> : <Package aria-hidden="true" size={26} />}
                </div>
                <div className="gift-item-preview__text">
                  <h2>{form.name || 'Your gift name'}</h2>
                  {form.description ? <p>{form.description}</p> : <p className="gift-item-preview__placeholder">Add a short description for guests.</p>}
                </div>
              </div>
              <div className="sticker-labels sticker-labels--item gift-item-preview__labels">
                {previewPrice ? <span>{previewPrice}</span> : null}
                <span>Qty {form.quantity || 1}</span>
              </div>
              {form.product_url ? <p className="gift-item-preview__shop">Shop link added</p> : null}
            </article>
            <p className="gift-item-preview__note">{guestVisible ? 'This is how your gift will look on the list.' : form.is_archived ? 'Archived gifts stay out of the guest list.' : 'Hidden gifts stay here, out of guest view.'}</p>
          </aside>
        </div>

        <div className="gift-item-form-actions">
          <Link className="button button--ghost form-btn-cancel" to={`/lists/${listId}`}>Cancel</Link>
          <Button className="form-btn-submit" isLoading={submitting} type="submit">{editing ? 'Save changes' : 'Add gift'}</Button>
        </div>
      </form>
    </section>
  )
}

export default GiftItemForm

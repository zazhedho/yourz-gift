import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Baby, Cake, Clock, Eye, Gift, Globe, Heart, Home, Lock, PartyPopper, User } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import Button from '../../components/common/Button'
import ErrorBanner from '../../components/common/ErrorBanner'
import FormField from '../../components/common/FormField'
import ImageUploadField from '../../components/common/ImageUploadField'
import Loading from '../../components/common/Loading'
import giftService from '../../services/giftService'
import { getErrorMessage, getResponseData } from '../../services/api'
import { flattenDescription, formatOccasion } from '../../utils/giftDisplay'

const defaultForm = {
  title: '',
  description: '',
  occasion_type: 'custom',
  cover_image_url: '',
  shipping_note: '',
  visibility: 'public',
  reservation_visibility: 'immediately',
  is_active: true,
  never_expires: true,
  expires_at: '',
}

const toDateTimeLocalValue = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

const toPayload = (form) => ({
  ...form,
  expires_at: form.never_expires || !form.expires_at ? null : new Date(form.expires_at).toISOString(),
})

const GiftListForm = () => {
  const { listId } = useParams()
  const navigate = useNavigate()
  const editing = Boolean(listId)
  const [form, setForm] = useState(defaultForm)
  const [loading, setLoading] = useState(editing)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!editing) return
    setLoading(true)
    try {
      const response = await giftService.getList(listId)
      const data = getResponseData(response)
      setForm({ ...defaultForm, ...data, expires_at: toDateTimeLocalValue(data?.expires_at) })
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t load this list. Try again.'))
    } finally {
      setLoading(false)
    }
  }, [editing, listId])

  useEffect(() => {
    load()
  }, [load])

  const update = (event) => {
    const { checked, name, type, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'never_expires' && checked ? { expires_at: '' } : {}),
    }))
  }
  const updateField = (name, value) => setForm((current) => ({ ...current, [name]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const payload = toPayload(form)
      if (editing) {
        await giftService.updateList(listId, payload)
        navigate(`/lists/${listId}`)
      } else {
        const response = await giftService.createList(payload)
        const created = getResponseData(response)
        navigate(created?.id ? `/lists/${created.id}` : '/lists')
      }
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t save this list. Try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loading label="Loading gift list" />

  return (
    <section className="surface gift-list-form-page">
      <header className="gift-form-header gift-list-form-header">
        <Link className="gift-form-header__back" to={editing ? `/lists/${listId}` : '/lists'}>
          <ArrowLeft aria-hidden="true" size={17} /> {editing ? 'Back to list' : 'Back to your lists'}
        </Link>
        <div className="gift-form-header__copy">
          <span className="gift-form-header__kicker">Gift list</span>
          <h1 className="page-title">{editing ? 'Edit your list' : 'Create a gift list'}</h1>
          <p className="page-subtitle">Make a personal list your friends will love to open.</p>
        </div>
      </header>

      <ErrorBanner message={error} />

      <form className="gift-list-form" onSubmit={submit}>
        <div className="gift-list-form__grid">
          <section className="gift-form-section gift-list-form-section gift-list-form-section--details">
            <div className="gift-form-section__heading">
              <span className="gift-form-section__number">01</span>
              <div>
                <h2>List details</h2>
                <p>Set the occasion and add a note for your guests.</p>
              </div>
            </div>
            <div className="form-grid gift-list-form__details-grid">
              <FormField label="Title">
                <input className="input" maxLength="100" name="title" onChange={update} placeholder="e.g. My 25th birthday" required value={form.title} />
              </FormField>
              <FormField label="Occasion">
                <select className="select" name="occasion_type" onChange={update} value={form.occasion_type}>
                  <button><selectedcontent></selectedcontent></button>
                  <option value="custom"><Gift size={18} aria-hidden="true" /> Custom</option>
                  <option value="birthday"><Cake size={18} aria-hidden="true" /> Birthday</option>
                  <option value="wedding"><Heart size={18} aria-hidden="true" /> Wedding</option>
                  <option value="baby_shower"><Baby size={18} aria-hidden="true" /> Baby shower</option>
                  <option value="baby_registry"><Baby size={18} aria-hidden="true" /> Baby registry</option>
                  <option value="housewarming"><Home size={18} aria-hidden="true" /> Housewarming</option>
                  <option value="holiday"><PartyPopper size={18} aria-hidden="true" /> Holiday</option>
                </select>
              </FormField>
            </div>
            <FormField label="Description">
              <textarea className="textarea" maxLength="1000" name="description" onChange={update} placeholder="Tell your friends what this list is for" value={form.description} />
            </FormField>
          </section>

          <section className="gift-form-section gift-list-form-section">
            <div className="gift-form-section__heading">
              <span className="gift-form-section__number">02</span>
              <div>
                <h2>Cover and delivery</h2>
                <p>Help guests recognize your list and send gifts.</p>
              </div>
            </div>
            <div className="gift-list-form__cover">
              <ImageUploadField
                folder="gift-lists"
                label="Cover image"
                onChange={(url) => updateField('cover_image_url', url)}
                size="compact"
                value={form.cover_image_url}
              />
            </div>
            <FormField label="Shipping note">
              <textarea className="textarea" name="shipping_note" onChange={update} placeholder="Any specific instructions for delivery?" value={form.shipping_note} />
            </FormField>
          </section>

          <section className="gift-form-section gift-list-form-section">
            <div className="gift-form-section__heading">
              <span className="gift-form-section__number">03</span>
              <div>
                <h2>Sharing and visibility</h2>
                <p>Choose who can open the list and see reservations.</p>
              </div>
            </div>
            <div className="gift-list-form__sharing-grid">
              <FormField label="Visibility">
                <select className="select" name="visibility" onChange={update} value={form.visibility}>
                  <button><selectedcontent></selectedcontent></button>
                  <option value="public"><Globe size={18} aria-hidden="true" /> Public</option>
                  <option value="private"><Lock size={18} aria-hidden="true" /> Private</option>
                </select>
              </FormField>
              <FormField label="Reservation visibility">
                <select className="select" name="reservation_visibility" onChange={update} value={form.reservation_visibility}>
                  <button><selectedcontent></selectedcontent></button>
                  <option value="immediately"><Clock size={18} aria-hidden="true" /> Immediately</option>
                  <option value="owner_only"><User size={18} aria-hidden="true" /> Owner only</option>
                </select>
              </FormField>
            </div>
            <div className="gift-list-form__checks">
              <label className="checkbox-row gift-list-form__check">
                <input checked={form.is_active} name="is_active" onChange={update} type="checkbox" />
                <span><strong>Keep this list active</strong><small>Guests can open it while it stays active.</small></span>
              </label>
              <label className="checkbox-row gift-list-form__check">
                <input checked={form.never_expires} name="never_expires" onChange={update} type="checkbox" />
                <span><strong>Keep this list open indefinitely</strong><small>Turn this off to choose an end date.</small></span>
              </label>
            </div>
            {!form.never_expires ? (
              <div className="gift-list-form__expiry">
                <FormField label="Expires at">
                  <input className="input" name="expires_at" onChange={update} required type="datetime-local" value={form.expires_at} />
                </FormField>
              </div>
            ) : null}
          </section>

          <aside aria-label="Live list preview" className="gift-list-preview">
            <div className="gift-item-preview__heading">
              <span><Eye aria-hidden="true" size={16} /> Guest preview</span>
              <span className="gift-item-preview__live">List header</span>
            </div>
            <div className="gift-list-preview__hero">
              <div className="gift-list-preview__copy">
                <span className="gift-list-preview__occasion">{formatOccasion(form.occasion_type)}</span>
                <h2>{form.title || 'Your list title'}</h2>
                <p>{flattenDescription(form.description) || 'Choose a gift and reserve it for the owner.'}</p>
              </div>
              <div className="gift-list-preview__media">
                {form.cover_image_url ? <img alt="" src={form.cover_image_url} /> : <Gift aria-hidden="true" size={42} />}
              </div>
            </div>
            <p className="gift-item-preview__note">This is the list header guests see when they open your list.</p>
          </aside>
        </div>

        <div className="gift-list-form-actions">
          <Link className="button button--ghost form-btn-cancel" to={editing ? `/lists/${listId}` : '/lists'}>Cancel</Link>
          <Button className="form-btn-submit" isLoading={submitting} type="submit">{editing ? 'Save changes' : 'Create list'}</Button>
        </div>
      </form>
    </section>
  )
}

export default GiftListForm

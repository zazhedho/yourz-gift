import { CheckCircle, ChevronRight, Copy, Edit2, Gift, Plus, Trash2 } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import Loading from '../../components/common/Loading'
import RetryState from '../../components/common/RetryState'
import giftService from '../../services/giftService'
import { getErrorMessage, getListData } from '../../services/api'
import { isGiftListCurrent } from '../../utils/giftDisplay'

const publicUrl = (shareCode) => `${window.location.origin}/g/${shareCode}`

const getCount = (list, keys) => {
  for (const key of keys) {
    if (list[key] !== undefined && list[key] !== null) return Number(list[key])
  }
  return null
}

const countGiftItems = (items) => {
  const currentItems = items.filter((item) => item.is_archived !== true)
  const reserved = currentItems.filter((item) => Number(item.quantity_remaining ?? item.quantity ?? 0) === 0 && Number(item.quantity || 0) > 0).length

  return { reserved, total: currentItems.length }
}

const GiftList = () => {
  const [lists, setLists] = useState([])
  const [giftCounts, setGiftCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView] = useState(() => (searchParams.get('friends') === '1' ? 'friends' : 'mine'))
  const [status, setStatus] = useState('current')
  const navigate = useNavigate()
  const searchTerm = searchParams.get('search')?.trim() || ''
  const [deleteId, setDeleteId] = useState(null)

  const loadLists = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = searchTerm ? { search: searchTerm } : undefined
      const response = view === 'friends' ? await giftService.listFriendLists(params) : await giftService.listLists(params)
      const nextLists = getListData(response)
      setLists(nextLists)
      const nextCounts = await Promise.all(nextLists.map(async (list) => {
        const total = getCount(list, ['total_items', 'items_count', 'item_count'])
        const reserved = getCount(list, ['peeled_items', 'reserved_items', 'reserved_count'])
        if (total !== null && reserved !== null) return [list.id, { reserved, total }]

        try {
          const itemsResponse = view === 'friends'
            ? await giftService.listPublicItems(list.share_code)
            : await giftService.listItems(list.id)
          const items = getListData(itemsResponse)
          return [list.id, countGiftItems(items)]
        } catch {
          return [list.id, { reserved: reserved ?? 0, total: total ?? 0 }]
        }
      }))
      setGiftCounts(Object.fromEntries(nextCounts))
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load gift lists'))
    } finally {
      setLoading(false)
    }
  }, [searchTerm, view])

  useEffect(() => {
    loadLists()
  }, [loadLists])

  useEffect(() => {
    setView(searchParams.get('friends') === '1' ? 'friends' : 'mine')
  }, [searchParams])

  const selectView = (nextView) => {
    setView(nextView)
    const next = new URLSearchParams(searchParams)
    if (nextView === 'friends') next.set('friends', '1')
    else next.delete('friends')
    setSearchParams(next)
  }

  const clearSearch = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('search')
    setSearchParams(next)
  }

  const remove = (id) => {
    setDeleteId(id)
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    await giftService.deleteList(deleteId)
    setDeleteId(null)
    await loadLists()
  }

  const copyLink = async (shareCode) => {
    await navigator.clipboard.writeText(publicUrl(shareCode))
    setNotice('Public link copied')
    setTimeout(() => setNotice(''), 3000)
  }

  if (loading) return <Loading label="Loading gift lists" />
  if (error) {
    return (
      <section className="wish-page">
        <div className="wish-hero">
          <h1>Your lists</h1>
          <p>Keep your wishes together and see what your friends have shared.</p>
        </div>
        <RetryState message={error} onRetry={loadLists} title="We couldn’t load your lists" />
      </section>
    )
  }

  const visibleLists = lists.filter((list) => (status === 'current' ? isGiftListCurrent(list) : !isGiftListCurrent(list)))
  const listLabel = view === 'friends' ? 'Friends' : status === 'current' ? 'Current and upcoming' : 'Previous'

  return (
    <section className="wish-page">
      <div className="wish-hero">
        <h1>Your lists</h1>
        <p>Keep your wishes together and see what your friends have shared.</p>
      </div>

      {notice ? createPortal(
        <div className="gift-detail-notice" role="alert">
          <CheckCircle size={18} /> {notice}
        </div>,
        document.body
      ) : null}

      <div className="wish-toolbar">
        <div className="wish-toolbar__segments">
          <div className="segmented-control">
            <button className={view === 'mine' ? 'active-pink' : ''} onClick={() => selectView('mine')} type="button">Your lists</button>
            <button className={view === 'friends' ? 'active-pink' : ''} onClick={() => selectView('friends')} type="button">Friends</button>
          </div>
          <div className="segmented-control">
            <button className={status === 'current' ? 'active-dark' : ''} onClick={() => setStatus('current')} type="button">Current</button>
            <button className={status === 'previous' ? 'active-dark' : ''} onClick={() => setStatus('previous')} type="button">Previous</button>
          </div>
        </div>

        <Link to="/lists/new" className="wish-create-button">
          <Plus size={20} /> New list
        </Link>
      </div>

      <div className="wish-section-label">
        <span />
        {listLabel} ({visibleLists.length})
      </div>
      {searchTerm ? (
        <div className="wish-search-chip">
          Search: <strong>{searchTerm}</strong>
          <button onClick={clearSearch} type="button">Clear</button>
        </div>
      ) : null}

      {visibleLists.length === 0 ? (
        <EmptyState
          action={view === 'friends' ? null : <Link className="wish-create-button" to="/lists/new">Create your first list</Link>}
          message={searchTerm ? 'Try another search term.' : view === 'friends' ? 'Accepted friends with active public lists will show here.' : 'Create a list, add gift items, and share it with your guests.'}
          title={view === 'friends' ? 'No friend lists yet' : 'No gift lists yet'}
        />
      ) : (
        <div className="wish-list-stack">
          {visibleLists.map((list) => (
            <article className="wish-list-card" key={list.id}>
              {list.cover_image_url ? <img alt="" className="wish-list-card__cover" src={list.cover_image_url} /> : null}
              <div className="wish-list-card__overlay" />
              <div className="wish-list-card__identity">
                <div className={`wish-list-card__avatar${list.cover_image_url ? '' : ' wish-list-card__avatar--placeholder'}`}>
                  {list.cover_image_url ? <img alt="" src={list.cover_image_url} /> : <Gift aria-hidden="true" size={24} />}
                  {isGiftListCurrent(list) && (
                    <div className="wish-list-card__badge">
                      <CheckCircle size={14} color="var(--color-pink)" />
                    </div>
                  )}
                </div>
                <div className="wish-list-card__text">
                  <h2>{list.title}</h2>
                  <p>{view === 'friends' ? 'Shared with you' : 'Yours'}</p>
                </div>
              </div>

              <p className="wish-list-card__stats">
                {giftCounts[list.id]?.reserved ?? 0} of {giftCounts[list.id]?.total ?? 0} gifts reserved
              </p>

              <div aria-label={`Actions for ${list.title}`} className="wish-list-card__actions" role="group">
                <button className="wish-icon-action" onClick={() => copyLink(list.share_code)} title="Copy link" type="button">
                  <Copy size={16} />
                </button>
                {view === 'mine' ? (
                  <>
                    <button className="wish-icon-action" onClick={() => navigate(`/lists/${list.id}/edit`)} title="Edit List" type="button">
                      <Edit2 size={16} />
                    </button>
                    <button className="wish-icon-action wish-icon-action--danger" onClick={() => remove(list.id)} title="Delete List" type="button">
                      <Trash2 size={16} />
                    </button>
                  </>
                ) : null}
                <Link className="wish-card-button" to={view === 'friends' ? `/g/${list.share_code}` : `/lists/${list.id}`}>
                  {view === 'friends' ? 'Open shared list' : 'View list'} <ChevronRight size={18} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog 
        open={Boolean(deleteId)} 
        title="Delete this list"
        message="Are you sure you want to delete this gift list? This action cannot be undone."
        confirmLabel="Delete list"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />

      {visibleLists.length > 0 ? <p className="wish-end">You've reached the end</p> : null}
    </section>
  )
}

export default GiftList

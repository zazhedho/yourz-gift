import { Check, MailPlus, Search, Trash2, UserRound, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import giftService from '../../services/giftService'
import { getErrorMessage, getListData } from '../../services/api'

const friendName = (friend) => friend.name || friend.email || 'Friend'

const FriendAvatar = ({ friend }) => (
  <div className="friend-card__avatar">
    {friend.avatar_url ? <img alt="" src={friend.avatar_url} /> : <UserRound size={20} />}
  </div>
)

const Friends = () => {
  const [friends, setFriends] = useState([])
  const [requests, setRequests] = useState([])
  const [email, setEmail] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [friendsResponse, requestsResponse] = await Promise.all([
        giftService.listFriends(search ? { search } : undefined),
        giftService.listFriendRequests(),
      ])
      setFriends(getListData(friendsResponse))
      setRequests(getListData(requestsResponse))
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t load your friends. Try again.'))
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    load()
  }, [load])

  const visibleFriends = useMemo(() => friends, [friends])

  const submitRequest = async (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setBusy('request')
    setError('')
    try {
      await giftService.requestFriend({ email: email.trim() })
      setEmail('')
      setNotice('Friend request sent')
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t send the invite. Try again.'))
    } finally {
      setBusy('')
    }
  }

  const accept = async (friend) => {
    setBusy(`accept-${friend.id}`)
    setError('')
    try {
      await giftService.acceptFriend(friend.id)
      setNotice('Friend request accepted')
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t accept the request. Try again.'))
    } finally {
      setBusy('')
    }
  }

  const reject = async (friend) => {
    setBusy(`reject-${friend.id}`)
    setError('')
    try {
      await giftService.rejectFriend(friend.id)
      setNotice('Friend request rejected')
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t decline the request. Try again.'))
    } finally {
      setBusy('')
    }
  }

  const remove = async (friend) => {
    setBusy(`delete-${friend.id}`)
    setError('')
    try {
      await giftService.deleteFriend(friend.id)
      setNotice('Friend removed')
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t remove this friend. Try again.'))
    } finally {
      setBusy('')
    }
  }

  return (
    <section className="friends-page">
      <header className="friends-page__header">
        <h1>Friends</h1>
        <p>Manage who can share gift lists with you.</p>
      </header>

      <div className="friends-layout">
        <section className="friends-panel friends-panel--request">
          <div className="friends-invite-heading">
            <div className="friends-invite-icon">
              <MailPlus size={24} strokeWidth={2.5} />
            </div>
            <div>
              <h2>Invite a friend</h2>
              <p>Share your gift lists privately.</p>
            </div>
          </div>
          <form className="friends-add-form" onSubmit={submitRequest}>
            <label className="friends-add-form__label" htmlFor="friend-email">Friend email</label>
            <div className="friends-input">
              <input
                id="friend-email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Their email address"
                type="email"
                value={email}
              />
            </div>
            <Button className="button--primary" disabled={busy === 'request'} isLoading={busy === 'request'} type="submit">
              Send invite
            </Button>
          </form>
          {notice ? <div className="alert alert--success">{notice}</div> : null}
          {error ? <div className="alert alert--error">{error}</div> : null}
        </section>

        <section className="friends-panel">
          <div className="friends-panel__bar">
            <div>
              <h2>Pending requests</h2>
          <p>{requests.length} waiting for a reply</p>
            </div>
          </div>
          {loading ? <Loading label="Loading friends" /> : null}
          {!loading && requests.length === 0 ? (
            <div className="friends-empty">
              <div className="friends-empty__icon">
                <Check size={28} strokeWidth={2.5} />
              </div>
              <h3>You're all caught up</h3>
              <p>No pending friend requests.</p>
            </div>
          ) : null}
          <div className="friends-list">
            {requests.map((friend) => (
              <article className="friend-card" key={friend.id}>
                <FriendAvatar friend={friend} />
                <div className="friend-card__body">
                  <h3>{friendName(friend)}</h3>
                  <p>{friend.email}</p>
                </div>
                <div className="friend-card__actions">
                  <button aria-label={`Accept ${friendName(friend)}`} className="wish-icon-action" disabled={busy === `accept-${friend.id}`} onClick={() => accept(friend)} type="button">
                    <Check size={16} />
                  </button>
                  <button aria-label={`Reject ${friendName(friend)}`} className="wish-icon-action wish-icon-action--danger" disabled={busy === `reject-${friend.id}`} onClick={() => reject(friend)} type="button">
                    <X size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="friends-panel friends-panel--wide">
          <div className="friends-panel__bar">
            <div>
              <h2>Your friends</h2>
              <p>{visibleFriends.length} connected</p>
            </div>
            <div className="friends-search">
              <Search size={16} />
              <input aria-label="Search friends" onChange={(event) => setSearch(event.target.value)} placeholder="Search friends" value={search} />
            </div>
          </div>
          {!loading && visibleFriends.length === 0 ? (
            <div className="friends-empty">
              <div className="friends-empty__icon friends-empty__icon--large">
                <UserRound size={36} strokeWidth={2.5} />
              </div>
              <h3>No friends yet</h3>
              <p>Add a friend by email to start sharing gift lists.</p>
            </div>
          ) : null}
          <div className="friends-list">
            {visibleFriends.map((friend) => (
              <article className="friend-card" key={friend.id}>
                <FriendAvatar friend={friend} />
                <div className="friend-card__body">
                  <h3>{friendName(friend)}</h3>
                  <p>{friend.email}</p>
                </div>
                <div className="friend-card__actions">
                  <button aria-label={`Remove ${friendName(friend)}`} className="wish-icon-action wish-icon-action--danger" disabled={busy === `delete-${friend.id}`} onClick={() => remove(friend)} type="button">
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  )
}

export default Friends

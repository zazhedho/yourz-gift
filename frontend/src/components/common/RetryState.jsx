import { CircleAlert } from 'lucide-react'
import Button from './Button'

const RetryState = ({ message = 'Please try again in a moment.', onRetry, title = 'We couldn’t load this' }) => (
  <div className="retry-state" role="alert">
    <div aria-hidden="true" className="retry-state__icon"><CircleAlert size={24} /></div>
    <div className="retry-state__copy">
      <h2>{title}</h2>
      <p>{message}</p>
    </div>
    {onRetry ? <Button className="retry-state__action" onClick={onRetry}>Retry</Button> : null}
  </div>
)

export default RetryState

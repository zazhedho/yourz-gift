import { Gift } from 'lucide-react'

const EmptyState = ({ action, message = 'No data yet', title = 'Empty' }) => (
  <div className="empty">
    <div aria-hidden="true" className="empty__icon"><Gift size={26} /></div>
    <div className="empty__copy">
      <h2>{title}</h2>
      <p className="muted">{message}</p>
    </div>
    {action ? <div className="empty__action">{action}</div> : null}
  </div>
)

export default EmptyState

import { CircleAlert } from 'lucide-react'

const ErrorBanner = ({ message, title = 'Something went wrong' }) => (
  message ? (
    <div className="alert alert--error" role="alert">
      <CircleAlert aria-hidden="true" className="alert__icon" size={19} />
      <div className="alert__copy">
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
    </div>
  ) : null
)

export default ErrorBanner

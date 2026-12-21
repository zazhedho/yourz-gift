const Loading = ({ label = 'Loading' }) => (
  <div aria-live="polite" className="loading" role="status">
    <div aria-hidden="true" className="spinner" />
    <span>{label}</span>
  </div>
)

export default Loading

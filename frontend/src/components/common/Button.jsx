const Button = ({
  children,
  className = '',
  isLoading = false,
  variant = 'primary',
  type = 'button',
  disabled = false,
  ...props
}) => (
  <button
    {...props}
    aria-busy={isLoading || undefined}
    className={`button button--${variant} ${className}`}
    disabled={isLoading || disabled}
    type={type}
  >
    {isLoading ? 'Loading...' : children}
  </button>
)

export default Button

const shapes = [
  { shape: 'heart', tone: 'lilac' },
  { shape: 'star', tone: 'ghost', ghost: true },
  { shape: 'gift', tone: 'blush' },
  { shape: 'dot', tone: 'butter' },
  { shape: 'star', tone: 'pink' },
  { shape: 'heart', tone: 'ghost', ghost: true },
]

const paths = {
  heart: 'M24 42 8.5 27.4C-1.2 18.2 5.2 6.4 14.1 7.7 18.7 8.4 22 11.6 24 15.5 26 11.6 29.3 8.4 33.9 7.7c8.9-1.3 15.3 10.5 5.6 19.7Z',
  star: 'm24 4 5.8 13.1 14.3 1.2-10.8 9.4 3.2 14-12.5-7.1-12.5 7.1 3.2-14-10.8-9.4 14.3-1.2Z',
  gift: 'M9 19h30v23H9zM5 13h38v9H5zM24 13v29M24 13c-8 1-13-2-11-7 2-5 9-1 11 7Zm0 0c8 1 13-2 11-7-2-5-9-1-11 7Z',
  dot: 'M24 7c9.4 0 17 7.6 17 17s-7.6 17-17 17S7 33.4 7 24 14.6 7 24 7Z',
}

const FloatingShape = ({ ghost, shape }) => {
  const path = paths[shape]

  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 48 48">
      {ghost ? (
        <path d={path} fill="none" stroke="var(--color-white)" strokeDasharray="4 4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.2" />
      ) : (
        <>
          <path d={path} fill="var(--color-white)" stroke="var(--color-white)" strokeLinejoin="round" strokeWidth="9.5" />
          <path d={path} fill="var(--sticker-tone)" />
          <path d="M13 14c3.2-3.6 7-4.8 11-4.4" fill="none" stroke="var(--color-white)" strokeLinecap="round" strokeWidth="2.4" />
        </>
      )}
    </svg>
  )
}

const FloatingStickers = ({ variant = 'hero' }) => (
  <div aria-hidden="true" className="floating-stickers" data-variant={variant}>
    {shapes.map(({ ghost, shape, tone }, index) => (
      <span
        className={`floating-stickers__shape floating-stickers__shape--${tone}${ghost ? ' floating-stickers__shape--ghost' : ''}`}
        key={`${shape}-${index}`}
      >
        <FloatingShape ghost={ghost} shape={shape} />
      </span>
    ))}
  </div>
)

export default FloatingStickers

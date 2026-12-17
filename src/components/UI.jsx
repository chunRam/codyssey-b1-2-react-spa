import { Link } from 'react-router-dom'
import { ArrowLeft, CircleAlert, Clapperboard, LoaderCircle, Star, ChevronDown } from 'lucide-react'
export function Button({ busy, children, variant = 'primary', ...props }) {
  return (
    <button type="button" className={'btn ' + variant} {...props} disabled={busy || props.disabled}>
      {busy ? (
        <>
          <LoaderCircle className="spin" />
          처리 중…
        </>
      ) : (
        children
      )}
    </button>
  )
}
export function Feedback({ loading, error, retry, title, children }) {
  if (loading)
    return (
      <div className="feedback" role="status">
        <LoaderCircle className="spin" />
        불러오는 중…
      </div>
    )
  return (
    <div className="feedback" role={error ? 'alert' : 'status'}>
      {error ? <CircleAlert /> : <Clapperboard />}
      <h2>{error || title}</h2>
      {retry ? <Button onClick={retry}>다시 시도</Button> : children}
    </div>
  )
}
export function Field({ id, label, error, children, hint }) {
  return (
    <div className="field">
      <div className="label">
        <label htmlFor={id}>{label}</label>
        <small>{hint}</small>
      </div>
      {children}
      {error && (
        <small role="alert" id={id + '-error'}>
          {error}
        </small>
      )}
    </div>
  )
}
export function Select({ options, ...props }) {
  return (
    <div className="select">
      <select {...props}>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </div>
  )
}
export function Back({ to = '/films', children = '목록으로' }) {
  return (
    <Link className="back" to={to}>
      <ArrowLeft size={17} />
      {children}
    </Link>
  )
}
export function Poster({ film }) {
  return (
    <div className={'poster art' + film.poster} aria-hidden="true">
      <img src={'/posters/' + film.poster + '.webp'} alt="" />
      <span>{film.title}</span>
    </div>
  )
}
export function Rating({ value, onChange }) {
  const stars = [1, 2, 3, 4, 5]
  return (
    <div
      className="stars"
      role={onChange ? 'group' : 'img'}
      aria-label={onChange ? '별점 선택' : value + '점'}
    >
      {stars.map((n) => {
        const star = (
          <Star
            size={onChange ? 29 : 16}
            fill="currentColor"
            className={value >= n ? 'gold' : ''}
          />
        )
        return onChange ? (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-pressed={value === n}
            aria-label={n + '점'}
          >
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        )
      })}
    </div>
  )
}

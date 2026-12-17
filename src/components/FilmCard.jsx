import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useState } from 'react'
import { Poster, Rating } from './UI'
import { saveFilm, errorMessage, readFilms } from '../lib/firebase'
import { useSession } from '../hooks/session'

export default function FilmCard({ film, onChange, from }) {
  const { uid } = useSession()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function toggle() {
    setBusy(true)
    setError('')
    try {
      await saveFilm(uid, { favorite: !film.favorite }, film)
      onChange(film.id, await readFilms(uid, film.id))
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <article>
      <Link to={'/films/' + film.id} state={{ from }}>
        <Poster film={film} />
        <h3>{film.title}</h3>
        <div className="meta">
          <Rating value={film.rating} />
          <time>{film.watched.replaceAll('-', '.')}</time>
        </div>
      </Link>
      <button
        className="heart"
        aria-pressed={film.favorite}
        aria-label={film.title + ' 좋아요'}
        onClick={toggle}
        disabled={busy}
      >
        <Heart size={18} fill={film.favorite ? 'currentColor' : 'none'} />
      </button>
      {error && <small role="alert">{error}</small>}
    </article>
  )
}

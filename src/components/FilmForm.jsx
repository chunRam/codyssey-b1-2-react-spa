import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { genres, posters, today, validate } from '../lib/films'
import { saveFilm, errorMessage } from '../lib/firebase'
import { Button, Field, Poster, Rating, Select } from './UI'
import { useSession } from '../hooks/session'

export default function FilmForm({ initial }) {
  const navigate = useNavigate()
  const { uid } = useSession()
  const [film, setFilm] = useState(() => {
    const defaults = {
      title: '',
      genre: '',
      watched: today(),
      note: '',
      rating: 0,
      poster: 0,
      favorite: false,
    }
    if (initial) for (const key of Object.keys(defaults)) defaults[key] = initial[key]
    return defaults
  })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  function change(key, value) {
    setFilm({ ...film, [key]: value })
    setErrors({ ...errors, [key]: null, request: null })
  }
  function bind(id) {
    return {
      id,
      value: film[id],
      onChange: (e) => change(id, e.target.value),
      'aria-invalid': !!errors[id],
      'aria-describedby': errors[id] ? id + '-error' : undefined,
    }
  }
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const invalid = validate(film)
    setErrors(invalid)
    if (Object.keys(invalid).length) return
    setBusy(true)
    try {
      const id = await saveFilm(
        uid,
        { ...film, title: film.title.trim(), note: film.note.trim() },
        initial,
      )
      navigate('/films/' + id, { replace: true })
    } catch (e) {
      setErrors({ request: errorMessage(e) })
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} noValidate>
      <fieldset className="editor panel" disabled={busy}>
        <div className="covers">
          <Poster film={{ ...film, title: film.title || '영화 제목' }} />
          <h3>포스터 선택</h3>
          <div className="thumbs">
            {posters.map((name, i) => (
              <button
                key={name}
                aria-label={name}
                aria-pressed={film.poster === i}
                type="button"
                onClick={() => change('poster', i)}
              >
                <img alt={name} src={'/posters/' + i + '.webp'} />
              </button>
            ))}
          </div>
        </div>
        <div className="fields">
          <Field id="title" label="영화 제목" error={errors.title} hint={film.title.length + '/60'}>
            <input
              {...bind('title')}
              maxLength={60}
              required
              placeholder="영화 제목을 입력하세요"
            />
          </Field>
          <div className="pair">
            <Field id="watched" label="관람일" error={errors.watched}>
              <input {...bind('watched')} type="date" required max={today()} />
            </Field>
            <Field id="genre" label="장르" error={errors.genre}>
              <Select
                {...bind('genre')}
                required
                options={[['', '장르 선택'], ...genres.map((g) => [g, g])]}
              />
            </Field>
          </div>
          <div className="pair">
            <div className="field">
              별점
              <Rating value={film.rating} onChange={(n) => change('rating', n)} />
              {errors.rating && <small role="alert">{errors.rating}</small>}
            </div>
            <label className="check">
              <input
                type="checkbox"
                checked={film.favorite}
                onChange={(e) => change('favorite', e.target.checked)}
              />
              좋아요
            </label>
          </div>
          <Field id="note" label="감상평" error={errors.note} hint={film.note.length + '/1,500'}>
            <textarea
              {...bind('note')}
              maxLength={1500}
              required
              placeholder="기억에 남는 장면이나 감상을 남겨 보세요."
            />
          </Field>
          {errors.request && <p role="alert">{errors.request}</p>}
          <div className="actions">
            {!busy && (
              <Link className="btn secondary" to={initial ? '/films/' + initial.id : '/films'}>
                취소
              </Link>
            )}
            <Button type="submit" busy={busy}>
              <Check />
              {initial ? '수정 완료' : '기록 저장'}
            </Button>
          </div>
        </div>
      </fieldset>
    </form>
  )
}

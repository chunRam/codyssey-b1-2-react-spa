import { useState, useRef } from 'react'
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom'
import { Heart, Pencil, Trash2 } from 'lucide-react'
import { Back, Button, Feedback, Poster, Rating } from '../components/UI'
import FilmForm from '../components/FilmForm'
import { useFilms } from '../hooks/useFilms'
import { useSession } from '../hooks/session'
import { removeFilm, errorMessage } from '../lib/firebase'

function RecordLoader({ children }) {
  const { id } = useParams()
  const { data, loading, error, retry } = useFilms(id)
  if (loading || error) return <Feedback loading={loading} error={error} retry={retry} />
  return data ? (
    children(data)
  ) : (
    <Feedback title="영화 기록을 찾을 수 없습니다">
      <Back />
    </Feedback>
  )
}
export function Editor({ edit }) {
  const { id } = useParams()
  return (
    <div className="narrow">
      <Back to={edit ? '/films/' + id : '/films'}>{edit ? '상세로' : '목록으로'}</Back>
      <h1>{edit ? '기록 수정' : '기록 추가'}</h1>
      {edit ? <RecordLoader>{(film) => <FilmForm initial={film} />}</RecordLoader> : <FilmForm />}
    </div>
  )
}

function DeleteButton({ film }) {
  const { uid } = useSession()
  const navigate = useNavigate()
  const dialog = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function confirm() {
    setBusy(true)
    try {
      await removeFilm(uid, film)
      navigate('/films', { replace: true })
    } catch (e) {
      setError(errorMessage(e))
      setBusy(false)
    }
  }
  return (
    <>
      <Button variant="secondary" onClick={() => dialog.current.showModal()}>
        <Trash2 />
        삭제
      </Button>
      <dialog
        ref={dialog}
        className="panel"
        aria-labelledby="confirm-title"
        onCancel={(e) => {
          if (busy) e.preventDefault()
        }}
      >
        <h2 id="confirm-title">기록을 삭제할까요?</h2>
        <p>삭제한 기록은 복구할 수 없습니다.</p>
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          <Button disabled={busy} variant="secondary" onClick={() => dialog.current.close()}>
            취소
          </Button>
          <Button variant="danger" busy={busy} onClick={confirm}>
            삭제 확인
          </Button>
        </div>
      </dialog>
    </>
  )
}
export function Detail() {
  const { state } = useLocation()
  return (
    <div className="narrow">
      <Back to={state?.from} />
      <RecordLoader>
        {(film) => (
          <section className="panel detail">
            <Poster film={film} />
            <div className="review">
              <small>
                {film.genre}　·　{film.watched.replaceAll('-', '.')} 관람
              </small>
              <h1>
                {film.title}{' '}
                {film.favorite && (
                  <Heart className="pink" fill="currentColor" aria-label="좋아요" />
                )}
              </h1>
              <Rating value={film.rating} />
              <p>{film.note}</p>
              <div className="actions">
                <DeleteButton film={film} />
                <Link className="btn primary" to={'/films/' + film.id + '/edit'}>
                  <Pencil />
                  수정
                </Link>
              </div>
            </div>
          </section>
        )}
      </RecordLoader>
    </div>
  )
}

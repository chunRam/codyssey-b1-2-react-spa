import { useMemo, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Film, Star, Heart, Search, Plus } from 'lucide-react'
import { Button, Feedback, Select } from '../components/UI'
import FilmCard from '../components/FilmCard'
import { filterFilms, genres } from '../lib/films'
import { useFilms } from '../hooks/useFilms'

function Overview({ films }) {
  const average = films.length
    ? (films.reduce((a, b) => a + b.rating, 0) / films.length).toFixed(1)
    : '–'
  return (
    <section className="hero">
      <h1>나의 영화 기록</h1>
      <div className="stats">
        <span>
          <Film />
          관람 <b>{films.length}편</b>
        </span>
        <span>
          <Star fill="currentColor" className="gold" />
          평균 <b>{average}</b>
        </span>
        <span>
          <Heart fill="currentColor" className="pink" />
          좋아요 <b>{films.filter((f) => f.favorite).length}편</b>
        </span>
      </div>
    </section>
  )
}
export default function Library({ favorites = false }) {
  const { data, loading, error, retry } = useFilms()
  const [changes, setChanges] = useState({})
  const [params, setParams] = useSearchParams()
  const { pathname, search } = useLocation()
  const query = params.get('q') || '',
    genre = params.get('genre') || '',
    sort = params.get('sort') || ''
  function update(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const films = useMemo(
    () => data?.map((film) => (film.id in changes ? changes[film.id] : film)).filter(Boolean) || [],
    [data, changes],
  )
  const visible = useMemo(
    () => filterFilms(films, { favorites, query, genre, sort }),
    [films, favorites, query, genre, sort],
  )
  if (loading || error) return <Feedback loading={loading} error={error} retry={retry} />
  return (
    <>
      <Overview films={films} />
      <div className="toolbar">
        <h2>
          {favorites ? '좋아요' : '전체 기록'} <span>{visible.length}</span>
        </h2>
        <div className="search">
          <Search size={18} />
          <input
            aria-label="영화 제목 검색"
            type="search"
            placeholder="영화 제목 검색"
            value={query}
            onChange={(e) => update('q', e.target.value)}
          />
        </div>
        <Select
          aria-label="장르 필터"
          options={[['', '전체 장르'], ...genres.map((g) => [g, g])]}
          value={genre}
          onChange={(e) => update('genre', e.target.value)}
        />
        <Select
          aria-label="정렬"
          options={[
            ['', '최신순'],
            ['rating', '별점순'],
            ['title', '제목순'],
          ]}
          value={sort}
          onChange={(e) => update('sort', e.target.value)}
        />
      </div>
      {visible.length ? (
        <section className="grid">
          {visible.map((film) => (
            <FilmCard
              key={film.id}
              film={film}
              from={pathname + search}
              onChange={(id, value) => setChanges((old) => ({ ...old, [id]: value }))}
            />
          ))}
        </section>
      ) : query || genre ? (
        <Feedback title="조건에 맞는 영화가 없습니다">
          <Button onClick={() => setParams({})}>필터 초기화</Button>
        </Feedback>
      ) : favorites ? (
        <Feedback title="좋아요를 누른 영화가 없습니다">
          <Link className="btn primary" to="/films">
            내 기록 보기
          </Link>
        </Feedback>
      ) : (
        <Feedback title="첫 영화를 기록해 보세요">
          <Link to="/films/new" className="btn primary">
            <Plus />
            기록 추가
          </Link>
        </Feedback>
      )}
    </>
  )
}

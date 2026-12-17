export const genres = ['드라마', '로맨스', 'SF', '모험', '애니메이션', '스릴러', '코미디', '기타']
export const posters = [
  '궤도',
  '바다',
  '열차',
  '숲',
  '거리',
  '산맥',
  '노을',
  '정원',
  '설원',
  '도시',
]
export const samples = [
  [
    '궤도 너머',
    'SF',
    5,
    true,
    '끝없이 먼 곳으로 떠난 주인공에게 가장 선명했던 건 집 앞의 풍경이었다. 엔딩의 긴 침묵까지 오래 기억하고 싶다.',
  ],
  [
    '여름의 조각',
    '로맨스',
    4,
    false,
    '두 사람이 자전거로 해안 도로를 달릴 때 나도 그 여름을 지나온 듯했다. 파도 소리와 기타 선율이 잘 어울린다.',
  ],
  [
    '마지막 열차',
    '스릴러',
    4,
    true,
    '하나의 객실에서 시선만으로 쌓아 올린 긴장감. 두 번째 관람에는 창문에 비친 장면들을 유심히 보고 싶다.',
  ],
  [
    '달빛 정원',
    '애니메이션',
    5,
    false,
    '작은 불빛이 하나씩 숲을 밝혀 가는 순간이 아름다웠다. 그림책을 한 장씩 넘기는 기분으로 봤다.',
  ],
  [
    '새벽 두 시',
    '드라마',
    4,
    false,
    '잠들지 못한 사람들이 나눈 짧은 대화들. 빗소리와 보랏빛 거리의 잔상이 남는다.',
  ],
  ['바람의 능선', '모험', 3, false, '능선 위에서 처음 해가 떠오르던 장면만으로도 충분했다.'],
  [
    '오렌지빛 오후',
    '코미디',
    4,
    true,
    '엇갈리는 약속이 이렇게 재미있을 줄이야. 마지막 장면에서 결국 웃음이 터졌다.',
  ],
  ['봄의 편지', '로맨스', 5, false, '한 문장의 편지가 이어 준 두 사람의 계절을 따라갔다.'],
  ['눈의 경계', '모험', 4, false, '눈보라 너머 드러난 봉우리와 고요함이 주는 해방감.'],
  [
    '푸른 밤',
    '드라마',
    3,
    false,
    '낯선 도시의 밤을 함께 걷는 동안 조금씩 가까워지는 두 친구가 인상적이었다.',
  ],
].map(([title, genre, rating, favorite, note], poster) => ({
  title,
  genre,
  rating,
  favorite,
  note,
  poster,
  watched: '2026-05-' + String(28 - poster * 3).padStart(2, '0'),
}))

export function today() {
  const date = new Date()
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export function validate(film) {
  const errors = {}
  if (!film.title.trim() || film.title.length > 60)
    errors.title = '영화 제목을 1~60자로 입력해 주세요.'
  if (!film.note.trim() || film.note.length > 1500)
    errors.note = '감상평을 1~1,500자로 입력해 주세요.'
  if (
    !film.watched ||
    film.watched < '0001-01-01' ||
    film.watched > today() ||
    !/^\d{4}-\d{2}-\d{2}$/.test(film.watched) ||
    !Number.isFinite(Date.parse(film.watched)) ||
    new Date(film.watched).toISOString().slice(0, 10) !== film.watched
  )
    errors.watched = '오늘까지의 관람일을 선택해 주세요.'
  if (!Number.isInteger(film.rating) || film.rating < 1 || film.rating > 5)
    errors.rating = '별점을 선택해 주세요.'
  if (!genres.includes(film.genre)) errors.genre = '장르를 선택해 주세요.'
  return errors
}

export function filterFilms(films, { favorites, query, genre, sort }) {
  const search = query.trim().toLowerCase()
  return films
    .filter(
      (film) =>
        (!favorites || film.favorite) &&
        (!genre || film.genre === genre) &&
        film.title.toLowerCase().includes(search),
    )
    .sort((a, b) => {
      if (sort === 'rating' && a.rating !== b.rating) return b.rating - a.rating
      if (sort === 'title') return a.title.localeCompare(b.title, 'ko')
      return b.watched.localeCompare(a.watched) || b.createdAt.toMillis() - a.createdAt.toMillis()
    })
}

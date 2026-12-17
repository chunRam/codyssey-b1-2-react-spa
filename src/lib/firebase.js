import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import {
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore/lite'
import { samples } from './films'

export const local = import.meta.env.DEV || import.meta.env.MODE === 'demo'
const app = initializeApp(
  local
    ? { projectId: 'demo-cinelog-b12', apiKey: 'demo-cinelog-b12', appId: 'demo-cinelog-b12' }
    : {
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        appId: import.meta.env.VITE_FIREBASE_APP_ID,
      },
)
export const auth = getAuth(app)
const db = getFirestore(app)
if (local) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

const films = (uid) => collection(db, 'users', uid, 'films')
const withId = (snap) => ({ ...snap.data(), id: snap.id })
const timestamps = () => ({ createdAt: serverTimestamp(), updatedAt: serverTimestamp() })

// 로컬 게스트 한 명당 한 번만 예제 문서와 초기화 표시를 함께 커밋한다.
export async function initializeGuest(user) {
  if (!local || !user.isAnonymous) return
  const ref = doc(db, 'users', user.uid)
  await runTransaction(
    db,
    async (tx) => {
      if ((await tx.get(ref)).exists()) return
      tx.set(ref, { initialized: true })
      for (const film of samples) tx.set(doc(films(user.uid)), { ...film, ...timestamps() })
    },
    { maxAttempts: 2 },
  )
}
export async function readFilms(uid, id) {
  if (id === undefined) return (await getDocs(films(uid))).docs.map(withId)
  if (!/^[A-Za-z0-9]{20}$/.test(id)) return null
  const snap = await getDoc(doc(films(uid), id))
  return snap.exists() ? withId(snap) : null
}

export async function saveFilm(uid, film, initial) {
  const ref = initial ? doc(films(uid), initial.id) : doc(films(uid))
  await runTransaction(
    db,
    async (tx) => {
      if (initial) {
        await checkVersion(tx, ref, initial)
        tx.update(ref, { ...film, updatedAt: serverTimestamp() })
      } else tx.set(ref, { ...film, ...timestamps() })
    },
    { maxAttempts: 2 },
  )
  return ref.id
}

async function checkVersion(tx, ref, film) {
  const current = await tx.get(ref)
  if (!current.exists() || !current.data().updatedAt.isEqual(film.updatedAt))
    throw new Error('conflict')
}

export async function removeFilm(uid, film) {
  const ref = doc(films(uid), film.id)
  await runTransaction(
    db,
    async (tx) => {
      await checkVersion(tx, ref, film)
      tx.delete(ref)
    },
    { maxAttempts: 2 },
  )
}

export function errorMessage(error) {
  if (error.message === 'conflict')
    return '다른 화면에서 기록이 변경되었습니다. 새로고침 후 확인해 주세요.'
  if (error.code === 'permission-denied')
    return '접근 권한이 없습니다. 로그인 상태를 확인해 주세요.'
  if (error.code === 'auth/email-already-in-use') return '이미 가입한 이메일입니다.'
  if (
    [
      'auth/invalid-credential',
      'auth/user-not-found',
      'auth/wrong-password',
      'auth/invalid-email',
    ].includes(error.code)
  )
    return '이메일과 비밀번호를 확인해 주세요.'
  if (error.code === 'auth/weak-password') return '비밀번호는 6자 이상 입력해 주세요.'
  if (error.code === 'auth/too-many-requests') return '요청이 많습니다. 잠시 후 다시 시도해 주세요.'
  return '요청에 실패했습니다. 서버 연결을 확인하고 다시 시도해 주세요.'
}

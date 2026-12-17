import test, { before, after } from 'node:test'
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing'
import {
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  setLogLevel,
} from 'firebase/firestore'
import { samples } from '../src/lib/films.js'
setLogLevel('error')
const uid = 'rules-' + crypto.randomUUID()
const path = 'users/' + uid + '/films'
const film = { ...samples[0], createdAt: serverTimestamp(), updatedAt: serverTimestamp() }
let env, owner, other, guest
before(async () => {
  // 실행 중인 에뮬레이터의 규칙을 그대로 검사한다. 다른 사용자의 테스트 데이터는 건드리지 않는다.
  env = await initializeTestEnvironment({
    projectId: 'demo-cinelog-b12',
    firestore: { host: '127.0.0.1', port: 8080 },
  })
  owner = env.authenticatedContext(uid).firestore()
  other = env.authenticatedContext('other-' + uid).firestore()
  guest = env.unauthenticatedContext().firestore()
})
after(async () => {
  await env?.cleanup()
})

test('소유자 CRUD 및 비로그인·타 계정의 단건, 목록, 쓰기 차단', async () => {
  const ref = doc(owner, path, 'owned')
  await assertSucceeds(setDoc(ref, film))
  await assertSucceeds(getDocs(collection(owner, path)))
  await assertSucceeds(getDoc(ref))
  for (const db of [other, guest]) {
    await assertFails(getDocs(collection(db, path)))
    await assertFails(getDoc(doc(db, path, 'owned')))
    await assertFails(setDoc(doc(db, path, 'another'), film))
    await assertFails(
      updateDoc(doc(db, path, 'owned'), { title: '변경', updatedAt: serverTimestamp() }),
    )
    await assertFails(deleteDoc(doc(db, path, 'owned')))
    await assertFails(getDoc(doc(db, 'users', uid)))
  }
  await assertSucceeds(updateDoc(ref, { rating: 2, updatedAt: serverTimestamp() }))
  await assertFails(updateDoc(ref, { createdAt: new Date(0), updatedAt: serverTimestamp() }))
  await assertSucceeds(deleteDoc(ref))
})
test('위조된 필드·범위·시간·공백 문자열 거부', async () => {
  for (const invalid of [
    { admin: true },
    { note: '  \n  ' },
    { title: '   ' },
    { title: 'a'.repeat(61) },
    { note: 'x'.repeat(1501) },
    { rating: 3.5 },
    { rating: 0 },
    { rating: 6 },
    { genre: '없음' },
    { poster: 10 },
    { favorite: 1 },
    { watched: '2026-13-99' },
    { createdAt: new Date(0) },
    { updatedAt: new Date(0) },
  ]) {
    await assertFails(setDoc(doc(owner, path, 'bad'), { ...film, ...invalid }))
  }
  await assertFails(setDoc(doc(owner, 'users', uid), { initialized: true, extra: 1 }))
})

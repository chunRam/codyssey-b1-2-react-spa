import { useState } from 'react'
import { Navigate, useLocation, Link } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  linkWithCredential,
  EmailAuthProvider,
} from 'firebase/auth'
import { auth, errorMessage } from '../lib/firebase'
import { Brand } from '../components/Layout'
import { Back, Button, Field } from '../components/UI'
import { useSession } from '../hooks/session'

function Credentials({ register, action, busy }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        action(email.trim(), password)
      }}
    >
      <Field id="email" label="이메일">
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Field id="password" label="비밀번호">
        <input
          id="password"
          type="password"
          placeholder="6자 이상"
          autoComplete={register ? 'new-password' : 'current-password'}
          minLength={6}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <Button type="submit" busy={busy}>
        {register ? '회원가입' : '로그인'}
      </Button>
    </form>
  )
}
export function Account() {
  const user = useSession()
  const { state, pathname } = useLocation()
  const [register, setRegister] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [linked, setLinked] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const anonymous = user?.isAnonymous && !linked
  async function run(fn) {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }
  if (user && pathname === '/login')
    return <Navigate replace to={state?.from === '/profile' ? '/films' : state?.from || '/films'} />
  return (
    <section className="account panel">
      {user ? <Back /> : <Brand />}
      <h1>{user ? '내 계정' : register ? '회원가입' : '로그인'}</h1>
      {user ? (
        <>
          <p>
            {anonymous
              ? '게스트로 사용 중입니다. 로그아웃하거나 브라우저 데이터를 지우면 게스트 기록에 다시 접근할 수 없습니다. 회원가입하면 기록이 유지됩니다.'
              : user.email}
          </p>
          {anonymous && (
            <Credentials
              register
              busy={busy}
              action={(email, password) =>
                run(async () => {
                  await linkWithCredential(user, EmailAuthProvider.credential(email, password))
                  setConfirm(false)
                  setLinked(true)
                })
              }
            />
          )}
          {confirm && <p>게스트 기록에 다시 접근할 수 없게 됩니다. 로그아웃할까요?</p>}
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => {
              if (anonymous && !confirm) {
                setConfirm(true)
                return
              }
              run(() => {
                localStorage.setItem('signedOut', '1')
                return signOut(auth)
              })
            }}
          >
            {confirm ? '로그아웃 확인' : '로그아웃'}
          </Button>
          {confirm && (
            <Button variant="quiet" onClick={() => setConfirm(false)}>
              취소
            </Button>
          )}
        </>
      ) : (
        <>
          <Credentials
            register={register}
            busy={busy}
            action={(email, password) =>
              run(() =>
                (register ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(
                  auth,
                  email,
                  password,
                ),
              )
            }
          />
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => run(() => signInAnonymously(auth))}
          >
            게스트로 시작
          </Button>
          <button
            className="text"
            disabled={busy}
            onClick={() => {
              setRegister(!register)
              setError('')
            }}
          >
            {register ? '로그인으로 돌아가기' : '새 계정 만들기'}
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
export function NotFound() {
  return (
    <section className="feedback">
      <h1>404 · 페이지를 찾을 수 없습니다</h1>
      <Link className="btn primary" to="/">
        홈으로
      </Link>
    </section>
  )
}

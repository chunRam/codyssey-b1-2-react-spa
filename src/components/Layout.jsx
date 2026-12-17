import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Clapperboard, Heart, Plus, UserRound } from 'lucide-react'
import { useEffect } from 'react'
export function Brand() {
  return (
    <Link to="/" className="brand">
      <Clapperboard size={30} strokeWidth={2.4} />
      시네로그
    </Link>
  )
}
export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <>
      <header>
        <div className="wrap bar">
          <Brand />
          <nav>
            <NavLink to="/films">내 기록</NavLink>
            <NavLink to="/favorites">
              <Heart size={17} />
              좋아요
            </NavLink>
          </nav>
          <Link className="btn primary" to="/films/new">
            <Plus />
            기록 추가
          </Link>
          <NavLink className="profile" aria-label="내 계정" to="/profile">
            <UserRound size={21} />
          </NavLink>
        </div>
      </header>
      <main className="wrap" key={pathname}>
        <Outlet />
      </main>
    </>
  )
}

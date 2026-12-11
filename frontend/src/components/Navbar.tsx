import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const subLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs font-medium tracking-wide transition-colors ${
      isActive ? 'text-white underline decoration-[#F84464] decoration-2 underline-offset-4' : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Main white top bar */}
      <div className="bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-1.5 text-xl font-bold tracking-tight text-[#333545]">
            <span>event</span>
            <span className="rounded bg-[#F84464] px-1.5 py-0.5 text-sm font-bold text-white">
              box
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="hidden text-sm text-slate-600 sm:inline">
                  Hi, <span className="font-medium text-slate-900">{user.name}</span>
                  {isAdmin && (
                    <span className="ml-2 rounded bg-rose-50 px-2 py-0.5 text-xs font-semibold text-[#F84464]">
                      Admin
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#F84464] hover:text-[#F84464]"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-[#F84464]">
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-md bg-[#F84464] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#e03554]"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BookMyShow-style dark charcoal secondary navigation */}
      {user && (
        <div className="bg-[#333545]">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
            <nav className="flex items-center gap-6">
              <NavLink to="/" className={subLinkClass} end>
                Events
              </NavLink>
              <NavLink to="/bookings" className={subLinkClass}>
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={subLinkClass}>
                  Admin Panel
                </NavLink>
              )}
            </nav>
            <span className="hidden text-xs text-slate-400 sm:inline">
              Live Concerts · Conferences · Sports · Theatre
            </span>
          </div>
        </div>
      )}
    </header>
  );
}

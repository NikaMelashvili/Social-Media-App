import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clearSession, getSession } from './lib/auth';
import { LogOutIcon, PlusIcon } from './components/Icons';

function App() {
  const navigate = useNavigate();
  useLocation(); // re-render on navigation so the session state stays current
  const session = getSession();

  const logout = () => {
    clearSession();
    navigate('/', { replace: true });
  };

  return (
    <div className='app'>
      <header className='topbar'>
        <div className='topbar-inner'>
          <Link to={session ? '/feed' : '/'} className='brand'>
            Social
          </Link>
          {session && (
            <nav className='topbar-actions'>
              <Link to='/publish' className='btn btn-sm'>
                <PlusIcon width={18} height={18} />
                <span>New post</span>
              </Link>
              <button
                className='icon-btn'
                onClick={logout}
                aria-label='Log out'
                title={`Log out ${session.username}`}
              >
                <LogOutIcon />
              </button>
            </nav>
          )}
        </div>
      </header>
      <main className='container'>
        <Outlet />
      </main>
    </div>
  );
}

export default App;

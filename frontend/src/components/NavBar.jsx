import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/NavBar.css';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const brandTarget = !token ? '/' : role === 'agent' ? '/agent' : '/my-parcels';

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to={brandTarget} className="navbar__brand">
          <span className="navbar__brand-mark" aria-hidden="true">
            SP
          </span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar__links" aria-label="Main navigation">
          {!token ? (
            <>
              <Link to="/" className="navbar__link">
                Login
              </Link>
              <Link to="/register" className="navbar__link">
                Register
              </Link>
            </>
          ) : (
            <>
              {role !== 'agent' && (
                <>
                  <Link to="/book" className="navbar__link">
                    Book Parcel
                  </Link>
                  <Link to="/my-parcels" className="navbar__link">
                    My Parcels
                  </Link>
                </>
              )}
              {role === 'agent' && (
                <Link to="/agent" className="navbar__link">
                  Agent Panel
                </Link>
              )}
              <span className="navbar__user">
                {customer?.name || 'User'} ({role})
              </span>
              <button type="button" className="btn btn--secondary navbar__logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default NavBar;

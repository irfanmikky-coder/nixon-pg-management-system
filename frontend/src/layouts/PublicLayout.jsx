import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Building2, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PublicLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const dashboardPath = user?.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand-logo">
            <span className="brand-mark">
              <Building2 size={20} />
            </span>
            <span>NIXON PG</span>
          </Link>

          <nav className="nav-links">
            <NavLink to="/" end className="nav-link">
              Home
            </NavLink>
            <NavLink to="/rooms" className="nav-link">
              Rooms & Availability
            </NavLink>
            <NavLink to="/facilities" className="nav-link">
              Facilities
            </NavLink>
            <NavLink to="/about" className="nav-link">
              About Nixon PG
            </NavLink>
            <NavLink to="/contact" className="nav-link">
              Contact
            </NavLink>
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <Link to={dashboardPath} className="btn btn-primary btn-sm">
                  <LayoutDashboard size={15} />
                  <span>{user.role === 'ADMIN' ? 'Admin' : 'Dashboard'}</span>
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm hide-xs">
                  <LogOut size={15} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm hide-xs">
                  Register
                </Link>
              </>
            )}
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mobile-nav-drawer">
            <NavLink to="/" end className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/rooms" className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
              Rooms & Availability
            </NavLink>
            <NavLink to="/facilities" className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
              Facilities
            </NavLink>
            <NavLink to="/about" className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
              About Nixon PG
            </NavLink>
            <NavLink to="/contact" className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
              Contact
            </NavLink>
            {user ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 8, width: '100%' }}
                onClick={() => {
                  setMenuOpen(false);
                  handleLogout();
                }}
              >
                <LogOut size={15} /> Logout
              </button>
            ) : (
              <div className="flex-center" style={{ marginTop: 8 }}>
                <Link to="/login" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => setMenuOpen(false)}>
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container">
          <div className="flex-between" style={{ alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.15rem', color: '#fff', marginBottom: 8 }}>
                NIXON PG
              </div>
              <p style={{ margin: 0, maxWidth: 380, fontSize: '0.88rem', color: '#94a3b8' }}>
                Single-property Paying Guest accommodation offering 5 well-maintained floors, 25 rooms,
                and 80 beds with transparent availability and resident care.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <strong style={{ color: '#fff' }}>Quick Links</strong>
                <Link to="/rooms">Browse Rooms</Link>
                <Link to="/facilities">Facilities</Link>
                <Link to="/about">About Building</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <strong style={{ color: '#fff' }}>Account</strong>
                <Link to="/login">Sign In</Link>
                <Link to="/register">Customer Sign Up</Link>
                <Link to="/contact">Contact Desk</Link>
              </div>
            </div>
          </div>
          <div
            style={{
              marginTop: 28,
              paddingTop: 18,
              borderTop: '1px solid rgba(255,255,255,0.1)',
              fontSize: '0.82rem',
              color: '#94a3b8',
            }}
          >
            © {new Date().getFullYear()} NIXON PG – Single Property Room Booking & Management System.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;

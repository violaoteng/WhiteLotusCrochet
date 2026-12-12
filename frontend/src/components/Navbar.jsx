
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom py-3">
      <div className="container">

        <Link className="navbar-brand fw-bold" to="/">
          WhiteLotusCrochet
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#customerNavbar"
          aria-controls="customerNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="customerNavbar">
          <ul className="navbar-nav mx-auto gap-lg-3">

            <li className="nav-item">
              <NavLink className="nav-link" to="/">Home</NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/products">Shop</NavLink>
            </li>

            {user && user.role === 'customer' && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/my-orders">
                  My Orders
                </NavLink>
              </li>
            )}

          </ul>

          <div className="d-flex align-items-center gap-3">
            <Link to="/cart" className="text-dark fs-5">
              <i className="bi bi-bag"></i>
            </Link>

            {user ? (
              <>
                <span className="text-dark">
                  {user.first_name || user.username}
                </span>

                <button
                  className="btn btn-outline-danger"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-outline-success">
                Login
              </Link>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;

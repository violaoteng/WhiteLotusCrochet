import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { path: '/admin/products', label: 'Products', icon: 'bi-bag' },
  { path: '/admin/inventory', label: 'Inventory', icon: 'bi-box-seam' },
  { path: '/admin/customers', label: 'Customers', icon: 'bi-people' },
  { path: '/admin/orders', label: 'Orders', icon: 'bi-cart-check' },
  { path: '/admin/payments', label: 'Payments', icon: 'bi-credit-card' },
  { path: '/admin/reports', label: 'Reports', icon: 'bi-file-earmark-bar-graph' },
];

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">WL</div>
        <div><h4>White Lotus</h4><small>ADMINISTRATION</small></div>
      </div>
      <div className="sidebar-section-label">WORKSPACE</div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink key={link.path} to={link.path} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
            <i className={`bi ${link.icon}`} /><span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-user"><span className="sidebar-avatar">{(user?.first_name || user?.username || 'A').charAt(0).toUpperCase()}</span><div><strong>{user?.first_name || user?.username || 'Administrator'}</strong><small>Administrator</small></div></div>
        <button className="sidebar-logout" onClick={handleLogout}><i className="bi bi-box-arrow-left" /><span>Log out</span></button>
      </div>
    </aside>
  );
}
export default Sidebar;

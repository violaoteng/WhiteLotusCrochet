import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

function AdminLayout() {
  return (
    <div className="admin-layout">
      <Sidebar />
      <main className="admin-main">
        <div className="admin-topbar"><span>WhiteLotusCrochet / Admin</span><span className="admin-topbar-label"><i className="bi bi-shield-check me-2" />Management portal</span></div>
        <div className="admin-content"><Outlet /></div>
      </main>
    </div>
  );
}
export default AdminLayout;

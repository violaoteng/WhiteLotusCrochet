import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrders, getProducts, getUsers, getYarns } from '../../services/api';
import './Dashboard.css';

const money = (value) => Number(value || 0).toLocaleString('en-KE');
const dateLabel = (value) => value ? new Date(value).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

function Dashboard() {
  const [data, setData] = useState({ orders: [], products: [], customers: [], yarns: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([getOrders(), getProducts(), getUsers(), getYarns()])
      .then(([orders, products, users, yarns]) => setData({ orders, products, customers: users.filter((user) => user.role === 'customer'), yarns }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  const paidSales = data.orders.filter((order) => order.payment_status === 'paid').reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  const lowStock = data.yarns.filter((yarn) => yarn.is_low_stock ?? Number(yarn.quantity) <= Number(yarn.reorder_level));
  const stats = [
    { title: 'Paid Sales', value: `KSh ${money(paidSales)}`, icon: 'bi-cash-stack', description: 'From paid orders' },
    { title: 'Total Orders', value: data.orders.length, icon: 'bi-bag-check', description: 'Orders received' },
    { title: 'Customers', value: data.customers.length, icon: 'bi-people', description: 'Registered customers' },
    { title: 'Products', value: data.products.length, icon: 'bi-box-seam', description: 'Products listed' },
  ];
  return <div className="admin-dashboard">
    <div className="admin-page-heading mb-4"><h2>Dashboard</h2><p>Welcome back! Here's what's happening in your crochet shop.</p></div>
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="row g-4 mb-4">{stats.map((stat) => <div className="col-sm-6 col-xl-3" key={stat.title}><div className="dashboard-stat-card"><div className="d-flex justify-content-between"><div><p>{stat.title}</p><h3>{loading ? '—' : stat.value}</h3><small>{stat.description}</small></div><div className="dashboard-stat-icon"><i className={`bi ${stat.icon}`} /></div></div></div></div>)}</div>
    <div className="row g-4"><div className="col-lg-8"><div className="admin-dashboard-card"><div className="d-flex justify-content-between align-items-center mb-3"><h5>Recent Orders</h5><Link to="/admin/orders">View All</Link></div>{loading ? <p>Loading orders...</p> : <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead><tbody>{data.orders.slice(0, 5).map((order) => <tr key={order.id}><td>#{order.id}</td><td>{order.customer_username || `Customer #${order.customer}`}</td><td>{dateLabel(order.order_date)}</td><td>KSh {money(order.total_amount)}</td><td><span className={`dashboard-order-status ${order.status}`}>{order.status.replace('_', ' ')}</span></td></tr>)}{!data.orders.length && <tr><td colSpan="5" className="text-center py-3">No orders yet.</td></tr>}</tbody></table></div>}</div></div>
      <div className="col-lg-4"><div className="admin-dashboard-card"><div className="d-flex justify-content-between align-items-center mb-3"><h5>Low Stock Alerts</h5><Link to="/admin/inventory">View All</Link></div>{loading ? <p>Loading inventory...</p> : lowStock.slice(0, 5).map((item) => <div className="low-stock-item" key={item.id}><div><h6>{item.name}</h6><small>{item.brand} {item.colour}</small></div><span className={Number(item.quantity) === 0 ? 'out-stock' : 'low-stock'}>{Number(item.quantity) === 0 ? 'Out of Stock' : `${item.quantity} ${item.unit} left`}</span></div>)}{!loading && !lowStock.length && <p className="text-muted">No low-stock items.</p>}</div></div></div>
    <div className="admin-dashboard-card mt-4"><h5 className="mb-3">Quick Actions</h5><div className="d-flex flex-wrap gap-3"><Link to="/admin/products" className="admin-action-btn"><i className="bi bi-plus-circle me-2" />Add Product</Link><Link to="/admin/inventory" className="admin-action-btn"><i className="bi bi-box-seam me-2" />Manage Inventory</Link><Link to="/admin/orders" className="admin-action-btn"><i className="bi bi-bag-check me-2" />View Orders</Link></div></div>
  </div>;
}
export default Dashboard;

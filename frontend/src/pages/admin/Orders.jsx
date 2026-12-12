import { useEffect, useState } from 'react';
import { getOrders, markOrderPaid, updateOrderStatus } from '../../services/api';
import './Orders.css';

const statuses = [ ['pending', 'Pending'], ['confirmed', 'Confirmed'], ['in_progress', 'In Progress'], ['ready', 'Ready for Collection'], ['completed', 'Completed'], ['cancelled', 'Cancelled'] ];
const money = (value) => Number(value || 0).toLocaleString('en-KE');
const dateLabel = (value) => value ? new Date(value).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const loadOrders = async () => { setLoading(true); setError(''); try { setOrders(await getOrders()); } catch (err) { setError(err.message); } finally { setLoading(false); } };
  useEffect(() => { loadOrders(); }, []);
  const changeStatus = async (id, status) => { setUpdatingId(id); setError(''); try { const updated = await updateOrderStatus(id, status); setOrders((current) => current.map((order) => order.id === id ? updated : order)); } catch (err) { setError(err.message); } finally { setUpdatingId(null); } };
  const setPaid = async (id) => { setUpdatingId(id); setError(''); try { const updated = await markOrderPaid(id); setOrders((current) => current.map((order) => order.id === id ? updated : order)); } catch (err) { setError(err.message); } finally { setUpdatingId(null); } };
  const pendingCount = orders.filter((order) => order.status === 'pending').length;
  const completedCount = orders.filter((order) => order.status === 'completed').length;
  return <div className="admin-orders-page">
    <div className="admin-page-heading mb-4"><h2>Orders</h2><p>View customer orders and manage their progress.</p></div>
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="row g-3 mb-4"><div className="col-md-4"><div className="order-stat-card"><p>Total Orders</p><h3>{orders.length}</h3></div></div><div className="col-md-4"><div className="order-stat-card"><p>Pending Orders</p><h3>{pendingCount}</h3></div></div><div className="col-md-4"><div className="order-stat-card"><p>Completed Orders</p><h3>{completedCount}</h3></div></div></div>
    <div className="admin-table-card"><h5 className="mb-3">All Orders</h5>{loading ? <p>Loading orders...</p> : <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Order Status</th></tr></thead><tbody>
      {orders.map((order) => <tr key={order.id}><td className="fw-semibold">#{order.id}</td><td><div>{order.customer_username || `Customer #${order.customer}`}</div><small className="text-muted">{order.contact_phone}</small></td><td>{dateLabel(order.order_date)}</td><td>{(order.items || []).map((item) => <div key={item.id} className="order-item-line">{item.product_name} × {item.quantity}</div>)}</td><td className="fw-semibold">KSh {money(order.total_amount)}</td><td><div><span className={`order-payment-status ${order.payment_status === 'paid' ? 'paid' : 'pending'}`}>{order.payment_status.replace('_', ' ')}</span></div>{order.payment_status !== 'paid' && <button className="btn btn-sm btn-link px-0" disabled={updatingId === order.id} onClick={() => setPaid(order.id)}>Mark paid</button>}</td><td><select className={`form-select form-select-sm order-status-select ${order.status}`} value={order.status} disabled={updatingId === order.id} onChange={(e) => changeStatus(order.id, e.target.value)}>{statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></td></tr>)}
      {!orders.length && <tr><td colSpan="7" className="text-center py-4">No orders have been received yet.</td></tr>}
    </tbody></table></div>}</div>
  </div>;
}
export default Orders;

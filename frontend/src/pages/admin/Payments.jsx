import { useEffect, useState } from 'react';
import { getOrders } from '../../services/api';
import './Payments.css';

const money = (value) => Number(value || 0).toLocaleString('en-KE');
const dateLabel = (value) => value ? new Date(value).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

function Payments() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { getOrders().then(setOrders).catch((err) => setError(err.message)).finally(() => setLoading(false)); }, []);
  const paid = orders.filter((order) => order.payment_status === 'paid');
  const unpaid = orders.filter((order) => order.payment_status === 'unpaid');
  const partial = orders.filter((order) => order.payment_status === 'partially_paid');
  const revenue = paid.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  return <div className="admin-payments-page">
    <div className="admin-page-heading mb-4"><h2>Payments</h2><p>Review order payment status and recorded revenue.</p></div>
    <div className="alert alert-info">M-Pesa transaction records will be displayed here after the Daraja integration. For now, this page summarizes payment status stored against customer orders.</div>
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="row g-3 mb-4"><div className="col-md-4"><div className="payment-stat-card"><p>Revenue from Paid Orders</p><h3>KSh {money(revenue)}</h3></div></div><div className="col-md-4"><div className="payment-stat-card"><p>Paid Orders</p><h3>{paid.length}</h3></div></div><div className="col-md-4"><div className="payment-stat-card"><p>Awaiting Payment</p><h3>{unpaid.length + partial.length}</h3></div></div></div>
    <div className="admin-table-card"><h5 className="mb-3">Order Payment Summary</h5>{loading ? <p>Loading payment summary...</p> : <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Order ID</th><th>Customer</th><th>Phone Number</th><th>Amount</th><th>Order Date</th><th>Payment Status</th></tr></thead><tbody>
      {orders.map((order) => <tr key={order.id}><td className="fw-semibold">#{order.id}</td><td>{order.customer_username || `Customer #${order.customer}`}</td><td>{order.contact_phone}</td><td>KSh {money(order.total_amount)}</td><td>{dateLabel(order.order_date)}</td><td><span className={`payment-record-status ${order.payment_status === 'paid' ? 'succeeded' : 'pending'}`}>{order.payment_status.replace('_', ' ')}</span></td></tr>)}
      {!orders.length && <tr><td colSpan="6" className="text-center py-4">No orders to display.</td></tr>}
    </tbody></table></div>}</div>
  </div>;
}
export default Payments;

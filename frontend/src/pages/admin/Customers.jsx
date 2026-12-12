import { useEffect, useState } from 'react';
import { getUsers } from '../../services/api';
import './Customers.css';

const joinedDate = (value) => value ? new Date(value).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
const displayName = (user) => [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username;

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { getUsers().then((users) => setCustomers(users.filter((user) => user.role === 'customer'))).catch((err) => setError(err.message)).finally(() => setLoading(false)); }, []);
  const activeCount = customers.filter((customer) => customer.is_active).length;
  return <div className="admin-customers-page">
    <div className="admin-page-heading mb-4"><h2>Customers</h2><p>View registered customers and their account details.</p></div>
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="row g-3 mb-4"><div className="col-md-6"><div className="customer-stat-card"><p>Total Customers</p><h3>{customers.length}</h3></div></div><div className="col-md-6"><div className="customer-stat-card"><p>Active Customers</p><h3>{activeCount}</h3></div></div></div>
    <div className="admin-table-card"><div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3"><h5 className="mb-0">Registered Customers</h5><span className="product-count">{customers.length} customers</span></div>
      {loading ? <p>Loading customers...</p> : <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Customer</th><th>Email</th><th>Phone Number</th><th>Address</th><th>Date Joined</th><th>Status</th></tr></thead><tbody>
        {customers.map((customer) => <tr key={customer.id}><td className="fw-semibold">{displayName(customer)}</td><td>{customer.email || '-'}</td><td>{customer.phone_number || '-'}</td><td>{customer.address || '-'}</td><td>{joinedDate(customer.date_joined)}</td><td><span className={`customer-status ${customer.is_active ? '' : 'inactive'}`}>{customer.is_active ? 'Active' : 'Inactive'}</span></td></tr>)}
        {!customers.length && <tr><td colSpan="6" className="text-center py-4">No registered customers found.</td></tr>}
      </tbody></table></div>}
    </div>
  </div>;
}
export default Customers;

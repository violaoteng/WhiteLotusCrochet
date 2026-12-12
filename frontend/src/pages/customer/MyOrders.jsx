
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { getMyOrders } from '../../services/api';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getMyOrders();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleDateString('en-KE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatStatus = (status) => {
    if (!status) return 'Unknown';

    return status
      .replaceAll('_', ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const getPaymentClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'paid';
      case 'partially_paid':
        return 'partially-paid';
      case 'unpaid':
      default:
        return 'pending';
    }
  };

  return (
    <div className="container my-orders-page py-5">

      <div className="orders-heading mb-4">
        <h1>My Orders</h1>
        <p>Keep track of your crochet orders and their progress.</p>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border" role="status"></div>
          <p className="mt-3">Loading your orders...</p>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
          <div className="mt-2">
            <Link to="/login">Login again</Link>
          </div>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-orders text-center py-5">
          <i className="bi bi-box-seam"></i>
          <h3>No orders yet</h3>
          <p>
            Your orders will appear here once you make a purchase.
          </p>

          <Link to="/products" className="btn orders-shop-btn">
            Explore Products
          </Link>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="orders-list">

          {orders.map((order) => (
            <div className="order-card mb-4" key={order.id}>

              <div className="order-header d-flex justify-content-between flex-wrap gap-3">
                <div>
                  <h5>Order #{order.id}</h5>
                  <small>
                    Placed on {formatDate(order.order_date)}
                  </small>
                </div>
                <div className="text-end"><small>Order Status</small>
                  <p className={`order-status ${ order.status?.toLowerCase() === 'completed'
                  ? 'delivered'
                  : 'processing'
                 }`} > {formatStatus(order.status)} </p>
                </div>
              </div>

              <hr />

              <div className="order-items">
                {order.items?.map((item) => (
                  <div
                    className="d-flex justify-content-between mb-2"
                    key={item.id}
                  >
                    <span>
                      {item.product_name} × {item.quantity}
                    </span>

                    <span>
                      KSh {Number(item.line_total).toLocaleString('en-KE')}
                    </span>
                  </div>
                ))}
              </div>

              <hr />

              <div className="order-footer d-flex justify-content-between flex-wrap gap-3">

                <div>
                  <small>Payment Status</small>

                  <p className={`payment-status ${getPaymentClass(order.payment_status)}`}>
                    {formatStatus(order.payment_status)}
                  </p>
                </div>

                <div className="text-end">
                  <small>Order Total</small>
                  <h5 className="order-total">
                    KSh {Number(order.total_amount).toLocaleString('en-KE')}
                  </h5>
                </div>

              </div>

            </div>
          ))}

        </div>
      )}

      <Link to="/products" className="continue-shopping-link">
        <i className="bi bi-arrow-left me-2"></i>
        Continue Shopping
      </Link>

    </div>
  );
}

export default MyOrders;

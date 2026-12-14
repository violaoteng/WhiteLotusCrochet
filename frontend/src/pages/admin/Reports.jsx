
import { useEffect, useState } from 'react';
import {
  getOrders,
  getProducts,
  getUsers,
  getYarns
} from '../../services/api';
import './Reports.css';

const money = (value) =>
  Number(value || 0).toLocaleString('en-KE');

function downloadCSV(filename, headers, rows) {
  const escapeCSV = (value) =>
    `"${String(value ?? '').replace(/"/g, '""')}"`;

  const csv = [
    headers.map(escapeCSV).join(','),
    ...rows.map(row => row.map(escapeCSV).join(','))
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

function Reports() {
  const [data, setData] = useState({
    orders: [],
    products: [],
    customers: [],
    yarns: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      getOrders(),
      getProducts(),
      getUsers(),
      getYarns()
    ])
      .then(([orders, products, users, yarns]) => {
        setData({
          orders,
          products,
          customers: users.filter(
            user => user.role === 'customer'
          ),
          yarns
        });
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const generateSalesReport = () => {
    const headers = [
      'Order ID',
      'Customer',
      'Order Date',
      'Total Amount (KSh)',
      'Order Status',
      'Payment Status'
    ];

    const rows = data.orders.map(order => [
      order.id,
      order.customer_username || `Customer #${order.customer}`,
      order.order_date,
      order.total_amount,
      order.status,
      order.payment_status
    ]);

    downloadCSV('WhiteLotus_Sales_Report.csv', headers, rows);
  };

  const generatePaymentsReport = () => {
    const headers = [
      'Order ID',
      'Customer',
      'Amount (KSh)',
      'Payment Status'
    ];

    const rows = data.orders.map(order => [
      order.id,
      order.customer_username || `Customer #${order.customer}`,
      order.total_amount,
      order.payment_status
    ]);

    downloadCSV('WhiteLotus_Payments_Report.csv', headers, rows);
  };

  const generateCustomersReport = () => {
    const headers = [
      'Customer ID',
      'Username',
      'First Name',
      'Last Name',
      'Email',
      'Phone Number'
    ];

    const rows = data.customers.map(user => [
      user.id,
      user.username,
      user.first_name,
      user.last_name,
      user.email,
      user.phone_number
    ]);

    downloadCSV('WhiteLotus_Customers_Report.csv', headers, rows);
  };

  const generateInventoryReport = () => {
    const headers = [
      'Yarn ID',
      'Yarn Name',
      'Brand',
      'Colour',
      'Quantity',
      'Unit',
      'Reorder Level',
      'Stock Status'
    ];

    const rows = data.yarns.map(yarn => {
      const quantity = Number(yarn.quantity);
      const reorder = Number(yarn.reorder_level);

      return [
        yarn.id,
        yarn.name,
        yarn.brand,
        yarn.colour,
        quantity,
        yarn.unit,
        reorder,
        quantity === 0
          ? 'Out of Stock'
          : quantity <= reorder
            ? 'Low Stock'
            : 'Available'
      ];
    });

    downloadCSV('WhiteLotus_Inventory_Report.csv', headers, rows);
  };

  const reports = [
    {
      title: 'Sales & Orders Report',
      description: 'View orders, order dates, amounts and statuses.',
      icon: 'bi-bag-check',
      count: data.orders.length,
      action: generateSalesReport
    },
    {
      title: 'Payments Report',
      description: 'View payment amounts and payment statuses.',
      icon: 'bi-credit-card',
      count: data.orders.length,
      action: generatePaymentsReport
    },
    {
      title: 'Customers Report',
      description: 'View registered customer information.',
      icon: 'bi-people',
      count: data.customers.length,
      action: generateCustomersReport
    },
    {
      title: 'Inventory Report',
      description: 'View yarn quantities and stock levels.',
      icon: 'bi-box-seam',
      count: data.yarns.length,
      action: generateInventoryReport
    }
  ];

  return (
    <div className="admin-reports">
      <div className="admin-page-heading mb-4">
        <h2>Reports</h2>
        <p>Generate and download reports for your crochet shop.</p>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {loading ? (
        <p>Loading report data...</p>
      ) : (
        <>
          <div className="reports-summary mb-4">
            <div>
              <i className="bi bi-file-earmark-bar-graph"></i>
              <div>
                <h5>Business Reports</h5>
                <p>Choose a report below to download your shop data.</p>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {reports.map((report, index) => (
              <div className="col-md-6 col-xl-3" key={index}>
                <div className="report-card">
                  <div className="report-icon">
                    <i className={`bi ${report.icon}`}></i>
                  </div>

                  <h5>{report.title}</h5>
                  <p>{report.description}</p>

                  <small>
                    {report.count} records available
                  </small>

                  <button
                    className="report-download-btn"
                    onClick={report.action}
                  >
                    <i className="bi bi-download me-2"></i>
                    Download CSV
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;

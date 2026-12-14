
import { useEffect, useState } from 'react';
import {
  createYarn,
  deleteYarn,
  getYarns,
  updateYarn
} from '../../services/api';

import './Inventory.css';

const emptyForm = {
  name: '',
  brand: '',
  colour: '',
  yarn_weight: '',
  quantity: '',
  unit: 'balls',
  cost_per_unit: '',
  reorder_level: '2'
};

const money = (value) =>
  Number(value || 0).toLocaleString('en-KE');

function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Load yarn inventory
  const loadInventory = async () => {
    setLoading(true);
    setError('');

    try {
      setInventory(await getYarns());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  // Identify low-stock and out-of-stock yarns
  const lowStock = inventory.filter((item) => {
    const quantity = Number(item.quantity);

    return quantity <= 0 ||
      (item.is_low_stock ?? quantity <= Number(item.reorder_level));
  });

  const outOfStock = inventory.filter(
    (item) => Number(item.quantity) <= 0
  );

  // Handle form changes
  const handleChange = (e) => {
    setFormData((current) => ({
      ...current,
      [e.target.name]: e.target.value
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // Add or update yarn
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError('');
    setNotice('');

    const payload = {
      ...formData,
      quantity: Number(formData.quantity),
      cost_per_unit: Number(formData.cost_per_unit),
      reorder_level: Number(formData.reorder_level)
    };

    try {
      if (editingId) {
        await updateYarn(editingId, payload);
        setNotice('Yarn record updated.');
      } else {
        await createYarn(payload);
        setNotice('Yarn added to inventory.');
      }

      resetForm();
      await loadInventory();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit yarn
  const editYarn = (item) => {
    setFormData({
      name: item.name,
      brand: item.brand || '',
      colour: item.colour,
      yarn_weight: item.yarn_weight || '',
      quantity: item.quantity,
      unit: item.unit,
      cost_per_unit: item.cost_per_unit,
      reorder_level: item.reorder_level
    });

    setEditingId(item.id);
    setShowForm(true);
  };

  // Delete yarn
  const removeYarn = async (id) => {
    if (!window.confirm('Delete this yarn record?')) return;

    setError('');
    setNotice('');

    try {
      await deleteYarn(id);
      setNotice('Yarn record deleted.');
      await loadInventory();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-inventory-page">

      {/* Page Heading */}
      <div className="admin-page-heading d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2>Inventory Management</h2>
          <p>Track yarn and raw materials used in production.</p>
        </div>

        <button
          className="admin-primary-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <i className="bi bi-plus-circle me-2" />
          Add Yarn
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {notice && (
        <div className="alert alert-success">{notice}</div>
      )}

      {/* Inventory Statistics */}
      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="inventory-stat-card">
            <p>Total Yarn Records</p>
            <h3>{inventory.length}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="inventory-stat-card">
            <p>Low Stock Alerts</p>
            <h3 className="text-danger">{lowStock.length}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="inventory-stat-card">
            <p>Out of Stock</p>
            <h3 className="text-danger">{outOfStock.length}</h3>
          </div>
        </div>

      </div>

      {/* Add/Edit Yarn Form */}
      {showForm && (
        <div className="admin-form-card mb-4">

          <h5>{editingId ? 'Edit Yarn' : 'Add New Yarn'}</h5>

          <form onSubmit={handleSubmit}>

            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">Yarn Name</label>
                <input
                  className="form-control"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Brand</label>
                <input
                  className="form-control"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Colour</label>
                <input
                  className="form-control"
                  name="colour"
                  value={formData.colour}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Yarn Weight</label>
                <input
                  className="form-control"
                  name="yarn_weight"
                  placeholder="e.g. Medium, Bulky"
                  value={formData.yarn_weight}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Unit</label>
                <select
                  className="form-select"
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                >
                  <option value="balls">Balls</option>
                  <option value="skeins">Skeins</option>
                  <option value="grams">Grams</option>
                  <option value="metres">Metres</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Cost Per Unit (KSh)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control"
                  name="cost_per_unit"
                  value={formData.cost_per_unit}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Reorder Level</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control"
                  name="reorder_level"
                  value={formData.reorder_level}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <div className="d-flex gap-2 mt-4">

              <button
                className="admin-primary-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Yarn'
                    : 'Save Yarn'}
              </button>

              <button
                type="button"
                className="admin-secondary-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

            </div>
          </form>
        </div>
      )}

      {/* Yarn Inventory Table */}
      <div className="admin-table-card">

        <h5 className="mb-3">Yarn Inventory</h5>

        {loading ? (
          <p>Loading inventory...</p>
        ) : (
          <div className="table-responsive">

            <table className="table align-middle">

              <thead>
                <tr>
                  <th>Yarn</th>
                  <th>Brand</th>
                  <th>Colour</th>
                  <th>Quantity</th>
                  <th>Unit</th>
                  <th>Cost/Unit</th>
                  <th>Stock Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {inventory.map((item) => {
                  const quantity = Number(item.quantity);

                  const isLow = item.is_low_stock ??
                    quantity <= Number(item.reorder_level);

                  const isOutOfStock = quantity <= 0;

                  return (
                    <tr key={item.id}>

                      <td className="fw-semibold">{item.name}</td>
                      <td>{item.brand || '-'}</td>
                      <td>{item.colour}</td>
                      <td>{item.quantity}</td>
                      <td>{item.unit}</td>
                      <td>KSh {money(item.cost_per_unit)}</td>

                      <td>
                        <span
                          className={`inventory-status ${
                            isOutOfStock || isLow
                              ? 'stock-low'
                              : 'stock-good'
                          }`}
                        >
                          {isOutOfStock
                            ? 'Out of Stock'
                            : isLow
                              ? 'Low Stock'
                              : 'In Stock'}
                        </span>
                      </td>

                      <td>
                        <div className="d-flex gap-2">

                          <button
                            className="admin-icon-btn edit-btn"
                            onClick={() => editYarn(item)}
                            aria-label="Edit yarn"
                          >
                            <i className="bi bi-pencil-square" />
                          </button>

                          <button
                            className="admin-icon-btn delete-btn"
                            onClick={() => removeYarn(item.id)}
                            aria-label="Delete yarn"
                          >
                            <i className="bi bi-trash" />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}

                {!inventory.length && (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      No yarn records yet.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

export default Inventory;

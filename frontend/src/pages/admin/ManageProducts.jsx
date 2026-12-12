import { useEffect, useState } from 'react';
import { createCategory, createProduct, deleteProduct, getCategories, getProducts, updateProduct } from '../../services/api';
import './ManageProducts.css';

const emptyForm = { name: '', category: '', description: '', price: '', is_available: true, is_custom_order: false, image: null };
const money = (value) => Number(value || 0).toLocaleString('en-KE');

function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [showCategory, setShowCategory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = async () => {
    setLoading(true); setError('');
    try {
      const [productData, categoryData] = await Promise.all([getProducts(), getCategories()]);
      setProducts(productData); setCategories(categoryData);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData((current) => ({ ...current, [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value }));
  };
  const resetForm = () => { setFormData(emptyForm); setEditingId(null); setShowForm(false); };
  const makePayload = () => {
    const payload = { name: formData.name, category: Number(formData.category), description: formData.description, price: formData.price, is_available: formData.is_available, is_custom_order: formData.is_custom_order };
    if (!formData.image) return payload;
    const body = new FormData();
    Object.entries(payload).forEach(([key, value]) => body.append(key, value));
    body.append('image', formData.image);
    return body;
  };
  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      const payload = makePayload();
      if (editingId) await updateProduct(editingId, payload); else await createProduct(payload);
      setNotice(editingId ? 'Product updated successfully.' : 'Product added successfully.');
      resetForm(); await loadData();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };
  const editProduct = (product) => {
    setFormData({ name: product.name, category: String(product.category), description: product.description || '', price: product.price, is_available: product.is_available, is_custom_order: product.is_custom_order, image: null });
    setEditingId(product.id); setShowForm(true); setNotice('');
  };
  const removeProduct = async (id) => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    try { await deleteProduct(id); setNotice('Product deleted.'); await loadData(); }
    catch (err) { setError(err.message); }
  };
  const addCategory = async () => {
    if (!newCategory.trim()) return;
    try { const created = await createCategory({ name: newCategory.trim() }); setCategories((current) => [...current, created]); setFormData((current) => ({ ...current, category: String(created.id) })); setNewCategory(''); setShowCategory(false); }
    catch (err) { setError(err.message); }
  };

  return <div className="manage-products-page">
    <div className="admin-page-heading d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4"><div><h2>Manage Products</h2><p>Add, update and manage your finished crochet products.</p></div><button className="admin-primary-btn" onClick={() => { resetForm(); setShowForm(true); }}><i className="bi bi-plus-circle me-2" />Add Product</button></div>
    {error && <div className="alert alert-danger">{error}</div>}{notice && <div className="alert alert-success">{notice}</div>}
    {showForm && <div className="admin-form-card mb-4"><h5>{editingId ? 'Edit Product' : 'Add New Product'}</h5>
      <form onSubmit={handleSubmit}><div className="row g-3">
        <div className="col-md-6"><label className="form-label">Product Name</label><input className="form-control" name="name" value={formData.name} onChange={handleChange} required /></div>
        <div className="col-md-6"><label className="form-label">Category</label><div className="d-flex gap-2"><select className="form-select" name="category" value={formData.category} onChange={handleChange} required><option value="">Choose category</option>{categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}</select><button type="button" className="admin-secondary-btn text-nowrap" onClick={() => setShowCategory((v) => !v)}>+ Category</button></div></div>
        {showCategory && <div className="col-12"><div className="d-flex gap-2"><input className="form-control" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="New category name" required /><button className="admin-primary-btn" type="button" onClick={addCategory}>Save category</button></div></div>}
        <div className="col-12"><label className="form-label">Description</label><textarea className="form-control" name="description" rows="3" value={formData.description} onChange={handleChange} required /></div>
        <div className="col-md-6"><label className="form-label">Price (KSh)</label><input type="number" min="0" step="0.01" className="form-control" name="price" value={formData.price} onChange={handleChange} required /></div>
        <div className="col-md-6"><label className="form-label">Product Image</label><input type="file" accept="image/*" className="form-control" name="image" onChange={handleChange} /></div>
        <div className="col-md-6 form-check ms-2"><input type="checkbox" className="form-check-input" id="available" name="is_available" checked={formData.is_available} onChange={handleChange} /><label className="form-check-label" htmlFor="available">Available for purchase</label></div>
        <div className="col-md-6 form-check ms-2"><input type="checkbox" className="form-check-input" id="custom" name="is_custom_order" checked={formData.is_custom_order} onChange={handleChange} /><label className="form-check-label" htmlFor="custom">Accept custom orders</label></div>
      </div><div className="d-flex gap-2 mt-4"><button className="admin-primary-btn" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Product' : 'Save Product'}</button><button type="button" className="admin-secondary-btn" onClick={resetForm}>Cancel</button></div></form>
    </div>}
    <div className="admin-table-card"><div className="d-flex justify-content-between align-items-center mb-3"><h5>Product List</h5><span className="product-count">{products.length} products</span></div>
      {loading ? <p>Loading products...</p> : <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Availability</th><th>Custom Orders</th><th>Actions</th></tr></thead><tbody>
        {products.map((product) => <tr key={product.id}><td><div className="d-flex align-items-center gap-2">{product.image_url && <img src={product.image_url} alt={product.name} className="admin-product-thumb" />}<span className="fw-semibold">{product.name}</span></div></td><td>{product.category_name || '-'}</td><td>KSh {money(product.price)}</td><td><span className={`product-stock-status ${product.is_available ? 'available' : 'unavailable'}`}>{product.is_available ? 'Available' : 'Unavailable'}</span></td><td>{product.is_custom_order ? 'Yes' : 'No'}</td><td><div className="d-flex gap-2"><button className="admin-icon-btn edit-btn" onClick={() => editProduct(product)} aria-label="Edit"><i className="bi bi-pencil-square" /></button><button className="admin-icon-btn delete-btn" onClick={() => removeProduct(product.id)} aria-label="Delete"><i className="bi bi-trash" /></button></div></td></tr>)}
        {!products.length && <tr><td colSpan="6" className="text-center py-4">No products found. Add your first product above.</td></tr>}
      </tbody></table></div>}
    </div>
  </div>;
}
export default ManageProducts;

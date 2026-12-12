
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProduct } from '../../services/api';

import './ProductDetails.css';

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Fetch the selected product from Django
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await getProduct(id);

        // Match Django API fields to the existing frontend structure
        setProduct({
          ...data,
          image: data.image_url,
          category: data.category_name,
          available: data.is_available,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" role="status"></div>
        <p className="mt-3">Loading product details...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container py-5 text-center">
        <h2>Unable to load product</h2>
        <p>{error}</p>
        <Link to="/products" className="btn btn-success mt-3">
          Back to Shop
        </Link>
      </div>
    );
  }

  // Product not found
  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h2>Product not found</h2>
        <Link to="/products" className="btn btn-success mt-3">
          Back to Shop
        </Link>
      </div>
    );
  }

  // Add product to cart
  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');

    const existingItem = cart.find((item) => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    setAdded(true);
  };

  return (
    <div className="container product-details-page py-5">
      <Link to="/products" className="back-link">
        <i className="bi bi-arrow-left me-2"></i>
        Back to Shop
      </Link>

      <div className="row g-5 align-items-center mt-2">
        <div className="col-md-6">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="product-details-image"
            />
          ) : (
            <div className="product-details-image d-flex flex-column justify-content-center align-items-center bg-light text-muted">
              <i className="bi bi-image fs-1"></i>
              <span>Image coming soon</span>
            </div>
          )}
        </div>

        <div className="col-md-6">
          <p className="product-category">{product.category}</p>

          <h1 className="product-details-title">
            {product.name}
          </h1>

          <h3 className="product-details-price">
            KSh {Number(product.price).toLocaleString('en-KE')}
          </h3>

          <p className="product-details-description">
            {product.description}
          </p>

          <p className={product.available ? 'text-success' : 'text-danger'}>
            {product.available ? 'In Stock' : 'Out of Stock'}
          </p>

          {product.is_custom_order && (
            <p className="text-success">
              Custom orders available
            </p>
          )}

          {product.available && (
            <>
              <div className="quantity-control mb-4">
                <label htmlFor="quantity" className="form-label">
                  Quantity
                </label>

                <div className="d-flex align-items-center gap-3">
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() =>
                      setQuantity((current) => Math.max(1, current - 1))
                    }
                  >
                    -
                  </button>

                  <span>{quantity}</span>

                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => setQuantity((current) => current + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <button className="btn add-to-cart-btn" onClick={addToCart}>
                <i className="bi bi-bag-plus me-2"></i>
                Add to Cart
              </button>

              {added && (
                <p className="text-success mt-3">
                  <i className="bi bi-check-circle me-2"></i>
                  Added to cart successfully!
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;

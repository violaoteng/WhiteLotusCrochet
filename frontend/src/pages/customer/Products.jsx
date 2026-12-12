
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../../services/api';

import './Products.css';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="products-page">

      {/* Page Header */}
      <section className="products-header">
        <div className="container text-center">
          <span className="section-label">MADE WITH LOVE</span>
          <h1>Our Collection</h1>
          <p>
            Explore our collection of handmade crochet creations.
            Find something special for yourself or someone you love.
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="container products-container">

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success"></div>
            <p className="mt-3">Loading products...</p>
          </div>
        ) : error ? (
          <div className="text-center py-5">
            <p className="text-danger">{error}</p>
            <button
              className="btn btn-outline-success"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-5">
            <h4>No products available yet.</h4>
            <p>Please check back later for our crochet creations.</p>
          </div>
        ) : (
          <>
            <div className="products-toolbar">
              <p>Showing {products.length} products</p>
            </div>

            <div className="row g-4">
              {products.map((product) => (
                <div className="col-sm-6 col-lg-4" key={product.id}>

                  <div className="product-card">

                    <Link to={`/products/${product.id}`}>
                      <div className="product-image-wrapper">

                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="product-image"
                          />
                        ) : (
                          <div className="product-image-placeholder">
                            <i className="bi bi-image"></i>
                            <span>Image coming soon</span>
                          </div>
                        )}

                        {!product.is_available && (
                          <span className="stock-badge">
                            Unavailable
                          </span>
                        )}

                      </div>
                    </Link>

                    <div className="product-info">
                      <span className="product-category">
                        {product.category_name}
                      </span>

                      <h5>{product.name}</h5>

                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <span className="product-price">
                          KSh {Number(product.price).toLocaleString('en-KE')}
                        </span>

                        <Link
                          to={`/products/${product.id}`}
                          className="product-view-link"
                        >
                          View Details
                          <i className="bi bi-arrow-right ms-2"></i>
                        </Link>
                      </div>

                      {product.is_custom_order && (
                        <small className="d-block mt-2 text-success">
                          Custom orders available
                        </small>
                      )}
                    </div>

                  </div>

                </div>
              ))}
            </div>
          </>
        )}

      </section>

    </div>
  );
}

export default Products;

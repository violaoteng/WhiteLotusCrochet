
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../../services/api';

import './Home.css';

function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch featured products from Django
  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const data = await getProducts();

        // Show only available products, with a maximum of three
        const availableProducts = data
          .filter((product) => product.is_available)
          .slice(0, 3);

        setFeaturedProducts(availableProducts);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  return (
    <div className="home-page">

      {/* Hero Section */}
      <section className="home-hero">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 hero-content">
              <span className="hero-label">
                HANDMADE WITH LOVE
              </span>

              <h1>
                Beautifully handmade,
                <span> just for you.</span>
              </h1>

              <p>
                Discover unique crochet creations made with
                care, creativity and attention to detail.
                Find something special at WhiteLotusCrochet.
              </p>

              <Link to="/products" className="btn shop-btn">
                Explore Collection
                <i className="bi bi-arrow-right ms-2"></i>
              </Link>
            </div>

            <div className="col-lg-6">
              <div className="hero-image-wrapper">
                <img
                  src="/greenbag.jpg"
                  alt="Handmade crochet collection"
                  className="hero-image"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="home-intro container text-center">
        <span className="section-label">WELCOME TO OUR SHOP</span>

        <h2>Made by hand, made with heart.</h2>

        <p>
          Every piece tells a story. Explore our collection of
          handmade crochet products, thoughtfully created to
          add a little warmth and personality to your everyday life.
        </p>
      </section>

      {/* Featured Products */}
      <section className="featured-section">
        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-label">OUR COLLECTION</span>
              <h2>Featured Products</h2>
            </div>

            <Link to="/products" className="view-all-link">
              View All Products
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-success" role="status"></div>
              <p className="mt-3">Loading featured products...</p>
            </div>
          ) : error ? (
            <p className="text-danger text-center">{error}</p>
          ) : featuredProducts.length === 0 ? (
            <p className="text-center py-4">
              No featured products available yet.
            </p>
          ) : (
            <div className="row g-4">
              {featuredProducts.map((product) => (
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
                      </div>
                    </Link>

                    <div className="product-info">
                      <h5>{product.name}</h5>

                      <div className="d-flex justify-content-between align-items-center">
                        <span className="product-price">
                          KSh {Number(product.price).toLocaleString('en-KE')}
                        </span>

                        <Link
                          to={`/products/${product.id}`}
                          className="product-view-link"
                          aria-label={`View ${product.name}`}
                        >
                          <i className="bi bi-arrow-up-right"></i>
                        </Link>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* Call to Action */}
      <section className="home-cta text-center">
        <div className="container">
          <h2>Find your next favourite piece.</h2>

          <p>
            Browse our handmade collection and discover
            something you'll love.
          </p>

          <Link to="/products" className="btn cta-btn">
            Shop Now
          </Link>
        </div>
      </section>

    </div>
  );
}

export default Home;

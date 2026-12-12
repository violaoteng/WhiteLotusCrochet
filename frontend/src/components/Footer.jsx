
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="customer-footer mt-auto">
      <div className="container py-5">
        <div className="row g-4">

          <div className="col-md-5">
            <h4 className="fw-bold">WhiteLotusCrochet</h4>
            <p>
              Handmade with love, crafted with care.
              Discover unique crochet pieces made to bring
              warmth and creativity into your everyday life.
            </p>
          </div>

          <div className="col-md-3">
            <h6>Quick Links</h6>
            <ul className="list-unstyled">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Shop</Link></li>
              <li><Link to="/my-orders">My Orders</Link></li>
            </ul>
          </div>

          <div className="col-md-4">
            <h6>Contact</h6>
            <p>Email: hello@whitelotuscrochet.com</p>
            <p>Kenya</p>
          </div>

        </div>

        <hr />

        <p className="text-center mb-0">
          © {new Date().getFullYear()} WhiteLotusCrochet.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;

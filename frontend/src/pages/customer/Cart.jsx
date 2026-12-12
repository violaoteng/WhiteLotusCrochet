
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Cart.css';

function Cart() {
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  });

  // Save cart changes to localStorage
  const updateCart = (updatedCart) => {
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  // Increase or decrease quantity
  const changeQuantity = (id, amount) => {
    const updatedCart = cart.map((item) =>
      item.id === id
        ? { ...item, quantity: Math.max(1, item.quantity + amount) }
        : item
    );

    updateCart(updatedCart);
  };

  // Remove a product
  const removeItem = (id) => {
    const updatedCart = cart.filter((item) => item.id !== id);
    updateCart(updatedCart);
  };

  // Calculate subtotal
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <div className="container cart-page py-5">
      <div className="cart-heading mb-4">
        <h1>Shopping Cart</h1>
        <p>Review your selected crochet pieces before checkout.</p>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart text-center py-5">
          <i className="bi bi-bag-x empty-cart-icon"></i>
          <h3>Your cart is empty</h3>
          <p>You haven't added any products to your cart yet.</p>
          <Link to="/products" className="btn continue-shopping-btn">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            {cart.map((item) => (
              <div className="cart-item row align-items-center mb-3" key={item.id}>
                <div className="col-4 col-md-3">
                  {item.image ? (
                    <img
                      src={item.image} alt={item.name} className="cart-item-image" />
                  ) : (
                    <div className="cart-item-image d-flex justify-content-center align-items-center bg-light text-muted">
                     <i className="bi bi-image fs-3"></i>
                    </div>
              )}
                </div>

                <div className="col-8 col-md-9">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h5>{item.name}</h5>
                      <p className="cart-item-category">{item.category}</p>
                      <p className="cart-item-price">
                        KSh {Number(item.price).toLocaleString('en-KE')}
                      </p>
                    </div>

                    <button
                      className="remove-item-btn"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <button
                      className="quantity-btn"
                      onClick={() => changeQuantity(item.id, -1)}
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      className="quantity-btn"
                      onClick={() => changeQuantity(item.id, 1)}
                    >
                      +
                    </button>

                    <span className="ms-auto fw-semibold">
                      KSh {(Number(item.price) * item.quantity).toLocaleString('en-KE')}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            <Link to="/products" className="continue-shopping-link">
              <i className="bi bi-arrow-left me-2"></i>
              Continue Shopping
            </Link>
          </div>

          <div className="col-lg-4">
            <div className="cart-summary">
              <h4>Order Summary</h4>

              <div className="d-flex justify-content-between my-4">
                <span>Subtotal</span>
                <strong>KSh {Number(subtotal).toLocaleString('en-KE')}</strong>
              </div>

              <p className="cart-note">
                Delivery charges, if applicable, will be confirmed at checkout.
              </p>

              <hr />

              <div className="d-flex justify-content-between mb-4">
                <strong>Total</strong>
                <strong className="cart-total">
                  KSh {Number(subtotal).toLocaleString('en-KE')}
                </strong>
              </div>

              <Link to="/checkout" className="btn checkout-btn w-100">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;

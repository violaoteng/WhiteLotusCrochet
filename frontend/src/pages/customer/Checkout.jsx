import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createOrder, initiateStkPayment } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function Checkout() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    town: "",
    deliveryInstructions: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdOrderId, setCreatedOrderId] = useState(null);

  const cart = JSON.parse(localStorage.getItem("cart") || "[]");

  const totalAmount = cart.reduce(
    (total, item) => total + Number(item.price) * Number(item.quantity),
    0,
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      let orderId = createdOrderId;

      // Create order only once
      if (!orderId) {
        if (cart.length === 0) {
          setError("Your cart is empty.");
          setLoading(false);
          return;
        }

        const orderData = {
          contact_phone: formData.phone,
          delivery_address: `${formData.address}, ${formData.town}`,
          notes: `Customer: ${formData.fullName}. Email: ${formData.email}. Delivery instructions: ${formData.deliveryInstructions}`,
          items: cart.map((item) => ({
            product: item.id,
            quantity: item.quantity,
          })),
        };

        const order = await createOrder(orderData);

        orderId = order.id;
        setCreatedOrderId(orderId);
      }

      // Initiate M-Pesa STK Push
      await initiateStkPayment(orderId, formData.phone);

      alert(
        `Order #${orderId} created. Check your phone and enter your M-Pesa PIN to complete payment.`,
      );

      localStorage.removeItem("cart");
      navigate("/my-orders");
    } catch (err) {
      console.error("Checkout error:", err);

      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="checkout-page container py-5">
      <div className="checkout-header mb-4">
        <h2 className="checkout-heading">Checkout</h2>
        <p className="text-muted">
          Complete your delivery details and place your order.
        </p>
      </div>

      {authLoading ? (
        <div className="checkout-section text-center">
          <p>Checking your login status...</p>
        </div>
      ) : !user ? (
        <div className="checkout-section text-center">
          <h4>Almost there!</h4>
          <p>
            Please log in or create an account before proceeding with checkout.
          </p>

          <div className="d-flex justify-content-center gap-3 mt-4">
            <Link
              to="/login"
              state={{ from: "/checkout" }}
              className="btn checkout-submit-btn"
            >
              Log In
            </Link>

            <Link
              to="/register"
              state={{ from: "/checkout" }}
              className="btn checkout-submit-btn"
            >
              Create Account
            </Link>
          </div>

          <p className="mt-3">
            <Link to="/cart" className="back-to-cart">
              ← Return to Cart
            </Link>
          </p>
        </div>
      ) : (
        <>
          {error && <div className="alert alert-danger">{error}</div>}

          {cart.length === 0 && !createdOrderId ? (
            <div className="checkout-section text-center">
              <h4>Your cart is empty</h4>
              <p className="text-muted">
                Add some beautiful crochet products before checking out.
              </p>
              <Link to="/products" className="btn checkout-submit-btn">
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="row g-4">
              {/* Delivery Details */}
              <div className="col-lg-7">
                <div className="checkout-section h-100">
                  <h4>Delivery Information</h4>

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label htmlFor="fullName" className="form-label">
                        Full Name
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        name="fullName"
                        className="form-control"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="phone" className="form-label">
                        M-Pesa Phone Number
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        name="phone"
                        className="form-control"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="07XXXXXXXX"
                        required
                      />
                      <small className="text-muted">
                        Enter the phone number that will receive the STK Push.
                      </small>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="email" className="form-label">
                        Email Address
                      </label>
                      <input
                        id="email"
                        type="email"
                        name="email"
                        className="form-control"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="address" className="form-label">
                        Delivery Address
                      </label>
                      <input
                        id="address"
                        type="text"
                        name="address"
                        className="form-control"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Building, street or estate"
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="town" className="form-label">
                        Town
                      </label>
                      <input
                        id="town"
                        type="text"
                        name="town"
                        className="form-control"
                        value={formData.town}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label
                        htmlFor="deliveryInstructions"
                        className="form-label"
                      >
                        Delivery Instructions (Optional)
                      </label>
                      <textarea
                        id="deliveryInstructions"
                        name="deliveryInstructions"
                        className="form-control"
                        rows="3"
                        value={formData.deliveryInstructions}
                        onChange={handleChange}
                        placeholder="Any additional delivery information..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn checkout-submit-btn w-100"
                      disabled={
                        loading || (cart.length === 0 && !createdOrderId)
                      }
                    >
                      {loading
                        ? "Sending M-Pesa Request..."
                        : createdOrderId
                          ? "Retry M-Pesa Payment"
                          : "Place Order & Pay with M-Pesa"}
                    </button>
                  </form>
                </div>
              </div>

              {/* Order Summary */}
              <div className="col-lg-5">
                <div className="checkout-section order-summary">
                  <h4>Order Summary</h4>

                  {cart.map((item) => (
                    <div key={item.id} className="checkout-product">
                      <div>
                        <h6>{item.name}</h6>
                        <small>Quantity: {item.quantity}</small>
                      </div>

                      <span>
                        KSh{" "}
                        {(
                          Number(item.price) * Number(item.quantity)
                        ).toLocaleString()}
                      </span>
                    </div>
                  ))}

                  <div className="checkout-total-row">
                    <span>Total Amount</span>
                    <h4 className="checkout-total">
                      KSh {totalAmount.toLocaleString()}
                    </h4>
                  </div>

                  <div className="mpesa-notice mt-4">
                    <strong>M-Pesa Payment</strong>
                    <p>
                      After placing your order, an STK Push prompt will be sent
                      to your phone. Enter your M-Pesa PIN to authorize the
                      payment.
                    </p>
                  </div>

                  <Link to="/cart" className="back-to-cart">
                    ← Back to Cart
                  </Link>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Checkout;

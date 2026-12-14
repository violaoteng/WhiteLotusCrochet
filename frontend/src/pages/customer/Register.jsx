import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { registerUser } from "../../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    email: "",
    phone_number: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setError("");
  };

  const validateForm = () => {
    const {
      username,
      fullName,
      email,
      phone_number,
      password,
      confirmPassword,
    } = formData;

    // Username validation
    if (/\s/.test(username.trim())) {
      return "Username cannot contain spaces.";
    }

    // Full name validation
    const nameParts = fullName.trim().split(/\s+/);

    if (nameParts.length < 2) {
      return "Please enter your first and last name.";
    }

    if (!/^[A-Za-zÀ-ÿ]+(?:[ '-][A-Za-zÀ-ÿ]+)*$/.test(fullName.trim())) {
      return "Full name can only contain letters, spaces, hyphens and apostrophes.";
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      return "Please enter a valid email address.";
    }

    // Kenyan phone number validation
    const phone = phone_number.replace(/[\s-]/g, "");

    const phonePattern = /^(?:07|01)\d{8}$|^254(?:7|1)\d{8}$/;

    if (!phonePattern.test(phone)) {
      return "Enter a valid Kenyan phone number (07XXXXXXXX, 01XXXXXXXX or 254XXXXXXXXX).";
    }

    // Password validation
    if (password.length < 8) {
      return "Password must contain at least 8 characters.";
    }

    if (password !== confirmPassword) {
      return "Passwords do not match.";
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const nameParts = formData.fullName.trim().split(/\s+/);

    const userData = {
      username: formData.username.trim(),
      first_name: nameParts[0],
      last_name: nameParts.slice(1).join(" "),
      email: formData.email.trim(),
      phone_number: formData.phone_number.replace(/[\s-]/g, ""),
      password: formData.password,
    };

    setLoading(true);

    try {
      const response = await registerUser(userData);

      setSuccess(response.message || "Account created successfully!");

      setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: {
            from: location.state?.from || "/",
          },
        });
      }, 1500);
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container auth-page py-5">
      <div className="auth-card mx-auto">
        <div className="text-center mb-4">
          <h2>Create an Account</h2>
          <p>Join WhiteLotusCrochet and explore our handmade collection.</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              name="username"
              className="form-control"
              value={formData.username}
              onChange={handleChange}
              pattern="[^\s]+"
              title="Username cannot contain spaces."
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="fullName"
              className="form-control"
              value={formData.fullName}
              onChange={handleChange}
              pattern="[A-Za-zÀ-ÿ]+([ '-][A-Za-zÀ-ÿ]+)+"
              title="Enter your first and last name using letters."
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              name="phone_number"
              className="form-control"
              placeholder="0712345678"
              value={formData.phone_number}
              onChange={handleChange}
              pattern="(07|01)[0-9]{8}|254(7|1)[0-9]{8}"
              maxLength={12}
              title="Enter a valid Kenyan number: 07XXXXXXXX, 01XXXXXXXX or 254XXXXXXXXX."
              required
            />
            <small className="text-muted">
              Use 10 digits starting with 07 or 01, or 12 digits starting with
              254.
            </small>
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-control"
              value={formData.confirmPassword}
              onChange={handleChange}
              minLength={8}
              required
            />
          </div>

          <button
            type="submit"
            className="btn auth-btn w-100"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-switch text-center mt-4">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;

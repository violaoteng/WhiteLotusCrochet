import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { loginUser, getProfile } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginUser(formData.username, formData.password);
      const profile = await getProfile();
      login(profile);
      const destination =
        location.state?.from ||
        (profile.role === "admin" || profile.is_staff
          ? "/admin/dashboard"
          : "/");

      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container auth-page py-5">
      <div className="auth-card mx-auto">
        <div className="text-center mb-4">
          <h2>Welcome Back</h2>
          <p>Log in to your WhiteLotusCrochet account.</p>
        </div>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              name="username"
              className="form-control"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          <button
            type="submit"
            className="btn auth-btn w-100"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="auth-switch text-center mt-4">
          Don't have an account?{" "}
          <Link to="/register" state={{ from: location.state?.from }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
export default Login;

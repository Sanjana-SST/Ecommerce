
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { useAuth } from "../context/useAuth";

import "../pages/Auth.css";

function AdminLogin() {
  const navigate = useNavigate();
  const { loginAdmin } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: ""
    }));

    setServerError("");
    setSuccessMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    const email = form.email.trim().toLowerCase();

    if (!email) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!form.password) {
      newErrors.password = "Password is required.";
    } else if (
      form.password.length < 8 ||
      !/[A-Za-z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      newErrors.password =
        "Password must contain at least 8 characters, one letter and one number.";
    }

    setErrors(newErrors);
    setServerError("");
    setSuccessMessage("");

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);

      const result = await loginAdmin(email, form.password);

      if (result.user.role !== "admin") {
        throw new Error("This account does not have admin access.");
      }

      setSuccessMessage("Admin login successful! Redirecting...");

      setTimeout(() => {
        navigate("/admin", { replace: true });
      }, 1000);

    } catch (error) {
      setServerError(error.message || "Admin login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Admin Login</h1>

        <p>Login to your admin account</p>

        {serverError && (
          <div className="error-message">
            {serverError}
          </div>
        )}

        {successMessage && (
          <div className="success-message">
            {successMessage}
          </div>
        )}

        <Input
          label="Admin Email"
          name="email"
          type="email"
          placeholder="Enter admin email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Enter password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <Button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Admin Login"}
        </Button>

        <p className="auth-link">
          Don't have an admin account?
          <Link to="/admin/register"> Register</Link>
        </p>
      </form>
    </div>
  );
}

export default AdminLogin;

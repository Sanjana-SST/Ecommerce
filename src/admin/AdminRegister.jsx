
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { useAuth } from "../context/useAuth";

import "../pages/Auth.css";

function AdminRegister() {
  const navigate = useNavigate();
  const { registerAdmin } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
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

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    if (!name) {
      newErrors.name = "Name is required.";
    } else if (name.length < 3 || name.length > 50) {
      newErrors.name = "Name must be between 3 and 50 characters.";
    } else if (!/^[A-Za-z ]+$/.test(name)) {
      newErrors.name = "Name can contain only letters and spaces.";
    }

    if (!email) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email.";
    }

    if (!phone) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^\d{10}$/.test(phone)) {
      newErrors.phone = "Enter a valid 10-digit phone number.";
    }

    if (!form.password) {
      newErrors.password = "Password is required.";
    } else if (
      form.password.length < 8 ||
      !/[A-Za-z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      newErrors.password =
        "Password needs 8 characters, one letter and one number.";
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Confirm your password.";
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    setServerError("");
    setSuccessMessage("");

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);

      await registerAdmin({
        name,
        email,
        phone,
        password: form.password
      });

      setSuccessMessage(
        "Admin registration successful! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login?role=admin", { replace: true });
      }, 1500);

    } catch (error) {
      setServerError(error.message || "Admin registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Admin Registration</h1>

        <p>Create your admin account</p>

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
          label="Full Name"
          name="name"
          placeholder="Enter your name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />

        <Input
          label="Admin Email"
          name="email"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <Input
          label="Phone Number"
          name="phone"
          type="tel"
          placeholder="Enter 10-digit phone number"
          value={form.phone}
          onChange={handleChange}
          error={errors.phone}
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

        <Input
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          placeholder="Confirm password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <Button type="submit" disabled={loading}>
          {loading ? "Registering..." : "Register Admin"}
        </Button>

        <p className="auth-link">
          Already registered?
          <Link to="/login?role=admin"> Login</Link>
        </p>
      </form>
    </div>
  );
}

export default AdminRegister;


import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { useAuth } from "../context/useAuth";

import "./Auth.css";

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginUser, loginAdmin } = useAuth();
  const [accountType, setAccountType] = useState(
    searchParams.get("role") === "admin" ? "admin" : "customer"
  );

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleAccountTypeChange(type) {
    setAccountType(type);
    setErrors({});
    setServerError("");
    setSuccessMessage("");
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });

    setErrors({
      ...errors,
      [name]: ""
    });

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

      const result = accountType === "admin"
        ? await loginAdmin(email, form.password)
        : await loginUser(email, form.password);

      if (accountType === "admin" && result.user.role !== "admin") {
        throw new Error("This account does not have admin access.");
      }

      setSuccessMessage(
        `${accountType === "admin" ? "Admin" : "Customer"} login successful! Redirecting...`
      );

      setTimeout(() => {
        navigate(accountType === "admin" ? "/admin" : "/", {
          replace: true
        });
      }, 1000);

    } catch (error) {
      console.error("Login error:", error);

      setServerError(
        error.message || "Email or password are incorrect."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Welcome Back</h1>

        <p>Choose your account type to log in</p>

        <div className="auth-role-toggle" role="group" aria-label="Account type">
          <button
            type="button"
            className={accountType === "customer" ? "active" : ""}
            aria-pressed={accountType === "customer"}
            onClick={() => handleAccountTypeChange("customer")}
          >
            Customer
          </button>
          <button
            type="button"
            className={accountType === "admin" ? "active" : ""}
            aria-pressed={accountType === "admin"}
            onClick={() => handleAccountTypeChange("admin")}
          >
            Admin
          </button>
        </div>

        {serverError && (
          <div className="error-message" role="alert">
            {serverError}
          </div>
        )}

        {successMessage && (
          <div className="success-message" role="status">
            {successMessage}
          </div>
        )}

        <Input
          label={accountType === "admin" ? "Admin Email" : "Email Address"}
          name="email"
          type="email"
          placeholder={`Enter your ${accountType} email`}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <Button type="submit" disabled={loading}>
          {loading
            ? "Logging in..."
            : `Login as ${accountType === "admin" ? "Admin" : "Customer"}`}
        </Button>

        <p className="auth-link">
          {accountType === "admin" ? (
            <>
              Need an admin account?
              <Link to="/admin/register"> Register</Link>
            </>
          ) : (
            <>
              Don't have a customer account?
              <Link to="/register"> Register</Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}

export default Login;

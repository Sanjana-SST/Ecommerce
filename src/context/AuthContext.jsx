import { useState } from "react";
import AuthContext from "./AuthContextData";

const API_URL = "http://127.0.0.1:8000/api/auth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem("user")) || null
  );

  const [admin, setAdmin] = useState(
    () => JSON.parse(localStorage.getItem("admin")) || null
  );

  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null
  );

  const apiRequest = async (endpoint, data) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "Something went wrong");
    }

    return result;
  };

  const registerUser = (data) => apiRequest("/register", data);

  const registerAdmin = (data) => apiRequest("/admin/register", data);

  const loginUser = async (email, password) => {
    const result = await apiRequest("/login", { email, password });

    localStorage.removeItem("admin");
    setAdmin(null);

    localStorage.setItem("user", JSON.stringify(result.user));
    localStorage.setItem("token", result.token);

    setUser(result.user);
    setToken(result.token);

    return result;
  };

  const loginAdmin = async (email, password) => {
    const result = await apiRequest("/admin/login", { email, password });

    localStorage.removeItem("user");
    setUser(null);

    localStorage.setItem("admin", JSON.stringify(result.user));
    localStorage.setItem("token", result.token);

    setAdmin(result.user);
    setToken(result.token);

    return result;
  };

  const logoutUser = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUser(null);
    setToken(null);
  };

  const logoutAdmin = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("token");

    setAdmin(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        token,
        registerUser,
        registerAdmin,
        loginUser,
        loginAdmin,
        logoutUser,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
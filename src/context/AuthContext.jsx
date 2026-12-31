
import {
  useState,
  useEffect,
  useCallback
} from "react";

import AuthContext from "./AuthContextData";

// =========================
// API CONFIGURATION
// =========================

const API_URL = "http://localhost:8000/api/auth";

// =========================
// API REQUEST FUNCTION
// =========================

const apiRequest = async (
  endpoint,
  data = null,
  method = "POST",
  sessionToken = null
) => {
  const headers = {
    "Content-Type": "application/json",
  };

  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`;
  }

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      method,
      credentials: "omit",
      headers,
      ...(data ? {
        body: JSON.stringify(data)
      } : {}),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Something went wrong"
    );
  }

  return result;
};

// =========================
// AUTH PROVIDER
// =========================

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [sessionToken, setSessionToken] = useState(
    () => sessionStorage.getItem("sessionToken")
  );

  const [loading, setLoading] = useState(true);

  // =========================
  // CHECK EXISTING SESSION
  // =========================

  const checkSession = useCallback(async () => {
    const storedToken = sessionStorage.getItem("sessionToken");

    if (!storedToken) {
      setUser(null);
      setAdmin(null);
      setSessionToken(null);
      setLoading(false);
      return null;
    }

    try {
      const result = await apiRequest(
        "/me",
        null,
        "GET",
        storedToken
      );

      if (result.role === "admin") {
        setAdmin(result);
        setUser(null);
      } else {
        setUser(result);
        setAdmin(null);
      }

      return result;

    } catch (error) {
      sessionStorage.removeItem("sessionToken");
      setUser(null);
      setAdmin(null);
      setSessionToken(null);

      throw error;

    } finally {
      setLoading(false);
    }
  }, []);

  // =========================
  // INITIAL SESSION CHECK
  // =========================

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const storedToken = sessionStorage.getItem("sessionToken");

      if (!storedToken) {
        if (active) {
          setLoading(false);
        }

        return;
      }

      try {
        const result = await apiRequest(
          "/me",
          null,
          "GET",
          storedToken
        );

        if (!active) return;

        if (result.role === "admin") {
          setAdmin(result);
          setUser(null);
        } else {
          setUser(result);
          setAdmin(null);
        }

      } catch {
        if (active) {
          sessionStorage.removeItem("sessionToken");
          setSessionToken(null);
          setUser(null);
          setAdmin(null);
        }

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // =========================
  // CUSTOMER REGISTER
  // =========================

  const registerUser = async (userData) => {
    return await apiRequest(
      "/register",
      userData
    );
  };

  // =========================
  // ADMIN REGISTER
  // =========================

  const registerAdmin = async (adminData) => {
    return await apiRequest(
      "/admin/register",
      adminData
    );
  };

  // =========================
  // CUSTOMER LOGIN
  // =========================

  const loginUser = async (email, password) => {
    const result = await apiRequest(
      "/login",
      {
        email,
        password,
      }
    );

    if (!result.session_token) {
      throw new Error("The server did not return a session token.");
    }

    sessionStorage.setItem("sessionToken", result.session_token);
    setSessionToken(result.session_token);

    const loggedInUser = result.user;

    setUser(loggedInUser);
    setAdmin(null);

    return result;
  };

  // =========================
  // ADMIN LOGIN
  // =========================

  const loginAdmin = async (email, password) => {
    const result = await apiRequest(
      "/admin/login",
      {
        email,
        password,
      }
    );

    if (!result.session_token) {
      throw new Error("The server did not return a session token.");
    }

    sessionStorage.setItem("sessionToken", result.session_token);
    setSessionToken(result.session_token);

    const loggedInAdmin = result.user;

    setAdmin(loggedInAdmin);
    setUser(null);

    return result;
  };

  // =========================
  // CUSTOMER LOGOUT
  // =========================

  const logoutUser = async () => {
    try {
      await apiRequest(
        "/logout",
        null,
        "POST",
        sessionToken
      );
    } finally {
      sessionStorage.removeItem("sessionToken");
      setSessionToken(null);
      setUser(null);
      setAdmin(null);
    }
  };

  // =========================
  // ADMIN LOGOUT
  // =========================

  const logoutAdmin = async () => {
    try {
      await apiRequest(
        "/logout",
        null,
        "POST",
        sessionToken
      );
    } finally {
      sessionStorage.removeItem("sessionToken");
      setSessionToken(null);
      setUser(null);
      setAdmin(null);
    }
  };

  // =========================
  // CONTEXT VALUE
  // =========================

  const value = {
    user,
    admin,
    loading,

    registerUser,
    registerAdmin,

    loginUser,
    loginAdmin,

    logoutUser,
    logoutAdmin,

    checkSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthProvider };
export default AuthProvider;

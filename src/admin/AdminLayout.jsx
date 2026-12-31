import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "./AdminLayout.css";

function AdminLayout() {
  const { logoutAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAdmin();
    navigate("/", { replace: true });
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
      <h2 className="admin-sidebar-logo">
        <span className="logo-shop">Shop</span><span className="logo-ease">Ease.</span>
      </h2>

        <nav>
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin/products">Products</Link>
          <Link to="/admin/categories">Categories</Link>
          <Link to="/admin/orders">Orders</Link>
        </nav>

        <button onClick={handleLogout} className="admin-logout">
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
         <h1 style={{ 
            fontWeight: "bold", 
            fontSize: "26px" 
              }}>
            Welcome Admin
          </h1>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default AdminLayout;
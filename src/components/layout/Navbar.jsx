
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/useAuth";
import CartBadge from "../cart/CartBadge";
import ProfileMenu from "../common/ProfileMenu";

function Navbar() {
  const { cartItems } = useCart();
  const { wishlist } = useWishlist();
  const { user, admin, loading } = useAuth();

  const cartCount = cartItems.reduce(
    (total, product) => total + product.quantity,
    0
  );

  const linkStyle = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive
        ? "text-purple-700"
        : "text-slate-600 hover:text-purple-700"
    }`;
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <Link
          to="/"
          className="text-2xl font-extrabold tracking-tight text-purple-700"
        >
          Shop<span className="text-slate-900">Ease.</span>
        </Link>

        <div className="flex flex-wrap items-center gap-5">
          <NavLink to="/" end className={linkStyle}>
            Home
          </NavLink>

          <NavLink to="/products" className={linkStyle}>
            Products
          </NavLink>

          <NavLink to="/wishlist" className={linkStyle}>
            Wishlist ({wishlist.length})
          </NavLink>

          <NavLink to="/cart" className={linkStyle}>
            <CartBadge count={cartCount} />
          </NavLink>

          <NavLink to="/checkout" className={linkStyle}>
            Checkout
          </NavLink>

          <NavLink to="/my-orders" className={linkStyle}>
            My Orders
          </NavLink>

          {!loading && (user || admin) && <ProfileMenu />}

          {!loading && !user && !admin && (
            <>
              <NavLink to="/login" className={linkStyle}>
                Login
              </NavLink>
              <NavLink to="/register" className={linkStyle}>
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

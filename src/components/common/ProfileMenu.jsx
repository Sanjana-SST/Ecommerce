import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

function ProfileMenu() {
  const { user, admin, loading, logoutUser, logoutAdmin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  const account = user || admin;

  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (!profileRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (loading || !account) return null;

  async function handleLogout() {
    try {
      if (user) {
        await logoutUser();
      } else {
        await logoutAdmin();
      }
    } catch (error) {
      console.error("Could not revoke the server session:", error);
      window.alert(
        "You were signed out of this tab, but the server could not revoke the session."
      );
    } finally {
      setIsOpen(false);
      navigate("/", { replace: true });
    }
  }

  return (
    <div className="relative" ref={profileRef}>
      <button
        type="button"
        aria-label="Open profile menu"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        title="Profile"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-700 ring-2 ring-purple-200 transition hover:bg-purple-200 focus:outline-none focus:ring-4 focus:ring-purple-300"
      >
        <svg
          aria-hidden="true"
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Profile information"
          className="absolute right-0 top-full z-[60] mt-2 w-72 rounded-xl border border-purple-100 bg-white p-4 shadow-xl"
        >
          <p className="truncate text-base font-semibold text-gray-900">
            {account.name || "ShopEase account"}
          </p>
          <p className="mt-1 truncate text-sm text-gray-600">
            {account.email}
          </p>
          <p className="mt-1 text-xs font-medium uppercase tracking-wide text-purple-700">
            {admin ? "Administrator" : "Customer"}
          </p>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 w-full rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800 focus:outline-none focus:ring-4 focus:ring-purple-300"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileMenu;


import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Account() {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();

  function handleLogout() {
    logoutUser();
    navigate("/", { replace: true });
  }

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-gray-100 px-4 text-center">
      <h1 className="mb-4 text-3xl font-bold">Your Account</h1>

      <h2 className="mb-2 text-xl">
        Hello, {user?.name || "Customer"}!
      </h2>

      <p className="mb-6">
        You are signed in to ShopEase.
      </p>

      <button
        onClick={handleLogout}
        className="rounded-md bg-purple-700 px-6 py-3 font-semibold text-white hover:bg-purple-800"
      >
        Logout
      </button>
    </main>
  );
}

export default Account;

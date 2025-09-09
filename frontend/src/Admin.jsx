import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Lock } from "lucide-react";

export default function Admin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:5000/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (data.status === "success") {
        localStorage.setItem("admin", JSON.stringify(data.admin));
        navigate("/admin/dashboard");
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      setError("⚠️ Server not responding");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <form className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border border-gray-200" onSubmit={handleLogin}>
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-6">🔐 Admin Login</h2>

        {error && <p className="text-red-500 text-center mb-4 font-medium">{error}</p>}

        {/* Username */}
        <div className="flex items-center mb-4 border border-gray-300 rounded-xl px-4 py-2 bg-gray-50 focus-within:ring-2 focus-within:ring-teal-600">
          <User className="text-gray-400 mr-2" size={20} />
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-400"
            required
          />
        </div>

        {/* Password */}
        <div className="flex items-center mb-6 border border-gray-300 rounded-xl px-4 py-2 bg-gray-50 focus-within:ring-2 focus-within:ring-teal-600">
          <Lock className="text-gray-400 mr-2" size={20} />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-400"
            required
          />
        </div>

        {/* Login Button */}
        <button
          type="submit"
          className="w-full bg-teal-700 text-white font-medium px-6 py-3 rounded-2xl shadow-md hover:bg-teal-800 transition duration-200"
        >
          Login
        </button>

        <p className="text-gray-500 text-sm text-center mt-4">
          Forgot password?{" "}
          <span className="text-teal-600 font-medium cursor-pointer hover:underline">
            Reset here
          </span>
        </p>
      </form>
    </div>
  );
}

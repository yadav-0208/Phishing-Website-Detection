import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ClientSignup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://127.0.0.1:5000/client/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Signup successful! Please login.");
        navigate("/client/dashboard");
      } else {
        setError(data.error || "Signup failed");
      }
    } catch (err) {
      setError("Server not responding");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleSignup}
        className="bg-white border border-gray-200 rounded-2xl shadow-lg w-[400px] p-6 sm:p-8"
      >
        <h2 className="text-2xl font-bold text-gray-900 text-center">
          Client Signup
        </h2>
        {error && (
          <p className="text-red-600 text-sm mt-2 text-center">{error}</p>
        )}

        <div className="mt-6 grid gap-y-4">
          <div>
            <label
              htmlFor="username"
              className="block text-sm text-gray-700 mb-2"
            >
              Username
            </label>
            <input
              type="text"
              id="username"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full py-3 px-4 border border-gray-300 rounded-lg bg-white text-gray-900 focus:border-teal-600 focus:ring-teal-600 sm:text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm text-gray-700 mb-2">
              Email address
            </label>
            <input
              type="email"
              id="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full py-3 px-4 border border-gray-300 rounded-lg bg-white text-gray-900 focus:border-teal-600 focus:ring-teal-600 sm:text-sm"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm text-gray-700 mb-2"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full py-3 px-4 border border-gray-300 rounded-lg bg-white text-gray-900 focus:border-teal-600 focus:ring-teal-600 sm:text-sm"
              required
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="mt-2 bg-teal-700 text-white font-medium px-6 py-3 rounded-2xl w-full shadow-md hover:bg-teal-800 disabled:opacity-50 transition duration-200"
          >
            Sign Up
          </button>
        </div>

        <p className="text-gray-600 text-sm mt-4 text-center">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-teal-600 hover:underline cursor-pointer font-medium"
          >
            Login
          </span>
        </p>
      </form>
    </div>
  );
}

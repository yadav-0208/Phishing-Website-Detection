import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ClientLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:5000/client/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("client", JSON.stringify(data.client));
        navigate("/client/dashboard"); // redirect after login
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError("Server not responding");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="mt-7 bg-white border border-gray-200 rounded-2xl shadow-lg w-[400px]">
        <div className="p-6 sm:p-8">
          <div className="text-center">
            <h1 className="block text-3xl font-bold text-gray-900">Sign in</h1>
            <p className="mt-2 text-sm text-gray-600">
              Don’t have an account yet?{" "}
              <span
                onClick={() => navigate("/signup")}
                className="text-teal-600 hover:underline cursor-pointer font-medium"
              >
                Sign up here
              </span>
            </p>
          </div>

          <div className="mt-5">
            {error && (
              <p className="text-red-600 mb-4 text-sm text-center">{error}</p>
            )}

            {/* Login Form */}
            <form onSubmit={handleLogin} className="grid gap-y-4">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm text-gray-700 mb-2"
                >
                  Email address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="py-3 px-4 block w-full border border-gray-300 rounded-lg bg-white text-gray-900 focus:border-teal-600 focus:ring-teal-600 sm:text-sm"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center">
                  <label
                    htmlFor="password"
                    className="block text-sm text-gray-700 mb-2"
                  >
                    Password
                  </label>
                  <a
                    href="#"
                    className="text-sm text-teal-600 hover:underline font-medium"
                  >
                    Forgot password?
                  </a>
                </div>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="py-3 px-4 block w-full border border-gray-300 rounded-lg bg-white text-gray-900 focus:border-teal-600 focus:ring-teal-600 sm:text-sm"
                  required
                />
              </div>

              {/* Remember Me */}
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  className="shrink-0 border-gray-300 rounded-sm text-teal-600 focus:ring-teal-600"
                />
                <label
                  htmlFor="remember-me"
                  className="ml-2 text-sm text-gray-600"
                >
                  Remember me
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="mt-4 bg-teal-700 text-white font-medium px-6 py-3 rounded-2xl w-full shadow-md hover:bg-teal-800 disabled:opacity-50 transition duration-200"
              >
                Sign in
              </button>
            </form>
            {/* End Login Form */}
          </div>
        </div>
      </div>
    </div>
  );
}

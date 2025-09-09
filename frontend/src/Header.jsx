import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scanCount, setScanCount] = useState(0);
  const navigate = useNavigate();

  // ✅ Load scan count from localStorage on mount
  useEffect(() => {
    const savedCount = localStorage.getItem("scanCount");
    if (savedCount) {
      setScanCount(parseInt(savedCount, 10));
    }
  }, []);

  const handleScan = async () => {
    setError("");

    if (!url) {
      setError("Please enter a URL");
      return;
    }

    // ✅ Check free scan limit
    if (scanCount >= 2) {
      navigate("/signup");
      alert("Don’t have an account yet? Create Account")
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:5000/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      if (!res.ok) throw new Error("Server error");

      const data = await res.json();

      // ✅ Increase count and persist
      const newCount = scanCount + 1;
      setScanCount(newCount);
      localStorage.setItem("scanCount", newCount);

      navigate("/result", { state: { result: data } });
    } catch (err) {
      setError("Failed to scan URL. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Reset scans manually (for testing/admin use)
  const resetScans = () => {
    localStorage.removeItem("scanCount");
    setScanCount(0);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100 px-6">
      <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 text-center">
        Detect & Monitor <span className="text-teal-700">Phishing Websites</span>
      </h1>

      <p className="mt-4 text-lg text-gray-600 text-center max-w-2xl">
        Paste any suspicious URL and scan instantly to check if it’s safe or a phishing site.  
        Stay secure online with real-time detection.
      </p>

      {/* Scanner Box */}
      <div className="mt-10 flex flex-col md:flex-row items-center w-full max-w-2xl bg-white shadow-lg rounded-2xl border border-gray-200 overflow-hidden">
        <input
          type="text"
          placeholder="🔗 Paste website link (e.g., https://example.com)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 px-5 py-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
          disabled={loading}
        />
        <button
          onClick={handleScan}
          disabled={loading}
          className="bg-teal-700 hover:bg-teal-800 text-white px-6 py-4 font-semibold transition disabled:opacity-50"
        >
          {loading ? "⏳ Scanning..." : "🔍 Scan"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <p className="mt-4 text-sm text-red-600 font-medium">{error}</p>
      )}

      {/* Free Scan Notice */}
      <p className="mt-4 text-gray-500 text-sm">
        Free scans left: {Math.max(0, 2 - scanCount)}

         <button
        onClick={resetScans}
        className="mt-2 text-xs px-0 py-0 bg-gray-000 hover:bg-gray-300 rounded-lg shadow"
      >
        🔄
      </button>
      </p>

     

       {/* Small Feature Highlight */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
          <h3 className="text-lg font-bold text-teal-700">⚡ Fast Detection</h3>
          <p className="mt-2 text-gray-600 text-sm">
            Get phishing scan results in just seconds.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
          <h3 className="text-lg font-bold text-teal-700">🔒 Secure</h3>
          <p className="mt-2 text-gray-600 text-sm">
            Safe backend analysis — your data is protected.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
          <h3 className="text-lg font-bold text-teal-700">🌍 Real-Time</h3>
          <p className="mt-2 text-gray-600 text-sm">
            Updated phishing database with real-time monitoring.
          </p>
        </div>
      </div>
    </div>
    
  );
};

export default Header;

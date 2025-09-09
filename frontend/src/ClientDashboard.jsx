import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function ClientDashboard() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  // Fetch client-specific scanned URLs
  const fetchHistory = async () => {
    try {
      const client = JSON.parse(localStorage.getItem("client"));
      if (!client) return navigate("/client/dashboard");

      const res = await fetch(`http://127.0.0.1:5000/client-history/${client._id}`);
      if (!res.ok) throw new Error("Failed to fetch scan history");

      const data = await res.json();
      setHistory(data.scans || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch scan history");
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleScan = async () => {
    setError("");
    if (!url) {
      setError("Please enter a URL");
      return;
    }
    setLoading(true);

    try {
      const client = JSON.parse(localStorage.getItem("client"));
      const res = await fetch("http://127.0.0.1:5000/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // ✅ FIXED: send client_id instead of clientId
        body: JSON.stringify({ url, client_id: client._id }),
      });

      if (!res.ok) throw new Error("Server error");
      const data = await res.json();

      // Navigate to result page
      navigate("/result2", { state: { result: data } });

      // Refresh history
      fetchHistory();
      setUrl(""); // clear input
    } catch (err) {
      setError("Failed to scan URL. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-12">
      {/* Header */}
      <h1 className="text-4xl font-bold text-gray-900 text-center mb-8">
        🔍 Client Dashboard
      </h1>

      {/* Scanner */}
      <div className="max-w-xl mx-auto mb-12">
        <input
          type="text"
          placeholder="🔗 Paste website link (e.g., https://example.com)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full px-5 py-3 rounded-2xl border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-600 transition disabled:bg-gray-100 disabled:cursor-not-allowed"
          disabled={loading}
        />
        <button
          onClick={handleScan}
          disabled={loading}
          className="mt-4 w-full bg-teal-700 text-white font-medium px-6 py-3 rounded-2xl shadow-md hover:bg-teal-800 disabled:opacity-50 transition duration-200"
        >
          {loading ? "⏳ Scanning..." : "🔍 Scan Website"}
        </button>
        {error && <p className="mt-4 text-red-600 font-medium text-center">{error}</p>}
      </div>

      {/* Scan History */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">📝 Scan History</h2>
        {history.length === 0 ? (
          <p className="text-gray-500">No scans yet.</p>
        ) : (
          <ul className="space-y-4">
            {history.map((entry, idx) => (
              <li
                key={idx}
                className="bg-white border border-gray-200 rounded-2xl p-4 flex justify-between items-center shadow-sm"
              >
                <div className="flex flex-col">
                  <span className="font-medium text-gray-800">{entry.sourceUrl}</span>
                  <span className="text-gray-500 text-sm">
                    {entry.domain}{entry.path || "/"}
                  </span>
                  <span className="text-gray-400 text-xs">
                    {new Date(entry.createdAt).toLocaleString()}
                  </span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    entry.status.toLowerCase().includes("healthy") || entry.status.toLowerCase().includes("clean")
                      ? "bg-green-100 text-green-600"
                      : entry.status.toLowerCase().includes("phish")
                      ? "bg-red-100 text-red-600"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {entry.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

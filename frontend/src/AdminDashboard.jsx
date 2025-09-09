import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const [logins, setLogins] = useState([]);
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Pagination state
  const [urlPage, setUrlPage] = useState(1);
  const [loginPage, setLoginPage] = useState(1);
  const itemsPerPage = 5;

  // Fetch client logins
  async function fetchLogins() {
    try {
      const res = await fetch("http://127.0.0.1:5000/client/logins");
      if (!res.ok) throw new Error("Failed to fetch login history");
      const data = await res.json();
      setLogins(data.logins || []);
    } catch (err) {
      setError(err.message || "Server not responding");
    }
  }

  // Fetch scanned URLs
  async function fetchUrls() {
    try {
      const res = await fetch("http://127.0.0.1:5000/scanned-urls");
      if (!res.ok) throw new Error("Failed to fetch scanned URLs");
      const data = await res.json();
      setUrls(data || []);
    } catch (err) {
      console.error("Error fetching URLs:", err);
    }
  }

  useEffect(() => {
    fetchLogins();
    fetchUrls();
    setLoading(false);

    const interval = setInterval(() => {
      fetchLogins();
      fetchUrls();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("admin");
    navigate("/");
  };

  // Pagination helpers
  const paginate = (data, page) =>
    data.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const urlPages = Math.ceil(urls.length / itemsPerPage);
  const loginPages = Math.ceil(logins.length / itemsPerPage);

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0">
          📊 Admin Dashboard
        </h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white font-semibold px-5 py-2 rounded-xl shadow transition"
        >
          Logout
        </button>
      </div>

      {loading && <p className="text-gray-500">Loading data...</p>}
      {error && <p className="text-red-500 font-medium">{error}</p>}

      {!loading && !error && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Scanned URLs */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              🔍 Scanned URLs
            </h2>
            {urls.length === 0 ? (
              <p className="text-gray-500">No scanned URLs found</p>
            ) : (
              <>
                <ul className="space-y-3">
                  {paginate(urls, urlPage).map((entry, idx) => (
                    <li
                      key={idx}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border border-gray-200 shadow-sm"
                    >
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-800">
                          {entry.sourceUrl}
                        </span>
                        <span className="text-gray-500 text-sm">
                          {entry.domain}
                          {entry.path}
                        </span>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          entry.status.includes("Phishing")
                            ? "bg-red-100 text-red-600"
                            : entry.status.includes("Healthy")
                            ? "bg-green-100 text-green-600"
                            : "bg-yellow-100 text-yellow-600"
                        }`}
                      >
                        {entry.status}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Pagination Controls */}
                <div className="flex justify-between mt-4">
                  <button
                    onClick={() => setUrlPage((p) => Math.max(1, p - 1))}
                    disabled={urlPage === 1}
                    className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                  >
                    Prev
                  </button>
                  <span className="text-gray-600">
                    Page {urlPage} of {urlPages}
                  </span>
                  <button
                    onClick={() => setUrlPage((p) => Math.min(urlPages, p + 1))}
                    disabled={urlPage === urlPages}
                    className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Client Login History */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              👥 Client Login History
            </h2>
            {logins.length === 0 ? (
              <p className="text-gray-500">No client logins found</p>
            ) : (
              <>
                <ul className="space-y-3">
                  {paginate(logins, loginPage).map((login, idx) => (
                    <li
                      key={idx}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border border-gray-200 shadow-sm"
                    >
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-800">
                          {login.name}
                        </span>
                        <span className="text-gray-500 text-sm">
                          {login.email}
                        </span>
                      </div>
                      <span className="text-gray-400 text-xs">
                        {new Date(login.createdAt).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Pagination Controls */}
                <div className="flex justify-between mt-4">
                  <button
                    onClick={() => setLoginPage((p) => Math.max(1, p - 1))}
                    disabled={loginPage === 1}
                    className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                  >
                    Prev
                  </button>
                  <span className="text-gray-600">
                    Page {loginPage} of {loginPages}
                  </span>
                  <button
                    onClick={() => setLoginPage((p) => Math.min(loginPages, p + 1))}
                    disabled={loginPage === loginPages}
                    className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

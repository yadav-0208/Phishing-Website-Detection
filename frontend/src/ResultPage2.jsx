import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ClipboardDocumentIcon } from "@heroicons/react/24/outline";

export default function ResultPage2() {
  const location = useLocation();
  const navigate = useNavigate();

  const { result } = location.state || {};

  if (!result) {
    navigate("/client/dashboard");
    return null;
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  // Fallback values
  const sourceUrl = result.sourceUrl || result.url || "Unknown URL";
  const domain = result.domain || "N/A";
  const path = result.path || "/";
  const status = result.status || result.prediction || "Unknown";
  const screenshotUrl = result.screenshotUrl || "";

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 text-center">
          Scan Result for{" "}
          <span className="text-teal-600">{sourceUrl}</span>
        </h1>

        <span
          className={`block text-center mb-8 px-4 py-2 rounded-full text-sm font-semibold w-max mx-auto ${
            status.toLowerCase().includes("healthy") || status.toLowerCase().includes("clean")
              ? "bg-green-100 text-green-800"
              : status.toLowerCase().includes("phish")
              ? "bg-red-100 text-red-600"
              : "bg-yellow-100 text-yellow-800"
          }`}
        >
          {status.toLowerCase().includes("healthy") || status.toLowerCase().includes("clean")
            ? "Clean"
            : status}
        </span>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Panel - Details */}
          <div className="flex-1 bg-gray-50 rounded-xl p-6 shadow-inner">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Scan Details</h2>
            <div className="space-y-4">
              <DetailRow label="Source URL" value={sourceUrl} isLink copyable />
              <DetailRow label="Domain" value={domain} />
              <DetailRow label="Path" value={path} />
              <DetailRow label="Status" value={status} status />
            </div>
          </div>

          {/* Right Panel - Screenshot */}
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Screenshot</h2>
            {screenshotUrl ? (
              <img
                src={screenshotUrl}
                alt="Website Screenshot"
                className="w-full rounded-xl border border-gray-200 shadow-md"
              />
            ) : (
              <div className="w-full h-64 flex items-center justify-center bg-gray-200 rounded-xl border border-gray-200">
                <span className="text-gray-500">No screenshot available</span>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => navigate("/client/dashboard")}
          className="mt-8 bg-teal-700 hover:bg-teal-800 text-white font-medium px-6 py-3 rounded-2xl w-short shadow-md transition duration-200"
        >
          New Scan
        </button>
      </div>
    </div>
  );
}

function DetailRow({ label, value, isLink, copyable, status }) {
  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    alert("Copied to clipboard!");
  };

  let statusColor = "text-gray-800";
  if (status) {
    if (value.toLowerCase().includes("healthy") || value.toLowerCase().includes("clean")) {
      statusColor = "text-green-600 font-semibold";
    } else if (value.toLowerCase().includes("phish")) {
      statusColor = "text-red-600 font-semibold";
    } else {
      statusColor = "text-yellow-600 font-semibold";
    }
  }

  return (
    <div className="flex items-center justify-between">
      <span className="font-medium text-gray-700">{label}:</span>
      <span className={`flex items-center ${statusColor} break-words`}>
        {isLink ? (
          <a href={value} target="_blank" rel="noopener noreferrer" className="hover:underline text-teal-600">
            {value}
          </a>
        ) : (
          value
        )}
        {copyable && (
          <ClipboardDocumentIcon
            onClick={handleCopy}
            className="w-5 h-5 ml-2 cursor-pointer text-gray-400 hover:text-teal-600"
            title="Copy to clipboard"
          />
        )}
      </span>
    </div>
  );
}

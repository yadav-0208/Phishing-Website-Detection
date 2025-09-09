import { Link } from "react-router-dom";
import logo from "./assets/logo.svg"; // adjust the path if needed

export default function Navbar() {
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        
        {/* Left side: logo + app name */}
        <div className="flex items-center space-x-3">
          <img
            src={logo}
            alt="Detect One Logo"
            className="h-9 w-9 object-contain"
          />
          <span className="text-xl font-bold text-gray-900">Detect One</span>
        </div>

        {/* Center: menu links */}
        <div className="hidden md:flex space-x-8 text-gray-700 font-medium">
          <Link to="/" className="hover:text-teal-700 transition">Home</Link>
          <Link to="/admin" className="hover:text-teal-700 transition">Admin</Link>
         
        </div>

        {/* Right side: buttons */}
        <div className="space-x-4">
          <Link
            to="/login"
            className="px-4 py-2 border border-teal-800 text-teal-800 rounded-lg hover:bg-teal-50 transition font-medium"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-4 py-2 rounded-lg transition"
          >
            Start Free
          </Link>
        </div>
      </div>
    </nav>
  );
}

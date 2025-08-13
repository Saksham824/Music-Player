import { useState } from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-gray-900 px-4 py-3 shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-extrabold text-green-400 tracking-tight hover:text-green-300 transition-colors"
        >
          SunoNow{" "}
          <span role="img" aria-label="headphones">
            🎧
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex gap-8 items-center">
          <Link
            to="/"
            className="text-gray-200 hover:text-green-400 font-medium transition-colors"
          >
            Home
          </Link>
          <Link
            to="/categories"
            className="text-gray-200 hover:text-green-400 font-medium transition-colors"
          >
            Categories
          </Link>
          <Link
            to="/search"
            className="text-gray-200 hover:text-green-400 font-medium transition-colors"
          >
            Search
          </Link>
        </div>

        {/* Hamburger Button */}
        <button
          className="md:hidden flex items-center text-gray-200 hover:text-green-400 focus:outline-none"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg
            className="w-7 h-7"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            {menuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 8h16M4 16h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden text-center mt-2 space-y-2 px-2 pb-3">
          <Link
            to="/"
            className="block text-gray-200 hover:text-green-400 font-medium transition-colors py-2"
            onClick={() => setMenuOpen(false)}
          >
            Home
          </Link>
          <Link
            to="/categories"
            className="block text-gray-200 hover:text-green-400 font-medium transition-colors py-2"
            onClick={() => setMenuOpen(false)}
          >
            Categories
          </Link>
          <Link
            to="/search"
            className="block text-gray-200 hover:text-green-400 font-medium transition-colors py-2"
            onClick={() => setMenuOpen(false)}
          >
            Search
          </Link>
        </div>
      )}
    </nav>
  );
}

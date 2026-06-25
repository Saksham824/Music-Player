import { useNavigate } from "react-router-dom";
import axios from "axios";

// You can add icons or emojis for each category for more visual appeal
const categories = [
  { name: "Hindi", icon: "🎶" },
  { name: "English", icon: "🎤" },
  { name: "Punjabi", icon: "🥁" },
];

export default function Categories() {
  const navigate = useNavigate();

  const handleClick = async (category) => {
    try {
      const res = await axios.get(`https://saavn.sumit.co/api/search/songs?query=${category}`);
      const songs = res.data.data.results.slice(0, 50);

      if (songs.length) {
        navigate(`/category/${category}`, { state: { songs } });
      } else {
        alert("No songs found for this category.");
      }
    } catch (err) {
      console.error("Category fetch failed", err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold mb-8 flex items-center gap-2 text-green-400">
        <span role="img" aria-label="categories">🗂️</span> Browse Categories
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {categories.map((cat, i) => (
          <button
            key={i}
            onClick={() => handleClick(cat.name)}
            className={`
              group relative bg-gradient-to-br from-green-500/80 to-green-700/80
              text-white rounded-2xl px-6 py-10 font-bold shadow-lg
              hover:from-green-600 hover:to-green-800 hover:scale-105
              transition-all duration-200 ease-in-out
              focus:outline-none focus:ring-2 focus:ring-green-300
              flex flex-col items-center justify-center
              backdrop-blur-md
            `}
            // Optional: Add a ripple effect on click (see below)
          >
            <span className="text-4xl mb-3 drop-shadow">{cat.icon}</span>
            <span className="text-xl tracking-wide">{cat.name}</span>
            {/* Optional: Animated underline on hover */}
            <span className="absolute left-1/2 -bottom-2 w-0 group-hover:w-2/3 h-1 bg-white/40 rounded-full transition-all duration-300 -translate-x-1/2"></span>
          </button>
        ))}
      </div>
    </div>
  );
}
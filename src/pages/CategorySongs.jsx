import { useLocation } from "react-router-dom";

export default function CategorySongs() {
  const location = useLocation();
  const { songs } = location.state || { songs: [] };

  if (!songs.length)
    return (
      <div className="flex justify-center py-16">
        <p className="text-gray-400 text-lg italic">No songs available.</p>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-extrabold mb-8 flex items-center gap-2 text-green-400">
        <span role="img" aria-label="music">🎵</span> Songs
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {songs.map((song) => {
          // Find a playable audio URL
          let audioURL = song.downloadUrl?.[4]?.url;
          if (!audioURL && song.downloadUrl?.length) {
            audioURL = song.downloadUrl.at(-1).url;
          }
          const isPlayable = audioURL && !audioURL.endsWith(".com");

          return (
            <div
              key={song.id}
              className={`group bg-gray-900/80 rounded-2xl shadow hover:shadow-xl transition flex items-center gap-4 px-4 py-3 cursor-pointer ${
                isPlayable ? "hover:bg-green-900/30" : "opacity-60 cursor-not-allowed"
              }`}
              onClick={() => {
                if (!isPlayable) {
                  alert("No playable audio for this song.");
                  return;
                }
                const playableSong = {
                  name: song.name || song.title,
                  primaryArtists:
                    song.artists?.primary?.map((a) => a.name).join(", ") ||
                    song.primaryArtists,
                  url: audioURL,
                  image:
                    song.image?.[1]?.url ||
                    song.image?.[0]?.url ||
                    song.image?.[2]?.url ||
                    "/fallback.jpg",
                };
                window.dispatchEvent(
                  new CustomEvent("play-song", { detail: playableSong })
                );
              }}
              tabIndex={isPlayable ? 0 : -1}
              aria-disabled={!isPlayable}
            >
              <div className="flex-shrink-0">
                <img
                  src={
                    song.image?.[1]?.url ||
                    song.image?.[0]?.url ||
                    song.image?.[2]?.url ||
                    "/fallback.jpg"
                  }
                  alt={song.name || song.title}
                  className="w-16 h-16 rounded-xl object-cover shadow"
                  loading="lazy"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">
                  {song.name || song.title}
                </p>
                <p className="text-xs text-gray-400 truncate">
                  {song.artists?.primary?.map((a) => a.name).join(", ") ||
                    song.primaryArtists}
                </p>
              </div>
              <span
                className={`text-2xl transition-transform group-hover:scale-125 ${
                  isPlayable
                    ? "text-green-400 group-hover:text-green-300"
                    : "text-gray-500"
                }`}
              >
                ▶
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
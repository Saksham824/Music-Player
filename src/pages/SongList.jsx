import { useParams } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import axios from "axios";

export default function SongList() {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`https://saavn.sumit.co/api/albums?id=${id}`)
      .then((res) => {
        setAlbum(res.data.data);
      })
      .catch((err) => console.error("Album load failed", err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-400"></div>
      </div>
    );
  if (!album)
    return <p className="text-white text-center py-10">Album not found.</p>;
  if (!album?.songs?.length)
    return <p className="text-white text-center py-10">No songs found in this album.</p>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Album Info */}
      <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 bg-gray-900/80 rounded-2xl shadow-lg p-6">
        <img
          src={album.image?.[2]?.url || album.image?.[0]?.url || "/fallback.jpg"}
          alt={album.name}
          className="w-32 h-32 rounded-2xl object-cover shadow"
          loading="lazy"
        />
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-3xl font-extrabold mb-2 text-green-400 flex items-center gap-2 justify-center sm:justify-start">
            <span role="img" aria-label="album">📀</span> {album.name}
          </h1>
          <p className="text-sm text-gray-400 mb-2">{album.description}</p>
          <div className="flex flex-wrap gap-2 text-xs text-gray-300">
            {album.artists?.primary?.map(a => (
              <span key={a.id} className="bg-gray-800/60 px-2 py-1 rounded">{a.name}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Song List */}
      <div className="space-y-4">
        {album.songs.map((song, idx) => {
          // Find a playable audio URL
          let audioURL = song.downloadUrl?.[4]?.url;
          if (!audioURL && song.downloadUrl?.length) {
            audioURL = song.downloadUrl.at(-1).url;
          }
          const isPlayable = audioURL && !audioURL.endsWith(".com");

          return (
            <div
              key={song.id}
              className={`group bg-gray-800/80 rounded-xl shadow hover:shadow-xl transition flex items-center justify-between px-4 py-3 cursor-pointer ${
                isPlayable ? "hover:bg-green-900/30" : "opacity-60 cursor-not-allowed"
              }`}
              onClick={() => {
                if (!isPlayable) {
                  alert("No playable audio for this song.");
                  return;
                }
                const playableSong = {
                  name: song.name,
                  primaryArtists: song.artists?.primary?.map(a => a.name).join(", ") || "",
                  url: audioURL,
                  image: song.image?.[1]?.url || song.image?.[0]?.url,
                };
                window.dispatchEvent(new CustomEvent("play-song", { detail: playableSong }));
              }}
              tabIndex={isPlayable ? 0 : -1}
              aria-disabled={!isPlayable}
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={song.image?.[1]?.url || song.image?.[0]?.url || "/fallback.jpg"}
                  alt={song.name}
                  className="w-12 h-12 rounded-lg object-cover"
                  loading="lazy"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{song.name}</p>
                  <p className="text-xs text-gray-400 truncate">
                    {song.artists?.primary?.map(a => a.name).join(", ")}
                  </p>
                </div>
              </div>
              <span className={`text-2xl transition-transform group-hover:scale-125 ${isPlayable ? "text-green-400 group-hover:text-green-300" : "text-gray-500"}`}>
                ▶
              </span>
              
            </div>
          );
        })}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import axios from "axios";

export default function Home() {
  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRandomData = async () => {
      try {
        const songRes = await axios.get(`https://saavn.sumit.co/api/search/songs?query=punjabi`);
        setSongs(songRes.data.data.results.slice(0, 20));

        const albumRes = await axios.get(`https://saavn.sumit.co/api/search/albums?query=punjabi`);
        setAlbums(albumRes.data.data.results.slice(0, 20));
      } catch (err) {
        console.error("Home data fetch failed", err);
      }
      setLoading(false);
    };

    fetchRandomData();
  }, []);

  const handlePlaySong = async (song) => {
    try {
      if (!song.id) {
        alert("No valid song ID found.");
        return;
      }
      const res = await axios.get(`https://saavn.sumit.co/api/songs?ids=${song.id}`);
      const fullSong = res.data.data?.[0];

      if (!fullSong) {
        alert("Song not found.");
        return;
      }

      let audioURL = fullSong.downloadUrl?.[4]?.url;
      if (!audioURL && fullSong.downloadUrl?.length) {
        audioURL = fullSong.downloadUrl.at(-1).url;
      }

      if (!audioURL || audioURL.endsWith(".com")) {
        alert("No playable audio for this song.");
        return;
      }

      const playableSong = {
        name: fullSong.name,
        primaryArtists: fullSong.artists?.primary?.map(a => a.name).join(", ") || "",
        url: audioURL,
        image: fullSong.image?.[1]?.url || fullSong.image?.[0]?.url,
      };

      window.dispatchEvent(new CustomEvent("play-song", { detail: playableSong }));
    } catch (err) {
      console.error("Failed to play song", err);
    }
  };

  const handlePlayAlbum = async (albumId) => {
    try {
      const res = await axios.get(`https://saavn.sumit.co/api/albums?id=${albumId}`);
      const albumData = res.data.data;

      if (!albumData?.songs?.length) {
        alert("No songs found in album.");
        return;
      }

      const firstSong = albumData.songs[0];

      let audioURL = firstSong.downloadUrl?.[4]?.url;
      if (!audioURL && firstSong.downloadUrl?.length) {
        audioURL = firstSong.downloadUrl[firstSong.downloadUrl.length - 1].url;
      }

      if (!audioURL || audioURL.endsWith(".com")) {
        alert("No playable audio in album.");
        return;
      }

      const playableSong = {
        name: firstSong.name,
        primaryArtists: firstSong.artists?.primary?.map(a => a.name).join(", ") || "",
        url: audioURL,
        image: firstSong.image?.[1]?.url || firstSong.image?.[0]?.url,
      };

      window.dispatchEvent(new CustomEvent("play-song", { detail: playableSong }));
    } catch (err) {
      console.error("Failed to play album", err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      {/* Loading Spinner */}
      {loading && (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-400"></div>
        </div>
      )}

      {/* 🎵 Random Songs */}
      {!loading && (
        <section>
          <h2 className="text-3xl font-extrabold mb-6 flex items-center gap-2 text-green-400">
            <span role="img" aria-label="music">🎵</span> Random Songs
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {songs.map((song) => (
              <div
                key={song.id}
                className="relative group bg-gray-900/80 rounded-2xl shadow hover:shadow-xl hover:bg-gray-800/90 transition cursor-pointer flex flex-col"
                onClick={() => handlePlaySong(song)}
              >
                <div className="aspect-square w-full overflow-hidden rounded-t-2xl relative">
                  <img
                    src={song.image?.[2]?.url || song.image?.[1]?.url || "/fallback.jpg"}
                    alt={song.title}
                    className="object-cover w-full h-full group-hover:scale-105 transition"
                    loading="lazy"
                  />
                  {/* Play Button Overlay */}
                  <button
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/40"
                    tabIndex={-1}
                  >
                    <svg className="w-12 h-12 text-green-400" fill="currentColor" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="12" fill="black" fillOpacity="0.5"/>
                      <polygon points="10,8 16,12 10,16" fill="currentColor"/>
                    </svg>
                  </button>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="font-semibold text-white truncate">{song.title}</p>
                  <p className="text-xs text-gray-400 truncate">{song.primaryArtists}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 📀 Random Albums */}
      {!loading && (
        <section>
          <h2 className="text-3xl font-extrabold mb-6 flex items-center gap-2 text-pink-400">
            <span role="img" aria-label="album">📀</span> Random Albums
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {albums.map((album) => (
              <div
                key={album.id}
                className="relative group bg-gray-900/80 rounded-2xl shadow hover:shadow-xl hover:bg-gray-800/90 transition cursor-pointer flex flex-col"
                onClick={() => handlePlayAlbum(album.id)}
              >
                <div className="aspect-square w-full overflow-hidden rounded-t-2xl relative">
                  <img
                    src={album.image?.[2]?.url || album.image?.[1]?.url || "/fallback.jpg"}
                    alt={album.title}
                    className="object-cover w-full h-full group-hover:scale-105 transition"
                    loading="lazy"
                  />
                  {/* Play Button Overlay */}
                  <button
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/40"
                    tabIndex={-1}
                  >
                    <svg className="w-12 h-12 text-pink-400" fill="currentColor" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="12" fill="black" fillOpacity="0.5"/>
                      <polygon points="10,8 16,12 10,16" fill="currentColor"/>
                    </svg>
                  </button>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="font-semibold text-white truncate">{album.title}</p>
                  <p className="text-xs text-gray-400 truncate">{album.artist}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
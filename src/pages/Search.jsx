import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ songs: [], albums: [], artists: [] });
  const [loading, setLoading] = useState(false);
  const [artistSongs, setArtistSongs] = useState([]); // ✅ Songs from selected artist

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await axios.get(`https://saavn.sumit.co/api/search?query=${query}`);
      const artistRes = await axios.get(`https://saavn.sumit.co/api/search/artists?query=${query}`);
      setResults({
        songs: res.data.data.songs.results || [],
        albums: res.data.data.albums.results || [],
        artists: artistRes.data.data.results || [],
      });
      setArtistSongs([]);
    } catch (err) {
      console.error("Search failed", err);
    }
    setLoading(false);
  };

  const handlePlay = async (song) => {
    try {
      let apiUrl = "";
      if (song.perma_url || song.permaUrl) {
        apiUrl = `https://saavn.sumit.co/api/songs?link=${encodeURIComponent(song.perma_url || song.permaUrl)}`;
      } else if (song.id) {
        apiUrl = `https://saavn.sumit.co/api/songs?ids=${song.id}`;
      } else {
        alert("No valid song reference found.");
        return;
      }

      const res = await axios.get(apiUrl);
      const fullSong = res.data.data?.[0];

      if (!fullSong) {
        alert("Song details not found.");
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
        primaryArtists: fullSong.artists?.primary?.map(a => a.name).join(", "),
        url: audioURL,
        image: fullSong.image?.[1]?.url || fullSong.image?.[0]?.url,
      };

      window.dispatchEvent(new CustomEvent("play-song", { detail: playableSong }));
    } catch (err) {
      console.error("❌ Failed to load song", err);
    }
  };

 const fetchArtistSongs = async (artistId) => {
  try {
    const res = await axios.get(`https://saavn.sumit.co/api/artists?id=${artistId}`);

    // Sometimes it's res.data.data.topSongs.songs, sometimes it's directly topSongs
    let songsArray = [];
    if (Array.isArray(res.data.data.topSongs)) {
      songsArray = res.data.data.topSongs;
    } else if (Array.isArray(res.data.data.topSongs?.songs)) {
      songsArray = res.data.data.topSongs.songs;
    }

    // Limit to 10 songs
    songsArray = songsArray.slice(0, 20);

    // Ensure perma_url exists for playback
    songsArray = songsArray.map(song => ({
      ...song,
      perma_url: song.perma_url || song.permaUrl || song.url
    }));

    setArtistSongs(songsArray);
  } catch (err) {
    console.error("Failed to fetch artist songs", err);
  }
};


  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search songs, albums, artists..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="flex-1 p-3 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition"
        />
        <button
          onClick={handleSearch}
          className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-lg font-semibold transition flex items-center justify-center"
        >
          Search
        </button>
      </div>

      {loading && <div className="text-center text-gray-400">Loading...</div>}

      {/* 🎵 Songs */}
      {results.songs.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-3 text-green-400">🎵 Songs</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {results.songs.map((song) => (
              <div key={song.id} className="bg-gray-800/80 rounded-xl p-3 cursor-pointer" onClick={() => handlePlay(song)}>
                <img src={song.image?.[2]?.url} alt={song.title} className="rounded mb-2" />
                <p className="text-white text-sm truncate">{song.title}</p>
                <p className="text-xs text-gray-400 truncate">{song.primaryArtists}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 📀 Albums */}
      {results.albums.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold mb-3 text-green-400">📀 Albums</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {results.albums.map((album) => (
              <Link to={`/songs/${album.id}`} key={album.id}>
                <div className="bg-gray-800/80 rounded-xl p-3">
                  <img src={album.image?.[2]?.url} alt={album.title} className="rounded mb-2" />
                  <p className="text-white text-sm truncate">{album.title}</p>
                  <p className="text-xs text-gray-400 truncate">{album.artist}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 🎤 Artists */}
      {results.artists.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold mb-3 text-green-400">🎤 Artists</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {results.artists.map((artist) => (
  <Link to={`/artist/${artist.id}`} key={artist.id}>
    <div className="bg-gray-800/80 rounded-xl p-3 cursor-pointer hover:bg-gray-700 transition">
      <img
        src={artist.image?.[2]?.url}
        alt={artist.name}
        className="rounded-full mb-2 w-24 h-24 object-cover mx-auto"
      />
      <p className="text-white text-center font-semibold">{artist.name}</p>
    </div>
  </Link>
))}
          </div>
        </section>
      )}

      {/* 🎶 Artist Songs */}
      {artistSongs.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold mb-3 text-green-400">🎶 Songs by Artist</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {artistSongs.map((song) => (
              <div key={song.id} className="bg-gray-800/80 rounded-xl p-3 cursor-pointer" onClick={() => handlePlay(song)}>
                <img src={song.image?.[2]?.url} alt={song.name} className="rounded mb-2" />
                <p className="text-white text-sm truncate">{song.name}</p>
                <p className="text-xs text-gray-400 truncate">{song.primaryArtists}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

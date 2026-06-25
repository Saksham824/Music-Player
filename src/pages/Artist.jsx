import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

export default function Artist() {
  const { id } = useParams();
  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [albumSongs, setAlbumSongs] = useState([]);

  // Fetch artist's songs & albums
  useEffect(() => {
    const fetchArtist = async () => {
      try {
        const res = await axios.get(`https://saavn.sumit.co/api/artists?id=${id}`);
        const artistData = res.data.data;
        setSongs(artistData.topSongs || []); // ✅ All songs
        setAlbums(artistData.topAlbums || []); // ✅ All albums
      } catch (err) {
        console.error("Error fetching artist", err);
      }
    };
    fetchArtist();
  }, [id]);

  // Fetch songs from an album
  const fetchAlbumSongs = async (albumId) => {
    try {
      const res = await axios.get(`https://saavn.sumit.co/api/albums?id=${albumId}`);
      setAlbumSongs(res.data.data.songs || []);
    } catch (err) {
      console.error("Error fetching album songs", err);
    }
  };

  // Play a song
  const handlePlay = async (song) => {
    try {
      const res = await axios.get(`https://saavn.sumit.co/api/songs?ids=${song.id}`);
      const fullSong = res.data.data?.[0];
      if (!fullSong) return;

      let audioURL = fullSong.downloadUrl?.at(-1)?.url;
      if (!audioURL || audioURL.endsWith(".com")) {
        alert("No playable audio found.");
        return;
      }

      const playableSong = {
        name: fullSong.name,
        primaryArtists: fullSong.artists?.primary?.map(a => a.name).join(", "),
        url: audioURL,
        image: fullSong.image?.[1]?.url,
      };

      window.dispatchEvent(new CustomEvent("play-song", { detail: playableSong }));
    } catch (err) {
      console.error("Play failed", err);
    }
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      {/* Songs Section */}
      <h2 className="text-2xl font-bold text-green-400 mb-3">🎵 Songs</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
        {songs.map((song) => (
          <div
            key={song.id}
            className="bg-gray-800 p-3 rounded cursor-pointer hover:bg-gray-700"
            onClick={() => handlePlay(song)}
          >
            <img src={song.image?.[2]?.url} alt={song.name} className="rounded mb-2" />
            <p className="text-white truncate">{song.name}</p>
            <p className="text-xs text-gray-400 truncate">{song.primaryArtists}</p>
          </div>
        ))}
      </div>

      {/* Albums Section */}
      <h2 className="text-2xl font-bold text-green-400 mt-10 mb-3">📀 Albums</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
        {albums.map((album) => (
          <div
            key={album.id}
            className="bg-gray-800 p-3 rounded cursor-pointer hover:bg-gray-700"
            onClick={() => fetchAlbumSongs(album.id)}
          >
            <img src={album.image?.[2]?.url} alt={album.name} className="rounded mb-2" />
            <p className="text-white truncate">{album.name}</p>
            <p className="text-xs text-gray-400 truncate">{album.artist}</p>
          </div>
        ))}
      </div>

      {/* Album Songs Section */}
      {albumSongs.length > 0 && (
        <>
          <h2 className="text-2xl font-bold text-green-400 mt-10 mb-3">🎶 Songs from Album</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {albums.map((album) => (
          <Link to={`/album/${album.id}`} key={album.id}>
            <div className="bg-gray-800 p-3 rounded cursor-pointer hover:bg-gray-700">
              <img src={album.image?.[2]?.url} alt={album.name} className="rounded mb-2" />
              <p className="text-white truncate">{album.name}</p>
              <p className="text-xs text-gray-400 truncate">{album.artist}</p>
            </div>
          </Link>
        ))}
          </div>
        </>
      )}
    </div>
  );
}

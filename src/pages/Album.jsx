import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

export default function Album() {
  const { id } = useParams();
  const [songs, setSongs] = useState([]);

  useEffect(() => {
    const fetchAlbum = async () => {
      try {
        const res = await axios.get(`https://saavn.sumit.co/api/albums?id=${id}`);
        setSongs(res.data.data.songs || []);
      } catch (err) {
        console.error("Error fetching album", err);
      }
    };
    fetchAlbum();
  }, [id]);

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
      <h2 className="text-2xl font-bold text-green-400 mb-3">🎶 Songs in Album</h2>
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
    </div>
  );
}

import { useContext, useEffect, useRef, useState } from "react";
import { MusicContext } from "../context/MusicPlayerContext";
import { FaPlay, FaPause, FaVolumeUp } from "react-icons/fa";

export default function MusicPlayer() {
  const { currentSong } = useContext(MusicContext);
  const audioRef = useRef(null);

  // State for controls
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  // Load and play new song
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load();
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  }, [currentSong]);

  // Update duration
  const handleLoadedMetadata = () => {
    setDuration(audioRef.current.duration);
  };

  // Update current time
  const handleTimeUpdate = () => {
    setCurrentTime(audioRef.current.currentTime);
  };

  // Play/Pause toggle
  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // Seek
  const handleSeek = (e) => {
    const time = Number(e.target.value);
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  // Volume
  const handleVolume = (e) => {
    const vol = Number(e.target.value);
    audioRef.current.volume = vol;
    setVolume(vol);
  };

  // Format time helper
  const formatTime = (sec) => {
    if (isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  if (!currentSong) return null;

  return (
    <div className="
      fixed bottom-0 left-0 right-0 z-50
      bg-gray-900/80 backdrop-blur
      shadow-2xl
      px-4 py-3 sm:px-6 sm:py-3
      flex flex-col sm:flex-row items-center gap-4 sm:gap-6
      justify-between
      rounded-t-2xl
      max-w-2xl mx-auto
      border-t border-gray-800
      transition-all
      ring-1 ring-gray-700/40
    ">
      {/* Album Art */}
      {currentSong.image && (
        <img
          src={currentSong.image}
          alt={currentSong.name}
          className="w-14 h-14 rounded-xl object-cover shadow-lg border-2 border-gray-700 hidden sm:block"
          loading="lazy"
        />
      )}

      {/* Song Info */}
      <div className="flex-1 min-w-0 flex flex-col items-center sm:items-start">
        <p className="text-white font-semibold text-base truncate w-full max-w-xs">{currentSong.name}</p>
        <p className="text-xs text-gray-400 truncate w-full max-w-xs">{currentSong.primaryArtists}</p>
      </div>

      {/* Custom Controls */}
      <div className="flex flex-col gap-2 w-full sm:w-auto">
        <div className="flex items-center gap-3 justify-center">
          <button
            onClick={togglePlay}
            className="text-white bg-green-500 hover:bg-green-600 active:bg-green-700 rounded-full p-3 shadow-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <FaPause size={20} /> : <FaPlay size={20} />}
          </button>
          <span className="text-xs text-gray-300 font-mono w-10 text-right">{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration}
            value={currentTime}
            onChange={handleSeek}
            className="w-32 sm:w-40 accent-green-500 rounded-lg overflow-hidden bg-gray-700 h-2"
            style={{ accentColor: "#22c55e" }}
          />
          <span className="text-xs text-gray-300 font-mono w-10">{formatTime(duration)}</span>
        </div>
        <div className="flex items-center gap-2 justify-center">
          <FaVolumeUp className="text-gray-400" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={handleVolume}
            className="w-20 accent-green-500 rounded-lg overflow-hidden bg-gray-700 h-2"
            style={{ accentColor: "#22c55e" }}
          />
        </div>
      </div>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={currentSong.url}
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => setIsPlaying(false)}
        autoPlay
      />
    </div>
  );
}
import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music, Lock, Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface AudioTrack {
  title: string;
  duration: string;
  fileSize: string;
  source: string;
  isDemo?: boolean;
}

const LOCKED_TRACKS: AudioTrack[] = [
  {
    title: 'The Mandalorian (Beskar Armor Voice Directive)',
    duration: '0:34',
    fileSize: '4.2 MB',
    source: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    title: 'Gladiator II (Ancient Rome Teaser Script Read)',
    duration: '1:12',
    fileSize: '11.8 MB',
    source: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    title: 'The Last of Us Part II (Joel Acoustic Guitar Warmup Rehearsal)',
    duration: '1:45',
    fileSize: '16.5 MB',
    source: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  }
];

interface AudioPlayerSectionProps {
  isVip: boolean;
  onUnlockClick: () => void;
}

export default function AudioPlayerSection({ isVip, onUnlockClick }: AudioPlayerSectionProps) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(212); // Simulated track time progress in seconds

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  const currentTrack = LOCKED_TRACKS[currentTrackIndex];

  // Sync Audio API playing
  useEffect(() => {
    if (isVip) {
      if (!audioRef.current) {
        audioRef.current = new Audio(currentTrack.source);
      } else {
        audioRef.current.src = currentTrack.source;
        audioRef.current.load();
      }
      audioRef.current.volume = volume;

      if (isPlaying) {
        audioRef.current.play().catch(() => {
          setIsPlaying(false);
        });
        startProgressTimer();
      } else {
        audioRef.current.pause();
        stopProgressTimer();
      }
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      stopProgressTimer();
    };
  }, [currentTrackIndex, isVip]);

  useEffect(() => {
    if (isVip && audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
        startProgressTimer();
      } else {
        audioRef.current.pause();
        stopProgressTimer();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const startProgressTimer = () => {
    stopProgressTimer();
    intervalRef.current = window.setInterval(() => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
        if (audioRef.current.duration) {
          setDuration(audioRef.current.duration);
        }
        if (audioRef.current.ended) {
          handleNext();
        }
      }
    }, 250);
  };

  const stopProgressTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handlePlayPause = () => {
    if (!isVip) {
      onUnlockClick();
      return;
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (!isVip) return;
    setCurrentTrackIndex(prev => (prev + 1) % LOCKED_TRACKS.length);
    setIsPlaying(true);
    setCurrentTime(0);
  };

  const handlePrev = () => {
    if (!isVip) return;
    setCurrentTrackIndex(prev => (prev - 1 + LOCKED_TRACKS.length) % LOCKED_TRACKS.length);
    setIsPlaying(true);
    setCurrentTime(0);
  };

  const handleTimelineChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setCurrentTime(value);
    if (audioRef.current) {
      audioRef.current.currentTime = value;
    }
  };

  // Helper formatting mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="bg-black border border-white/10 rounded-none p-6 relative">
      {/* Absolute Glow Background Accent */}
      <div className="absolute top-0 right-0 h-40 w-40 bg-amber-500/5 rounded-none blur-3xl pointer-events-none"></div>

      {/* Section Header */}
      <div className="flex justify-between items-center mb-5 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <Music className="h-5 w-5 text-amber-500" />
          <h3 className="text-xl font-display font-black text-white tracking-wide uppercase">Exclusive Voice Logs & Clips</h3>
        </div>
        {isVip ? (
          <span className="text-4xs font-mono bg-white text-black font-black border border-white px-2 py-0.5 rounded-none uppercase tracking-wider">
            Connected Mando VIP / Beskar Member
          </span>
        ) : (
          <span className="text-4xs font-mono bg-zinc-900 text-zinc-400 font-bold border border-zinc-800 px-2 py-0.5 rounded-none uppercase tracking-wider">
            Guest Demo Mode
          </span>
        )}
      </div>

      {!isVip ? (
        /* LOCKED OVERLAY (Vanguard/Guest) */
        <div className="flex flex-col md:flex-row items-center gap-6 py-4 relative z-10">
          <div className="h-28 w-28 md:h-36 md:w-36 rounded-none bg-zinc-950 flex items-center justify-center border-2 border-dashed border-white/20 shadow-none shrink-0 group relative overflow-hidden">
            <Lock className="h-10 w-10 text-amber-500 z-10" />
          </div>

          <div className="text-center md:text-left space-y-4 flex-1">
            <div className="space-y-1">
              <h4 className="text-base font-display font-black text-white uppercase tracking-wider">Mando VIP & Beskar Exclusive Logs</h4>
              <p className="text-xs text-zinc-300 font-mono leading-relaxed max-w-lg">
                Listen to raw audio script readings, voice directors notes, and exclusive greetings curated directly by Pedro Pascal.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <button
                onClick={onUnlockClick}
                className="bg-white hover:bg-amber-500 text-black font-mono font-black py-2.5 px-5 rounded-none text-xs leading-none flex items-center gap-2 cursor-pointer transition uppercase tracking-widest border border-white"
                id="unlock-music-vanguard-btn"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Unlock Streaming Access
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ACTIVE MULTI-TRACK VIP PLAYER */
        <div className="space-y-5 relative z-10 font-mono">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Pulsing Album vinyl/art cover */}
            <div className="relative h-28 w-28 md:h-24 md:w-24 rounded-none bg-zinc-900 flex items-center justify-center border border-white/20 shrink-0 overflow-hidden">
              <Music className={`h-8 w-8 text-amber-500 ${isPlaying ? 'animate-bounce' : ''}`} />
              
              {/* Spinning visual cue */}
              {isPlaying && (
                <div className="absolute inset-0 border-2 border-dashed border-amber-500 rounded-none animate-spin duration-7000"></div>
              )}
            </div>

            {/* Current title and dynamic soundwave */}
            <div className="flex-1 w-full text-center md:text-left space-y-3">
              <div>
                <p className="text-3xs font-mono text-amber-500 uppercase tracking-widest font-black leading-none">Currently Playing</p>
                <h4 className="text-lg font-display font-black text-white truncate uppercase tracking-tight mt-1">{currentTrack.title}</h4>
                <p className="text-3xs font-mono text-zinc-400 mt-0.5">Duration: {currentTrack.duration} • File Size: {currentTrack.fileSize}</p>
              </div>

              {/* Dynamic Soundwave Visualizer Bars */}
              <div className="h-8 flex items-end justify-center md:justify-start gap-1">
                {[...Array(24)].map((_, idx) => (
                  <div
                    key={idx}
                    className="w-1 bg-amber-500 rounded-none visualizer-bar"
                    style={{
                      height: '4px',
                      animationPlayState: isPlaying ? 'running' : 'paused',
                      // vary seed animation speed for high rhythm aesthetics
                      animationDuration: `${0.8 + (idx % 4) * 0.25}s`
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Player controls */}
          <div className="space-y-3.5 pt-4 border-t border-white/10">
            {/* Timeline slider */}
            <div className="space-y-1">
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleTimelineChange}
                className="w-full h-1 bg-zinc-800 accent-amber-500 rounded-none appearance-none cursor-pointer"
                id="timeline-input-slider"
              />
              <div className="flex justify-between text-3xs font-mono text-zinc-400">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Play/Pause control suite */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={handlePrev}
                  className="p-1.5 rounded-none text-zinc-400 hover:bg-zinc-900 hover:text-white transition active:scale-95 cursor-pointer border border-white/5"
                  id="prev-audio-track"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  onClick={handlePlayPause}
                  className="rounded-none bg-white text-black p-3 hover:bg-amber-500 hover:text-black transition active:scale-95 cursor-pointer border-2 border-white"
                  id="play-pause-btn"
                >
                  {isPlaying ? <Pause className="h-5 w-5 fill-black" /> : <Play className="h-5 w-5 fill-black ml-0.5" />}
                </button>
                <button
                  onClick={handleNext}
                  className="p-1.5 rounded-none text-zinc-400 hover:bg-zinc-900 hover:text-white transition active:scale-95 cursor-pointer border border-white/5"
                  id="next-audio-track"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>

              {/* Quick playlist */}
              <div className="flex gap-2.5 max-w-full overflow-x-auto py-1">
                {LOCKED_TRACKS.map((track, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setCurrentTrackIndex(idx);
                      setIsPlaying(true);
                      setCurrentTime(0);
                    }}
                    className={`px-3 py-1.5 text-4xs font-mono uppercase tracking-wider rounded-none border cursor-pointer transition ${idx === currentTrackIndex ? 'bg-amber-500 text-black border-amber-500 font-bold' : 'bg-black text-zinc-400 border-white/10 hover:text-white hover:border-white/30'}`}
                    id={`track-select-${idx}`}
                  >
                    Track {idx + 1}
                  </button>
                ))}
              </div>

              {/* Volume */}
              <div className="flex items-center gap-2">
                <Volume2 className="h-3.5 w-3.5 text-zinc-400" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={e => setVolume(parseFloat(e.target.value))}
                  className="w-16 sm:w-20 h-1 bg-zinc-800 accent-amber-500 rounded-none appearance-none cursor-pointer"
                  id="volume-slider"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

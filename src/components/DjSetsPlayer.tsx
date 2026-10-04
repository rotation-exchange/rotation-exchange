import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Play, SkipBack, SkipForward, Square } from "lucide-react";
import { profilesQueryOptions } from "@/lib/profiles";

type Track = { name: string; slug: string; url: string };

// Mobile browsers only allow sound from an embed after a tap inside it, so the
// full (non-mini) widget stays visible and mounted while a track is selected.
function embedUrl(url: string): string | null {
  if (/mixcloud\.com/.test(url)) {
    const feed = url.replace(/^https?:\/\/(www\.|m\.)?mixcloud\.com/, "");
    return `https://player-widget.mixcloud.com/widget/iframe/?feed=${encodeURIComponent(feed)}&autoplay=1&hide_cover=1&hide_artwork=1`;
  }
  if (/soundcloud\.com/.test(url))
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&visual=false`;
  if (/youtube\.com|youtu\.be/.test(url)) {
    const id = url.match(/(?:v=|youtu\.be\/)([\w-]{6,})/)?.[1];
    if (id) return `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1`;
  }
  return null;
}

const isAudioFile = (url: string) => /\.(mp3|m4a|ogg|wav|aac)(\?|$)/i.test(url);
const isSoundCloud = (url: string) => /soundcloud\.com/.test(url);
const isPlayable = (url: string) => /^https?:\/\//.test(url) && (isAudioFile(url) || !!embedUrl(url));
const mobilePlaybackHint = 'No sound on phone? Tap "Listen in browser".';

// SoundCloud Widget API lets us call play() from our own button's tap handler,
// which counts as a user gesture and skips the mobile "Listen in browser" screen.
declare global {
  interface Window {
    SC?: {
      Widget: (el: HTMLIFrameElement) => {
        play: () => void;
        pause: () => void;
        bind: (event: string, cb: () => void) => void;
      };
    };
  }
}

let scApiPromise: Promise<void> | null = null;
function loadScApi(): Promise<void> {
  if (window.SC) return Promise.resolve();
  if (!scApiPromise) {
    scApiPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://w.soundcloud.com/player/api.js";
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("SoundCloud API failed to load"));
      document.head.appendChild(s);
    });
  }
  return scApiPromise;
}

export const frameClass =
  "rounded-full border border-border/70 bg-background/75 shadow-lg backdrop-blur-md";

export function DjSetsPlayer() {
  const { data: profiles = [] } = useQuery(profilesQueryOptions());
  const tracks = useMemo<Track[]>(() => {
    const out: Track[] = [];
    for (const p of profiles) {
      const mix = p.mixes.find((m) => m?.url && isPlayable(m.url.trim()));
      if (mix) out.push({ name: p.name, slug: p.slug, url: mix.url.trim() });
    }
    return out;
  }, [profiles]);

  const [index, setIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scIframeRef = useRef<HTMLIFrameElement | null>(null);
  const scWidgetRef = useRef<ReturnType<NonNullable<typeof window.SC>["Widget"]> | null>(null);
  const scPlaybackAttemptRef = useRef(0);
  const track = index !== null ? tracks[index] : undefined;

  useEffect(() => () => audioRef.current?.pause(), []);

  // Called synchronously inside the tap handler so mobile browsers allow sound.
  const playDirect = (url: string) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = false;
    audio.volume = 1;
    if (audio.src !== url) audio.src = url;
    audio
      .play()
      .then(() => setPlaying(true))
      .catch((err) => {
        console.error("Audio play blocked on mobile:", err);
        setPlaying(false);
      });
  };

  // Must be called synchronously inside the tap handler: the user gesture is
  // what lets SoundCloud start playing in the browser instead of showing the
  // "Play on SoundCloud / Listen in browser" interstitial.
  const playSoundCloud = () => {
    const playbackAttempt = ++scPlaybackAttemptRef.current;
    const widget = scWidgetRef.current;
    if (widget) {
      widget.play();
      return;
    }
    loadScApi()
      .then(() => {
        // The iframe mounts right after this tap handler sets state, so retry briefly.
        const tryInit = (attempts: number) => {
          if (playbackAttempt !== scPlaybackAttemptRef.current) return;
          const iframe = scIframeRef.current;
          if (iframe && window.SC) {
            scWidgetRef.current = window.SC.Widget(iframe);
            scWidgetRef.current.play();
          } else if (attempts > 0) {
            setTimeout(() => tryInit(attempts - 1), 150);
          }
        };
        tryInit(10);
      })
      .catch((err) => console.error("SoundCloud widget init failed:", err));
  };

  const stop = () => {
    scPlaybackAttemptRef.current += 1;
    audioRef.current?.pause();
    scWidgetRef.current?.pause();
    scWidgetRef.current = null;
    setPlaying(false);
    setMenuOpen(false);
  };

  const random = (exclude?: number | null) => {
    if (tracks.length <= 1) return 0;
    let i = Math.floor(Math.random() * tracks.length);
    while (i === exclude) i = Math.floor(Math.random() * tracks.length);
    return i;
  };

  const start = (i: number) => {
    const t = tracks[i];
    if (!t) return;
    scPlaybackAttemptRef.current += 1;
    scWidgetRef.current?.pause();
    scWidgetRef.current = null;
    if (isAudioFile(t.url)) playDirect(t.url);
    else audioRef.current?.pause();
    setIndex(i);
    setPlaying(true);
    setMenuOpen(false);
    if (isSoundCloud(t.url)) playSoundCloud();
  };

  const toggle = () => {
    if (!track) return;
    if (playing) {
      stop();
      return;
    }
    if (isAudioFile(track.url)) {
      playDirect(track.url);
    } else if (isSoundCloud(track.url)) {
      playSoundCloud();
      setPlaying(true);
    } else setPlaying(true);
  };

  if (!tracks.length) return null;

  const btn =
    "flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted hover:text-primary";
  const embed = track && !isAudioFile(track.url) ? embedUrl(track.url) : null;

  return (
    <div className="relative flex flex-col items-end gap-2">
      <audio ref={audioRef} playsInline preload="auto" {...{ "webkit-playsinline": "true" }} className="hidden" />
      {!track ? (
        <button
          type="button"
          onClick={() => start(random(null))}
          className={`${frameClass} flex h-11 items-center gap-2 px-4 text-sm font-medium transition-all hover:-translate-y-0.5 hover:bg-background/90`}
        >
          <Play className="h-4 w-4" /> Play DJ sets
        </button>
      ) : (
        <div className="relative">
          <div className={`${frameClass} flex h-11 items-center gap-0.5 px-1.5`}>
            <button type="button" aria-label="Previous mix" className={btn}
              onClick={() => start(tracks.length > 1 ? ((index ?? 0) - 1 + tracks.length) % tracks.length : 0)}>
              <SkipBack className="h-4 w-4" />
            </button>
            <button type="button" aria-label={playing ? "Stop" : "Play"} className={btn} onClick={toggle}>
              {playing ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4" />}
            </button>
            <button type="button" aria-label="Next mix" className={btn}
              onClick={() => start(((index ?? 0) + 1) % tracks.length)}>
              <SkipForward className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Choose profile" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}
              className="flex h-10 max-w-[12rem] items-center gap-2 truncate rounded-full py-1 pl-3 pr-2 text-sm font-medium hover:bg-muted">
              <span className="truncate">{track.name}</span>
              <ChevronDown aria-hidden className={`h-6 w-6 shrink-0 stroke-[2.5] transition-transform ${menuOpen ? "rotate-180" : ""}`} />
            </button>
          </div>
          {menuOpen && (
            <ul className="absolute bottom-full right-0 z-10 mb-2 max-h-72 w-56 overflow-auto rounded-lg border border-border/70 bg-background/90 p-1 shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
              {tracks.map((t, i) => (
                <li key={t.slug}>
                  <button type="button" onClick={() => start(i)}
                    className={`w-full truncate rounded-md px-3 py-2 text-left text-sm hover:bg-muted ${i === index ? "font-bold text-primary" : ""}`}>
                    {t.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {embed && track && playing && (
        <div className={`w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-border/70 bg-background/90 shadow-lg backdrop-blur-md`}>
          <p className="px-3 pt-2 text-xs text-muted-foreground">
            {mobilePlaybackHint}
          </p>
          <iframe
            key={track.url}
            ref={isSoundCloud(track.url) ? scIframeRef : undefined}
            title={`Mix by ${track.name}`}
            src={embed}
            allow="autoplay; encrypted-media; fullscreen"
            className={`block w-full ${/youtube|youtu\.be/.test(track.url) ? "h-40" : "h-[120px]"}`}
          />
        </div>
      )}
    </div>
  );
}

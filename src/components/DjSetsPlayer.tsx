import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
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
const isPlayable = (url: string) => /^https?:\/\//.test(url) && (isAudioFile(url) || !!embedUrl(url));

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

  const random = (exclude?: number | null) => {
    if (tracks.length <= 1) return 0;
    let i = Math.floor(Math.random() * tracks.length);
    while (i === exclude) i = Math.floor(Math.random() * tracks.length);
    return i;
  };

  const start = (i: number) => {
    const t = tracks[i];
    if (!t) return;
    if (isAudioFile(t.url)) playDirect(t.url);
    else audioRef.current?.pause();
    setIndex(i);
    setPlaying(true);
    setMenuOpen(false);
  };

  const toggle = () => {
    if (!track) return;
    if (isAudioFile(track.url)) {
      if (playing) {
        audioRef.current?.pause();
        setPlaying(false);
      } else playDirect(track.url);
    } else setPlaying((p) => !p);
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
              onClick={() => start(tracks.length > 1 ? (index! - 1 + tracks.length) % tracks.length : 0)}>
              <SkipBack className="h-4 w-4" />
            </button>
            <button type="button" aria-label={playing ? "Pause" : "Play"} className={btn} onClick={toggle}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button type="button" aria-label="Next mix" className={btn}
              onClick={() => start((index! + 1) % tracks.length)}>
              <SkipForward className="h-4 w-4" />
            </button>
            <button type="button" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}
              className="flex h-9 max-w-[10rem] items-center gap-1 truncate rounded-full px-3 text-sm font-medium hover:bg-muted">
              <span className="truncate">{track.name}</span><span aria-hidden>▾</span>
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
      {embed && track && (
        <div className={`w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-border/70 bg-background/90 shadow-lg backdrop-blur-md ${playing ? "" : "hidden"}`}>
          <p className="px-3 pt-2 text-xs text-muted-foreground">
            No sound on phone? Tap ▶ in this player.
          </p>
          <iframe key={track.url} title={`Mix by ${track.name}`} src={embed}
            allow="autoplay; encrypted-media; fullscreen"
            className={`block w-full ${/youtube|youtu\.be/.test(track.url) ? "h-40" : "h-[120px]"}`} />
        </div>
      )}
    </div>
  );
}

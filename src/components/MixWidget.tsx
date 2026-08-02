import { useState } from "react";

function embedUrl(url: string): string | null {
  if (/mixcloud\.com/.test(url)) {
    return `https://player-widget.mixcloud.com/widget/iframe/?feed=${encodeURIComponent(url)}&autoplay=1&mini=1&hide_cover=1`;
  }
  if (/soundcloud\.com/.test(url)) {
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&visual=false`;
  }
  if (/youtube\.com|youtu\.be/.test(url)) {
    const id = url.match(/(?:v=|youtu\.be\/)([\w-]{6,})/)?.[1];
    if (id) return `https://www.youtube.com/embed/${id}?autoplay=1`;
  }
  return null;
}

function shortLabel(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function MixWidget({ url }: { url: string }) {
  const [playing, setPlaying] = useState(false);
  const embed = embedUrl(url);

  return (
    <div className="relative flex h-[42px] items-stretch border border-border">
      <button
        type="button"
        disabled={!embed}
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? "Pause mix" : "Play mix"}
        className="label-mono flex w-14 shrink-0 items-center justify-center border-r border-border text-muted-foreground transition-colors hover:text-primary disabled:opacity-40"
      >
        {playing ? "❚❚" : "▶"}
      </button>
      <span className="label-mono flex min-w-0 flex-1 items-center truncate px-3 text-muted-foreground">
        {shortLabel(url)}
      </span>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="label-mono flex shrink-0 items-center gap-1 border-l border-border px-3 text-muted-foreground transition-colors hover:text-primary"
      >
        open ↗
      </a>
      {playing && embed && (
        <iframe
          title={`Mix player ${shortLabel(url)}`}
          src={embed}
          allow="autoplay"
          className="pointer-events-none absolute h-px w-px opacity-0"
          aria-hidden
        />
      )}
    </div>
  );
}

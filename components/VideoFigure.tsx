"use client";

import { useRef, useState } from "react";

interface VideoFigureProps {
  readonly src: string;
  readonly poster: string;
  readonly width: number;
  readonly height: number;
  /** Accessible name of the play overlay ("Lire la vidéo" / "Play the video"). */
  readonly label: string;
}

/**
 * The #danse video island (#9's client inventory, built in #20): the
 * byte-identical MP4 with its poster and native controls, plus the accent
 * play overlay. The overlay shows while the video is stopped — initial,
 * paused, ended — and hides during playback, the prototype's
 * play/pause/ended wiring; native controls can pause too, so the state
 * follows the video's own events, not just the overlay's clicks.
 *
 * Keyboard: the overlay is a real button, and when it unmounts on play,
 * focus moves to the video's native controls instead of dropping to
 * <body> — a deliberate deviation from the prototype, flagged in #20's
 * resolution. Reduced motion: the global rule in globals.css kills the
 * overlay's hover transition, and nothing autoplays.
 */
export function VideoFigure({
  src,
  poster,
  width,
  height,
  label,
}: VideoFigureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [overlayVisible, setOverlayVisible] = useState(true);

  const handlePlay = () => {
    // The overlay unmounts on play; keep keyboard focus inside the island
    // by moving it to the video's controls before the button disappears.
    if (buttonRef.current && document.activeElement === buttonRef.current) {
      videoRef.current?.focus();
    }
    setOverlayVisible(false);
  };

  return (
    <>
      <video
        ref={videoRef}
        className="aspect-[9/16] w-full rounded-card bg-black object-cover shadow-card"
        src={src}
        poster={poster}
        width={width}
        height={height}
        preload="none"
        playsInline
        controls
        onPlay={handlePlay}
        onPause={() => setOverlayVisible(true)}
        onEnded={() => setOverlayVisible(true)}
      />
      {overlayVisible && (
        <button
          ref={buttonRef}
          type="button"
          aria-label={label}
          onClick={() => {
            const video = videoRef.current;
            if (!video) return;
            // A rejected play() (codec, policy) leaves the overlay up so the
            // visitor can retry — the prototype's silent catch.
            video.play().catch(() => {});
          }}
          className="absolute inset-0 m-auto flex h-[64px] w-[64px] items-center justify-center rounded-full border-0 bg-accent text-navy shadow-[0_12px_26px_-10px_oklch(0_0_0_/_0.55)] transition-transform duration-150 hover:scale-[1.06]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="ml-[3px] h-[26px] w-[26px]"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import { RotateCcw, PlayCircle } from "lucide-react";
import { formatSeconds } from "../../lib/libraryStore";

interface YTPlayerInstance {
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      width?: string;
      height?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window not available"));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      } else {
        reject(new Error("YouTube IFrame API failed to initialize."));
      }
    };

    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error("Failed to load YouTube IFrame API script."));
      };
      document.head.appendChild(script);
    }

    // Timeout fallback in case an extension blocks the script silently
    window.setTimeout(() => {
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      } else {
        ytApiPromise = null;
        reject(new Error("YouTube IFrame API timed out."));
      }
    }, 8000);
  });

  return ytApiPromise;
}

interface YouTubeResumePlayerProps {
  videoId: string;
  title: string;
  initialStartSec: number;
  onSaveProgress: (payload: {
    currentTimeSec: number;
    durationSec: number;
    completed?: boolean;
    keepalive?: boolean;
  }) => void;
}

export function YouTubeResumePlayer({
  videoId,
  title,
  initialStartSec,
  onSaveProgress,
}: YouTubeResumePlayerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const saveRef = useRef(onSaveProgress);
  saveRef.current = onSaveProgress;

  // Capture initial resume timestamp once per videoId mount so live saves don't restart playback
  const startSecRef = useRef(Math.max(0, Math.floor(initialStartSec)));
  const [fallbackMode, setFallbackMode] = useState(false);
  const [showResumeBanner, setShowResumeBanner] = useState(
    startSecRef.current >= 5
  );
  const [resumedFromSec, setResumedFromSec] = useState(startSecRef.current);

  useEffect(() => {
    let cancelled = false;
    let pollTimer: number | null = null;
    const startAt = startSecRef.current;

    const flushProgress = (opts?: { completed?: boolean; keepalive?: boolean }) => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const current = Math.floor(player.getCurrentTime() || 0);
        const duration = Math.floor(player.getDuration() || 0);
        if (current > 0 || opts?.completed) {
          saveRef.current({
            currentTimeSec: opts?.completed && duration > 0 ? duration : current,
            durationSec: duration,
            completed: opts?.completed,
            keepalive: opts?.keepalive,
          });
        }
      } catch {
        // Ignore transient YT player disposal errors
      }
    };

    const stopPolling = () => {
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const startPolling = () => {
      if (pollTimer !== null) return;
      pollTimer = window.setInterval(() => flushProgress(), 5000);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushProgress({ keepalive: true });
      }
    };

    const handleBeforeUnload = () => {
      flushProgress({ keepalive: true });
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;

        // Create a fresh mount node inside hostRef so YT can safely replace it with an iframe
        const mountNode = document.createElement("div");
        hostRef.current.innerHTML = "";
        hostRef.current.appendChild(mountNode);

        const player = new YT.Player(mountNode, {
          videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
            ...(startAt >= 5 ? { start: startAt } : {}),
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              const duration = Math.floor(event.target.getDuration() || 0);
              // Keep duration synced even before the first pause
              if (duration > 0 && startAt >= 5 && startAt < duration - 5) {
                setResumedFromSec(startAt);
                setShowResumeBanner(true);
              }
            },
            onStateChange: (event) => {
              if (event.data === YT.PlayerState.PLAYING) {
                startPolling();
              } else if (event.data === YT.PlayerState.PAUSED) {
                stopPolling();
                flushProgress();
              } else if (event.data === YT.PlayerState.ENDED) {
                stopPolling();
                flushProgress({ completed: true });
              } else {
                stopPolling();
              }
            },
          },
        });

        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) setFallbackMode(true);
      });

    return () => {
      cancelled = true;
      stopPolling();
      flushProgress({ keepalive: true });
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore destroy errors
        }
        playerRef.current = null;
      }
    };
  }, [videoId]);

  const handleRestart = () => {
    const player = playerRef.current;
    if (player) {
      try {
        player.seekTo(0, true);
      } catch {
        // Fallback below
      }
    }
    const duration = (() => {
      try {
        return Math.floor(playerRef.current?.getDuration() || 0);
      } catch {
        return 0;
      }
    })();
    saveRef.current({ currentTimeSec: 0, durationSec: duration, completed: false });
    setShowResumeBanner(false);
    setResumedFromSec(0);
    if (fallbackMode) {
      startSecRef.current = 0;
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-hidden rounded-3xl border border-border bg-ink shadow-card">
        <div className="relative aspect-[16/9] w-full">
          {fallbackMode ? (
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?rel=0&enablejsapi=1${
                resumedFromSec >= 5 ? `&start=${resumedFromSec}` : ""
              }`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <div
              ref={hostRef}
              className="h-full w-full [&_iframe]:h-full [&_iframe]:w-full [&_iframe]:border-0"
            />
          )}
        </div>
      </div>

      {showResumeBanner && resumedFromSec >= 5 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/30 bg-lavender px-4 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <PlayCircle className="h-3.5 w-3.5 text-sky-deep" />
            Resumed from{" "}
            <span className="font-mono font-semibold text-sky-deep">
              {formatSeconds(resumedFromSec)}
            </span>
          </span>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="h-3 w-3" />
            Restart from 0:00
          </button>
        </div>
      )}
    </div>
  );
}

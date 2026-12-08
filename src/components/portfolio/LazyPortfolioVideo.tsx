import "./LazyPortfolioVideo.css";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribeToIntersectionObserver() {
  return () => {};
}

function getIntersectionObserverSupport() {
  return typeof window !== "undefined" && "IntersectionObserver" in window;
}

function getServerIntersectionObserverSupport() {
  return false;
}

type LazyPortfolioVideoProps = {
  src: string;
  accessibleLabel: string;
  width?: number;
  height?: number;
  isVisible: boolean;
  userPlaying: boolean;
  isTouchInput: boolean;
};

export function LazyPortfolioVideo({
  src,
  accessibleLabel,
  width,
  height,
  isVisible,
  userPlaying,
  isTouchInput,
}: LazyPortfolioVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const supportsIntersectionObserver = useSyncExternalStore(
    subscribeToIntersectionObserver,
    getIntersectionObserverSupport,
    getServerIntersectionObserverSupport,
  );
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const shouldLoad = isVisible && (
    hasEnteredViewport || !supportsIntersectionObserver
  );

  useEffect(() => {
    if (!isVisible || !supportsIntersectionObserver) return;
    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEnteredViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [isVisible, supportsIntersectionObserver]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isVisible && userPlaying) void video.play().catch(() => {});
    else {
      video.pause();
      video.currentTime = 0;
    }
  }, [isVisible, userPlaying]);

  return (
    <div
      ref={containerRef}
      className={`portfolio-video-container ${
        loaded ? "is-loaded" : ""
      }`}
      style={width && height ? { aspectRatio: `${width} / ${height}` } : undefined}
    >
      {shouldLoad && !loaded && !error && (
        <div className="portfolio-image-loader">
          <span className="portfolio-spinner" />
        </div>
      )}

      {shouldLoad && !error && (
        <video
          ref={videoRef}
          src={src}
          width={width}
          height={height}
          muted
          playsInline
          loop
          preload={userPlaying || isTouchInput ? "auto" : "metadata"}
          aria-label={`Video: ${accessibleLabel}`}
          onLoadedData={() => setLoaded(true)}
          onError={() => setError(true)}
        />
      )}

      {shouldLoad && error && (
        <div className="portfolio-image-error">
          Videon kunde inte laddas
        </div>
      )}
    </div>
  );
}
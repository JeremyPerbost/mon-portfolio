import Decode from "./Decode";
import { useEffect, useState } from "react";
import "./SpotifyWidget.css";

const DEFAULT_ENDPOINT = "https://jeremy-spotify-now-playing.jeremy1perbost.workers.dev/now-playing";

export default function SpotifyWidget({ endpoint = process.env.REACT_APP_SPOTIFY_ENDPOINT || DEFAULT_ENDPOINT }) {
  const [track, setTrack] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!endpoint) return undefined;
    let disposed = false;
    let timer;
    let controller;
    const update = async () => {
      let nextDelay = 15000;
      clearTimeout(timer);
      controller?.abort();
      if (document.hidden) return;
      controller = new AbortController();
      const activeController = controller;
      const timeout = setTimeout(() => activeController.abort(), 10000);
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) throw new Error("Spotify unavailable");
        const data = await response.json();
        nextDelay = data.isPlaying ? 15000 : 10000;
        if (!disposed && controller === activeController) {
          const current = data.isPlaying && data.title && /^https:\/\/open\.spotify\.com\//.test(data.url) ? data : null;
          setTrack(current);
          setStatus(current ? "playing" : "idle");
        }
      } catch {
        if (!disposed && controller === activeController) { setTrack(null); setStatus("unavailable"); }
      } finally {
        clearTimeout(timeout);
        if (!disposed && controller === activeController && !document.hidden) timer = setTimeout(update, nextDelay);
      }
    };
    const visibility = () => {
      clearTimeout(timer);
      if (document.hidden) controller?.abort();
      else update();
    };
    update();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("focus", update);
    return () => {
      disposed = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("focus", update);
    };
  }, [endpoint]);

  if (!endpoint) return null;
  const content = (
    <>
      {track?.cover ? <img src={track.cover} alt="" /> : <span className="activity-icon" aria-hidden="true">♫</span>}
      <span className="spotify-widget__text">
        <span className="spotify-widget__label"><Decode>{"SPOTIFY / " + (status === "playing" ? "EN DIRECT" : "ACTIVITÉ")}</Decode></span>
        <strong><Decode>{track?.title || (status === "idle" ? "En pause" : status === "loading" ? "Chargement…" : "Indisponible")}</Decode></strong>
        {track && <span className="spotify-widget__artist"><Decode>{track.artist}</Decode></span>}
      </span>
      {track && <span className="spotify-widget__bars" aria-hidden="true"><i /><i /><i /></span>}
    </>
  );
  return track ? <a className="spotify-widget" href={track.url} target="_blank" rel="noopener noreferrer" aria-label={`J’écoute ${track.title}, ${track.artist}, sur Spotify (nouvel onglet)`}>{content}</a> : <div className="spotify-widget" role="status">{content}</div>;
}

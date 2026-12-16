import Decode from "./Decode";
import { useEffect, useState } from "react";
import "./SteamWidget.css";

const DEFAULT_ENDPOINT = "https://jeremy-spotify-now-playing.jeremy1perbost.workers.dev/steam";

export default function SteamWidget({ endpoint = process.env.REACT_APP_STEAM_ENDPOINT || DEFAULT_ENDPOINT }) {
  const [game, setGame] = useState(null);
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
        const response = await fetch(endpoint, { signal: activeController.signal });
        if (!response.ok) throw new Error("Steam unavailable");
        const data = await response.json();
        nextDelay = data.isPlaying ? 15000 : 10000;
        const validUrl = /^https:\/\/store\.steampowered\.com\/app\//.test(data.url || "");
        if (!disposed && controller === activeController) {
          const current = data.isPlaying && data.title && validUrl ? data : null;
          setGame(current);
          setStatus(current ? "playing" : "idle");
        }
      } catch {
        if (!disposed && controller === activeController) { setGame(null); setStatus("unavailable"); }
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
      {game?.cover ? <img src={game.cover} alt="" /> : <span className="activity-icon" aria-hidden="true">◈</span>}
      <span className="steam-widget__text">
        <span className="steam-widget__label"><Decode>{"STEAM / " + (status === "playing" ? "EN DIRECT" : "ACTIVITÉ")}</Decode></span>
        <strong><Decode>{game?.title || (status === "idle" ? "Pas de jeu en cours" : status === "loading" ? "Chargement…" : "Indisponible")}</Decode></strong>
      </span>
      {game && <span className="steam-widget__status" aria-hidden="true" />}
    </>
  );
  return game ? <a className="steam-widget" href={game.url} target="_blank" rel="noopener noreferrer" aria-label={`Je joue à ${game.title} sur Steam (nouvel onglet)`}>{content}</a> : <div className="steam-widget" role="status">{content}</div>;
}

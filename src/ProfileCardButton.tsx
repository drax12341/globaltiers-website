import { useEffect, useRef, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import type { Player } from "./model";

export function ProfileCardButton({ player }: { player: Player }) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const active = useRef(true),
    operation = useRef(false),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      clearTimeout(timer.current);
    };
  }, []);
  const download = async () => {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);
    setMessage("");
    try {
      const { renderProfileCard } = await import("./profileCard");
      const blob = await renderProfileCard(player);
      if (!active.current) return;
      const url = URL.createObjectURL(blob),
        link = document.createElement("a");
      link.href = url;
      link.download = `globaltiers-${player.name}.png`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("Profile card saved with current published tiers.");
    } catch {
      if (active.current)
        setMessage(
          "Card export is unavailable. You can still copy the profile link.",
        );
    } finally {
      operation.current = false;
      if (active.current) {
        setBusy(false);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setMessage(""), 5000);
      }
    }
  };
  return (
    <div className="profile-card-export">
      <button
        className="icon-button"
        onClick={() => void download()}
        disabled={busy}
        aria-label="Download player profile card"
        data-help="Save a PNG card with this player's current public tiers and profile link."
      >
        {busy ? <LoaderCircle size={18} /> : <Download size={18} />}
      </button>
      {message && (
        <span className="profile-card-feedback" role="status">
          {message}
        </span>
      )}
    </div>
  );
}

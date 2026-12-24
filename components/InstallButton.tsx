"use client";

import { useEffect, useState } from "react";
import { MonitorSmartphone } from "lucide-react";

type Prompt = Event & { prompt: () => Promise<void> };

/**
 * "Add to home screen": the browser's install prompt where it offers one (Chrome, Edge,
 * Samsung Internet); otherwise a one-line how-to (iPhone Safari: Share → Add to Home Screen).
 * For people who won't install an app file.
 */
export default function InstallButton({ t }: { t: { button: string; ios: string; other: string } }) {
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [help, setHelp] = useState<string | null>(null);
  useEffect(() => {
    const keep = (e: Event) => {
      e.preventDefault();
      setPrompt(e as Prompt);
    };
    window.addEventListener("beforeinstallprompt", keep);
    return () => window.removeEventListener("beforeinstallprompt", keep);
  }, []);
  const click = async () => {
    if (prompt) {
      await prompt.prompt();
      setPrompt(null);
      return;
    }
    setHelp(/iphone|ipad|ipod/i.test(navigator.userAgent) ? t.ios : t.other);
  };
  return (
    <div className="flex flex-col items-start gap-1.5 lg:items-end">
      <button type="button" onClick={click} className="btn btn-ghost-dark">
        <MonitorSmartphone className="h-4 w-4" aria-hidden="true" /> {t.button}
      </button>
      {help ? (
        <p role="status" className="max-w-xs text-xs text-white/75 lg:text-right">
          {help}
        </p>
      ) : null}
    </div>
  );
}

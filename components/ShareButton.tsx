"use client";

import { useState } from "react";

export default function ShareButton({
  title,
  url,
}: {
  title: string;
  url: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const shareUrl =
      typeof window !== "undefined" ? `${window.location.origin}${url}` : url;
    const nav = typeof navigator !== "undefined" ? navigator : null;

    if (nav?.share) {
      try {
        await nav.share({ title, url: shareUrl });
        return;
      } catch {
        // user cancelled — fall through to clipboard copy
      }
    }
    try {
      await nav?.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked; no-op
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      title={copied ? "Link copied!" : "Share with a buddy"}
      aria-label={copied ? "Link copied!" : "Share with a buddy"}
      className="w-12 h-12 rounded-full flex items-center justify-center bg-transparent hover:bg-white/10 transition border border-white/40 backdrop-blur-sm text-white relative flex-shrink-0"
    >
      {copied ? (
        <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
          />
        </svg>
      )}
    </button>
  );
}

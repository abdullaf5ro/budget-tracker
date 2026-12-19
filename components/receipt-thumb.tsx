"use client";

import { useState } from "react";

// Small receipt picture that opens the full photo. Shows nothing if there is no
// receipt, or if the picture can't load, so a row never looks broken.
export function ReceiptThumb({ url, title }: { url: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  if (!url || failed) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block size-10 shrink-0 overflow-hidden rounded-md border bg-muted transition-opacity hover:opacity-80"
      title="Open receipt"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- small thumbnail from Supabase Storage */}
      <img
        src={url}
        alt={`Receipt for ${title}`}
        loading="lazy"
        className="size-full object-cover"
        onError={() => setFailed(true)}
      />
    </a>
  );
}

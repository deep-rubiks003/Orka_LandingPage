"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  const handleBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (window.history.length > 2) {
      router.back();
    } else {
      router.push("/#races-section");
    }
  };

  return (
    <Link
      href="/#races-section"
      onClick={handleBack}
      className="text-white/70 hover:text-white text-sm font-medium inline-flex items-center gap-1 cursor-pointer"
    >
      ← All races
    </Link>
  );
}

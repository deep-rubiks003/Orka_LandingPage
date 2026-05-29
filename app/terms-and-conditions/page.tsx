import type { Metadata } from "next";
import Link from "next/link";
import fs from "node:fs";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Terms & Conditions | Orka Run",
  description: "Terms and conditions of use for BeBetter Research Inc. and Orka Run services.",
};

export default function TermsAndConditionsPage() {
  const filePath = path.join(process.cwd(), "content", "terms-and-conditions.md");
  const content = fs.readFileSync(filePath, "utf8");

  return (
    <>
      <Header />
      <main className="min-h-screen w-full flex flex-col pt-20 lg:pt-28 px-6 lg:px-12 pb-6 text-white box-border">
        <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col bg-brand-bg/20 backdrop-blur-xl border border-white/15 rounded-3xl shadow-2xl p-6 sm:p-10 mb-6">
          <div className="flex-shrink-0 mb-6">
            <Link
              href="/"
              className="text-white/70 hover:text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              â† Back to Home
            </Link>
          </div>

          <article className="prose prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-p:text-white/80 prose-p:leading-relaxed text-sm sm:text-base prose-a:text-[#a5f3fc] prose-a:underline hover:prose-a:text-[#a5f3fc]/80 prose-strong:text-white">
            <ReactMarkdown>{content}</ReactMarkdown>
          </article>
        </div>

        {/* Premium footer */}
        <footer className="w-full max-w-4xl mx-auto flex-shrink-0 flex justify-end items-center text-[10px] text-white/40 px-4 py-2 mt-auto">
          <div className="flex gap-3">
            <Link href="/privacy-policy" className="hover:text-white/80 transition-colors">
              Privacy Policy
            </Link>
            <span className="text-white/15">|</span>
            <Link href="/terms-and-conditions" className="text-white hover:text-white transition-colors font-semibold">
              Terms &amp; Conditions
            </Link>
          </div>
        </footer>
      </main>
    </>
  );
}

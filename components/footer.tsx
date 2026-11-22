import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon, DiscordIcon } from "@/components/icons";
import { SITE_CONFIG } from "@/data/site-data";

export function Footer() {
  return (
    <footer className="relative border-t border-[#262626] bg-[#080808]">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="text-xl font-black tracking-[0.18em] text-[#fafafa]">
              R<span className="text-[#ff6b00]">O</span>ST
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-[#a3a3a3]">
              The official student robotics platform of the Faculty of Technology,
              Rajarata University of Sri Lanka.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <p className="footer-heading">Explore</p>
            <div className="mt-4 grid gap-3 text-sm">
              <Link href="/about">About ROST</Link>
              <Link href="/events">Events</Link>
              <Link href="/projects">Projects</Link>
              <Link href="/gallery">Gallery</Link>
            </div>
          </nav>

          <div>
            <p className="footer-heading">Connect</p>
            <div className="mt-4 flex gap-2">
              <a href={SITE_CONFIG.socials.github} target="_blank" rel="noopener noreferrer" aria-label="ROST on GitHub" className="footer-social"><GithubIcon className="h-4 w-4" /></a>
              <a href={SITE_CONFIG.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="ROST on LinkedIn" className="footer-social"><LinkedinIcon className="h-4 w-4" /></a>
              <a href={SITE_CONFIG.socials.discord} target="_blank" rel="noopener noreferrer" aria-label="ROST on Discord" className="footer-social"><DiscordIcon className="h-4 w-4" /></a>
            </div>
            <Link href="/contact" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#ff7a1a]">
              Contact ROST <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-9 flex flex-col gap-2 border-t border-[#222222] pt-5 text-xs text-[#737373] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {SITE_CONFIG.fullName}. All rights reserved.</p>
          <p>Faculty of Technology · Rajarata University of Sri Lanka</p>
        </div>
      </div>
    </footer>
  );
}

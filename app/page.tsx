"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Cpu,
  ExternalLink,
  MapPin,
  MessageSquare,
  Send,
  Target,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { GithubIcon } from "@/components/icons";
import { SITE_CONFIG } from "@/data/site-data";
import { BOT_FLEET, Bot } from "@/data/bot-data";
import { ARENA_EVENTS, ArenaEvent } from "@/data/events-data";
import { ROST_ALBUMS, RostAlbum } from "@/data/gallery-data";
import { TEAM_MEMBERS } from "@/data/team-data";
import { CONSTITUTION_DATA } from "@/data/constitution-data";
import { ScrollReveal } from "@/components/scroll-reveal";

const BotDetailModal = dynamic(
  () => import("@/components/bot-detail-modal").then((mod) => mod.BotDetailModal),
  { ssr: false }
);
const EventDetailModal = dynamic(
  () => import("@/components/event-detail-modal").then((mod) => mod.EventDetailModal),
  { ssr: false }
);
const AlbumDetailModal = dynamic(
  () => import("@/components/album-detail-modal").then((mod) => mod.AlbumDetailModal),
  { ssr: false }
);

export default function HomePage() {
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<ArenaEvent | null>(null);
  const [selectedAlbum, setSelectedAlbum] = useState<RostAlbum | null>(null);
  const [showAllBoard, setShowAllBoard] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactCategory, setContactCategory] = useState("Recruitment");
  const [contactMessage, setContactMessage] = useState("");
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  const previewEvents = ARENA_EVENTS.slice(0, 4);
  const previewAlbums = ROST_ALBUMS.slice(0, 4);
  const displayedBoard = showAllBoard ? TEAM_MEMBERS : TEAM_MEMBERS.slice(0, 4);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    element.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `/#${id}`);
  };

  const handleContactSubmitOriginal = (event: React.FormEvent) => {
    event.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) {
      toast.error("TELEMETRY_INCOMPLETE: Please fill in all required fields.");
      return;
    }

    setIsSubmittingContact(true);
    window.setTimeout(() => {
      setIsSubmittingContact(false);
      setContactSent(true);
      toast.success("Message transmitted successfully.", {
        description: `Confirmation telemetry sent to ${contactEmail}`,
      });
      setContactName("");
      setContactEmail("");
      setContactMessage("");
    }, 600);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-transparent">
      <section
        id="home"
        className="relative flex min-h-[92dvh] w-full items-center overflow-hidden px-5 pb-12 pt-28 sm:px-8 sm:pb-16 lg:px-16"
      >
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Image
            src="/assets/rost-hero.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-background-image object-cover"
          />
          <div className="hero-dark-overlay absolute inset-0" />
          <div className="hero-soft-light absolute inset-0" />
          <div className="hero-particles absolute inset-0" />
          <div className="hero-light-sweep absolute inset-0" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <ScrollReveal direction="down" duration={0.7}>
            <div className="max-w-3xl">
              <div className="mb-5 flex items-center gap-3 font-mono text-[11px] font-bold tracking-[0.22em] text-[#ff7a1a] uppercase">
                <span className="h-px w-10 bg-[#ff6b00]" />
                Faculty of Technology / ROST
              </div>

              <h1 className="max-w-[820px] text-[clamp(2.7rem,7vw,5.8rem)] font-black leading-[0.94] tracking-[-0.055em] text-[#fafafa]">
                Building the Future
                <span className="block text-[#ff6b00]">Through Robotics</span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-7 text-[#d4d4d4] sm:text-lg sm:leading-8">
                ROST brings students together to learn, build, and compete through hands-on robotics,
                embedded systems, IoT, and real-world engineering.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/projects"
                  className="rost-primary-button inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-sm font-bold"
                >
                  Explore Our Projects
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="rost-secondary-button inline-flex min-h-12 items-center justify-center rounded-lg px-6 text-sm font-bold"
                >
                  Join ROST
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>

        <button
          type="button"
          onClick={() => scrollToSection("about")}
          className="absolute bottom-7 left-5 z-10 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#a3a3a3] uppercase transition-colors hover:text-[#ff7a1a] sm:left-8 lg:left-16"
          aria-label="Scroll to About ROST"
        >
          Discover ROST
          <ChevronDown className="h-4 w-4 text-[#ff6b00]" />
        </button>
      </section>

      <section id="about" className="rost-section px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal direction="up" duration={0.7}>
            <div className="section-heading-grid">
              <div>
                <p className="section-kicker">About ROST</p>
                <h2>Engineering ideas into real-world systems.</h2>
              </div>
              <p className="section-summary">
                The Robotic Society of Technology is the official student robotics platform of the
                Faculty of Technology, Rajarata University of Sri Lanka.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <ScrollReveal direction="left" duration={0.7} className="h-full">
              <article className="premium-card mission-card h-full p-6 sm:p-8">
                <div className="premium-card-icon"><Target className="h-5 w-5" /></div>
                <p className="premium-card-label">Our Vision</p>
                <h3>Competitors in robotics and artificial intelligence.</h3>
                <p>{CONSTITUTION_DATA.articles.article2.vision.lead}</p>
              </article>
            </ScrollReveal>
            <ScrollReveal direction="right" duration={0.7} className="h-full">
              <article className="premium-card mission-card h-full p-6 sm:p-8">
                <div className="premium-card-icon"><Zap className="h-5 w-5" /></div>
                <p className="premium-card-label">Our Mission</p>
                <h3>Learning through mentor-led technical creation.</h3>
                <p>{CONSTITUTION_DATA.articles.article2.mission.lead}</p>
              </article>
            </ScrollReveal>
          </div>

          <div className="mt-6 flex justify-end">
            <Link href="/about" className="text-link">
              Explore ROST Constitution & Objectives <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section id="projects" className="rost-section px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal direction="down" duration={0.7}>
            <div className="section-heading-grid">
              <div>
                <p className="section-kicker">Technical Work</p>
                <h2>Featured projects</h2>
              </div>
              <Link href="/projects" className="text-link md:justify-self-end">
                View all projects <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          {BOT_FLEET.length > 0 ? (
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {BOT_FLEET.slice(0, 3).map((bot, index) => (
                <ScrollReveal key={bot.id} delay={index * 100} className="h-full">
                  <button
                    type="button"
                    onClick={() => setSelectedBot(bot)}
                    className="project-card group w-full text-left"
                  >
                    <div className="relative aspect-[16/11] overflow-hidden">
                      <Image src={bot.image} alt={bot.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    </div>
                    <div className="p-5">
                      <p className="project-meta">{bot.division}</p>
                      <h3>{bot.name}</h3>
                      <p>{bot.description}</p>
                      <span className="project-link">View details <ArrowRight className="h-4 w-4" /></span>
                    </div>
                  </button>
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <ScrollReveal direction="up" duration={0.7}>
              <div className="mt-10 grid min-h-[220px] place-items-center rounded-2xl border border-[#262626] bg-[#101010]/80 px-6 text-center">
                <div className="max-w-xl">
                  <Cpu className="mx-auto h-7 w-7 text-[#ff6b00]" />
                  <h3 className="mt-4 font-mono text-xl font-bold text-[#fafafa]">Project registry</h3>
                  <p className="mt-2 text-sm leading-6 text-[#a3a3a3]">
                    Explore ROST activities and technical platforms through the projects directory.
                  </p>
                  <Link href="/projects" className="rost-secondary-button mt-5 inline-flex min-h-11 items-center rounded-lg px-5 text-xs font-bold">
                    Open Projects Directory
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>

      <section id="events" className="rost-section px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal direction="down" duration={0.7}>
            <div className="section-heading-grid">
              <div>
                <p className="section-kicker">Activities</p>
                <h2>Events & workshops</h2>
              </div>
              <Link href="/events" className="text-link md:justify-self-end">
                Explore all events <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {previewEvents.map((event, index) => (
              <ScrollReveal key={event.id} delay={index * 90} className="h-full">
                <button type="button" onClick={() => setSelectedEvent(event)} className="event-card group w-full text-left">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={event.image} alt={event.title} fill sizes="(max-width:768px) 100vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    <div className="event-card-status">{event.status}</div>
                  </div>
                  <div className="p-5">
                    <div className="event-meta"><Calendar className="h-3.5 w-3.5" /> {event.date}</div>
                    <h3>{event.title}</h3>
                    <p>{event.description}</p>
                  </div>
                </button>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section id="gallery" className="rost-section px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal direction="down" duration={0.7}>
            <div className="section-heading-grid">
              <div>
                <p className="section-kicker">Visual archive</p>
                <h2>Life at ROST</h2>
              </div>
              <Link href="/gallery" className="text-link md:justify-self-end">
                View gallery <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="gallery-grid mt-10">
            {previewAlbums.map((album, index) => (
              <ScrollReveal key={album.id} delay={index * 90} className="h-full">
                <button type="button" onClick={() => setSelectedAlbum(album)} className="gallery-card group w-full text-left">
                  <Image src={album.coverImage || album.image} alt={album.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
                  <div className="gallery-card-overlay" />
                  <div className="gallery-card-copy">
                    <p>{album.category}</p>
                    <h3>{album.name}</h3>
                  </div>
                </button>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section id="board" className="rost-section px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal direction="down" duration={0.7}>
            <div className="section-heading-grid">
              <div>
                <p className="section-kicker">Leadership</p>
                <h2>Executive board</h2>
              </div>
              <Link href="/board" className="text-link md:justify-self-end">
                Meet the full board <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {displayedBoard.map((member, index) => (
              <ScrollReveal key={member.id} delay={(index % 4) * 80} className="h-full">
                <article className="board-card group h-full">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image src={member.image} alt={member.name} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover grayscale-[12%] transition duration-700 group-hover:scale-[1.035] group-hover:grayscale-0" />
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3>{member.name}</h3>
                    <p>{member.role}</p>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>

          {TEAM_MEMBERS.length > 4 && (
            <div className="mt-7 flex justify-center">
              <button type="button" onClick={() => setShowAllBoard((value) => !value)} className="rost-secondary-button min-h-11 rounded-lg px-5 text-xs font-bold">
                {showAllBoard ? "Show Featured Board" : "View Full Executive Board"}
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="contact" className="rost-section px-5 pb-20 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="contact-panel grid overflow-hidden lg:grid-cols-[1fr_0.72fr]">
            <div className="p-6 sm:p-9">
              <p className="section-kicker">Get in touch</p>
              <h2>Start a conversation with ROST.</h2>
              {contactSent ? (
                <div className="mt-7 rounded-xl border border-[#22c55e]/40 bg-[#0e2a14] p-5 text-sm text-[#86efac]">
                  <div className="flex items-center gap-2 font-bold"><CheckCircle2 className="h-5 w-5" /> Message sent successfully</div>
                  <button type="button" onClick={() => setContactSent(false)} className="mt-4 text-xs underline">Send another message</button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmitOriginal} className="mt-7 grid gap-4 sm:grid-cols-2">
                  <label className="contact-field">
                    <span>Name *</span>
                    <input required value={contactName} onChange={(event) => setContactName(event.target.value)} placeholder="Your name" />
                  </label>
                  <label className="contact-field">
                    <span>Email *</span>
                    <input required type="email" value={contactEmail} onChange={(event) => setContactEmail(event.target.value)} placeholder="you@example.com" />
                  </label>
                  <label className="contact-field sm:col-span-2">
                    <span>Category</span>
                    <select value={contactCategory} onChange={(event) => setContactCategory(event.target.value)}>
                      <option value="Recruitment">Student Recruitment</option>
                      <option value="Sponsorship">Hardware / Sponsorship</option>
                      <option value="Competition">Competition or Workshop</option>
                      <option value="Research">Research Collaboration</option>
                    </select>
                  </label>
                  <label className="contact-field sm:col-span-2">
                    <span>Message *</span>
                    <textarea required rows={4} value={contactMessage} onChange={(event) => setContactMessage(event.target.value)} placeholder="Tell us how you'd like to work with ROST." />
                  </label>
                  <button type="submit" disabled={isSubmittingContact} className="rost-primary-button flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 text-sm font-bold sm:col-span-2">
                    <Send className="h-4 w-4" />
                    {isSubmittingContact ? "Sending..." : "Send Message"}
                  </button>
                </form>
              )}
            </div>

            <div className="contact-aside p-6 sm:p-9">
              <p className="section-kicker">ROST Command</p>
              <div className="mt-6 space-y-5">
                <a href={SITE_CONFIG.socials.discord} target="_blank" rel="noopener noreferrer" className="contact-link">
                  <MessageSquare className="h-5 w-5" />
                  <span><strong>Discord</strong><small>Join the ROST community</small></span>
                  <ExternalLink className="ml-auto h-4 w-4" />
                </a>
                <a href={SITE_CONFIG.socials.github} target="_blank" rel="noopener noreferrer" className="contact-link">
                  <GithubIcon className="h-5 w-5" />
                  <span><strong>GitHub</strong><small>Explore open-source work</small></span>
                  <ExternalLink className="ml-auto h-4 w-4" />
                </a>
                <div className="contact-link">
                  <MapPin className="h-5 w-5" />
                  <span><strong>Faculty Lab</strong><small>{SITE_CONFIG.affiliation.faculty}</small></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BotDetailModal bot={selectedBot} onClose={() => setSelectedBot(null)} />
      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      <AlbumDetailModal album={selectedAlbum} onClose={() => setSelectedAlbum(null)} />
    </div>
  );
}

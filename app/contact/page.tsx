"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Send,
  MessageSquare,
  MapPin,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import { FacebookIcon, LinkedinIcon } from "@/components/icons";
import { toast } from "sonner";
import { SITE_CONFIG } from "@/data/site-data";
import { ScrollReveal } from "@/components/scroll-reveal";

function ContactContent() {
  const searchParams = useSearchParams();
  const preselectedType = searchParams.get("type");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(
    preselectedType === "sponsor" ? "Sponsorship" : "Recruitment"
  );
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName || !email || !message) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("access_key", SITE_CONFIG.web3formsKey);
      formData.append("subject", subject || `ROST Contact: ${category}`);
      formData.append("from_name", "ROST Website");
      formData.append("name", fullName);
      formData.append("email", email);
      formData.append("category", category);
      formData.append("message", message);

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setIsSent(true);
        toast.success("Message sent successfully.", {
          description: "We will get back to you soon.",
        });
        setFullName("");
        setEmail("");
        setSubject("");
        setMessage("");
      } else {
        console.error("Web3Forms error:", result);
        toast.error(result.message || "Failed to send message. Please try again.");
      }
    } catch (error) {
      console.error("Contact form error:", error);
      toast.error("Network error. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen pt-24 sm:pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header */}
        <ScrollReveal direction="down" duration={0.6}>
          <div className="space-y-4 text-center max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-5xl font-mono font-black uppercase text-[#fafafa]">
              Connect With ROST
            </h1>

            <p className="text-sm sm:text-base text-[#a3a3a3] font-sans leading-relaxed">
              Contact ROST to ask about membership, sponsorship, events, or collaboration.
            </p>
          </div>
        </ScrollReveal>

        {/* Main Grid: Form + Quick Connect Channels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Inquiry Form */}
          <ScrollReveal direction="up" duration={0.6} className="lg:col-span-7">
            <div className="rounded-2xl bg-[#141414]/75 backdrop-blur-xl border border-white/10 p-6 sm:p-8 space-y-6 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
              <div className="space-y-1">
                <h2 className="text-lg font-mono font-bold text-[#fafafa] uppercase">
                  Send a message
                </h2>
                <p className="text-xs text-[#a3a3a3]">
                  Our committee will respond as soon as possible.
                </p>
              </div>

              {isSent ? (
                <div className="p-6 rounded-xl bg-[#0e2a14] border border-[#22c55e]/40 text-xs font-mono text-[#22c55e] space-y-3">
                  <div className="flex items-center gap-2 text-base font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Message sent</span>
                  </div>
                  <p className="text-xs text-[#86efac]">
                    Your message has been sent to the ROST committee.
                  </p>
                  <button
                    onClick={() => setIsSent(false)}
                    className="px-4 py-2 rounded-lg bg-[#141414] text-[#fafafa] border border-[#262626] hover:border-[#ff6b00] transition-colors cursor-pointer"
                  >
                    Send another message &rarr;
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-[#737373] mb-1">
                        FULL NAME *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d0d0d] border border-[#262626] text-[#fafafa] placeholder:text-[#555555] focus:outline-none focus:border-[#ff6b00]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-[#737373] mb-1">
                        EMAIL ADDRESS *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d0d0d] border border-[#262626] text-[#fafafa] placeholder:text-[#555555] focus:outline-none focus:border-[#ff6b00]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-[#737373] mb-1">
                        CATEGORY
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d0d0d] border border-[#262626] text-[#fafafa] focus:outline-none focus:border-[#ff6b00]"
                      >
                        <option value="Recruitment">Student membership</option>
                        <option value="Sponsorship">Sponsorship</option>
                        <option value="Competition Inquiry">Events and workshops</option>
                        <option value="Research Collaboration">Research collaboration</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-[#737373] mb-1">
                        SUBJECT
                      </label>
                      <input
                        type="text"
                        placeholder="Inquiry subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d0d0d] border border-[#262626] text-[#fafafa] placeholder:text-[#555555] focus:outline-none focus:border-[#ff6b00]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#737373] mb-1">
                      MESSAGE *
                    </label>
                    <textarea
                      rows={5}
                      required
                      placeholder="Tell us how you would like to work with ROST."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d0d0d] border border-[#262626] text-[#fafafa] placeholder:text-[#555555] focus:outline-none focus:border-[#ff6b00]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 rounded-xl bg-[#ff6b00] hover:bg-[#ffa040] text-[#080808] font-bold text-xs uppercase flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(255,107,0,0.35)] cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
                  </button>
                </form>
              )}
            </div>
          </ScrollReveal>

          {/* Quick-Connect Panels */}
          <ScrollReveal direction="up" delay={120} duration={0.6} className="lg:col-span-5 space-y-4">
            {/* Email contact */}
            <a
              href={`mailto:${SITE_CONFIG.socials.email}`}
              className="p-5 rounded-2xl bg-[#141414]/75 backdrop-blur-xl border border-white/10 hover:border-[#ff6b00]/60 transition-all flex items-start gap-4 group cursor-pointer block hover:-translate-y-0.5"
            >
              <div className="p-3 rounded-xl bg-[#171717] border border-[#262626] text-[#ff6b00] group-hover:scale-110 transition-transform">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#fafafa] group-hover:text-[#ff6b00] transition-colors">
                    Email ROST
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#737373]" />
                </div>
                <p className="text-xs text-[#a3a3a3]">
                  {SITE_CONFIG.socials.email}
                </p>
              </div>
            </a>

            {/* Physical Lab Facility */}
            <div className="p-5 rounded-2xl bg-[#141414]/75 backdrop-blur-xl border border-white/10 space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#171717] border border-[#262626] text-[#ff6b00]">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-mono text-sm font-bold text-[#fafafa]">
                    Robotics and IoT Laboratory
                  </h3>
                  <div className="text-[10px] font-mono text-[#ff7a1a]">
                    FACULTY OF TECHNOLOGY • ROOM 104-B
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#a3a3a3] font-mono leading-relaxed">
                {SITE_CONFIG.affiliation.faculty} <br />
                {SITE_CONFIG.affiliation.lab} <br />
                {SITE_CONFIG.affiliation.university}
              </p>
            </div>

            {/* LinkedIn profile */}
            <a
              href={SITE_CONFIG.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-2xl bg-[#141414]/75 backdrop-blur-xl border border-white/10 hover:border-[#ff6b00]/60 transition-all flex items-start gap-4 group cursor-pointer block hover:-translate-y-0.5"
            >
              <div className="p-3 rounded-xl bg-[#171717] border border-[#262626] text-[#ff6b00] group-hover:scale-110 transition-transform">
                <LinkedinIcon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#fafafa] group-hover:text-[#ff6b00] transition-colors">
                    ROST on LinkedIn
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#737373]" />
                </div>
                <p className="text-xs text-[#a3a3a3]">
                  Follow ROST news, workshops, and society activities.
                </p>
              </div>
            </a>

            <a
              href={SITE_CONFIG.socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-2xl bg-[#141414]/75 backdrop-blur-xl border border-white/10 hover:border-[#ff6b00]/60 transition-all flex items-start gap-4 group cursor-pointer block hover:-translate-y-0.5"
            >
              <div className="p-3 rounded-xl bg-[#171717] border border-[#262626] text-[#ff6b00] group-hover:scale-110 transition-transform">
                <FacebookIcon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#fafafa] group-hover:text-[#ff6b00] transition-colors">
                    ROST on Facebook
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#737373]" />
                </div>
                <p className="text-xs text-[#a3a3a3]">
                  Follow ROST updates and event announcements.
                </p>
              </div>
            </a>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-mono text-[#ff6b00]">LOADING...</div>}>
      <ContactContent />
    </Suspense>
  );
}

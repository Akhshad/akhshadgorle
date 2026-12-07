"use client";
import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Footer from "../components/Footer";
import { haptics } from "../utils/haptics";

const EMAIL = "akhshadgorle@gmail.com";

const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/akhshad-gorle-628b63227/" },
  { label: "Behance", href: "https://www.behance.net/akhshadgorle" },
  { label: "Instagram", href: "https://www.instagram.com/akhshad_10/" },
];

const topics = ["Website", "UI/UX Design", "Branding & Logo", "Social Media", "Something else"];

// Web3Forms delivers each message to the inbox the key was created for (akhshadgorle@gmail.com).
// The key is designed to be public: it can only send to that inbox. Without one, sending falls
// back to the visitor's email app. An env var can override it.
const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "9cb7102a-2bf2-4cf1-a03f-80b6177d0bf0";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3 text-white placeholder:text-neutral-500 " +
  "outline-none transition focus:border-[#522BB3] focus:bg-white/[0.06]";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(topics[0]);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [sentTo, setSentTo] = useState<string | null>(null); // first name shown in the thank-you popup

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    haptics.tap(); // the press itself, while we're still inside the tap (iPhone needs that)
    const subject = `${topic} enquiry from ${name || "your portfolio"}`;

    if (!WEB3FORMS_KEY) {
      const body = `Hi Akhshad,\n\n${message}\n\n${name}`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject,
          from_name: "akhshadgorle.vercel.app",
          name,
          email, // Web3Forms uses this as Reply-To, so replying goes straight to the visitor
          topic,
          message,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || "send failed");
      setStatus("sent");
      haptics.success();
      setSentTo(name.trim().split(/\s+/)[0] || "there");
      setName("");
      setEmail("");
      setMessage("");
      setTimeout(() => setStatus("idle"), 3200);
    } catch {
      setStatus("error");
      haptics.error();
      setTimeout(() => setStatus("idle"), 2800);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <>
      <main className="min-h-screen px-6 sm:px-10 pt-36 pb-24">
        <div className="mx-auto max-w-6xl grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20 items-start">
          {/* left: the pitch and direct channels */}
          <section>
            <p className="text-sm uppercase tracking-[0.2em] text-neutral-500">Contact</p>
            <h1 className="mt-4 text-5xl sm:text-7xl font-bold leading-[1.02] tracking-tight text-white">
              Let&apos;s make
              <br />
              something <span className="text-[#522BB3]">good.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-neutral-400">
              Websites, UI/UX, branding or a logo. Tell me what you&apos;re building and I&apos;ll get back
              to you within a couple of days.
            </p>

            <div className="mt-12">
              <p className="text-sm text-neutral-500">Email me directly</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${EMAIL}`}
                  className="text-xl sm:text-2xl font-medium text-white underline decoration-white/20 underline-offset-8 hover:decoration-[#522BB3] transition"
                >
                  {EMAIL}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="rounded-full border border-white/15 px-3 py-1 text-xs text-neutral-300 hover:border-white/40 hover:text-white transition"
                  aria-live="polite"
                >
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>
            </div>

            <div className="mt-10">
              <p className="text-sm text-neutral-500">Elsewhere</p>
              <ul className="mt-3 flex flex-wrap gap-3">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-white hover:bg-white hover:text-black transition"
                    >
                      {s.label} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* right: the message form */}
          <form
            onSubmit={send}
            className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 backdrop-blur-[12px]"
          >
            <h2 className="text-xl font-semibold text-white">Start a project</h2>

            <fieldset className="mt-6">
              <legend className="text-sm text-neutral-400">What do you need?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {topics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    aria-pressed={topic === t}
                    className={`rounded-full px-4 py-2 text-sm transition border ${
                      topic === t
                        ? "bg-[#522BB3] border-[#522BB3] text-white"
                        : "border-white/15 text-neutral-300 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="mt-6 block">
              <span className="text-sm text-neutral-400">Your name</span>
              <input
                className={`${field} mt-2`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                autoComplete="name"
                required
              />
            </label>

            <label className="mt-5 block">
              <span className="text-sm text-neutral-400">Your email</span>
              <input
                className={`${field} mt-2`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@company.com"
                autoComplete="email"
                required={Boolean(WEB3FORMS_KEY)}
              />
            </label>

            <label className="mt-5 block">
              <span className="text-sm text-neutral-400">About your project</span>
              <textarea
                className={`${field} mt-2 min-h-[160px] resize-y`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="A few lines on what you're making, your timeline and anything I should know."
                required
              />
            </label>

            <SendButton status={status} />
            <p className="mt-3 text-center text-xs text-neutral-500" aria-live="polite">
              {status === "error"
                ? `Couldn't send it. Try again, or email ${EMAIL}.`
                : WEB3FORMS_KEY
                  ? "I usually reply within a couple of days."
                  : "Opens your email app with the message ready to send."}
            </p>
          </form>
        </div>
      </main>
      <SentPopup name={sentTo} onClose={() => { haptics.tap(); setSentTo(null); }} />
      <Footer />
    </>
  );
}

// The send button morphs through the send: press (squish + haptic), sending (shrinks to a
// spinning ring), sent (grows into a green pill with a drawn tick), error (red shake).
function SendButton({ status }: { status: Status }) {
  const reduce = useReducedMotion();
  const spring = { type: "spring", stiffness: 420, damping: 30 } as const;
  const width = status === "sending" ? 56 : "100%";
  const bg =
    status === "sent" ? "#16a34a" : status === "error" ? "#dc2626" : status === "sending" ? "#522BB3" : "#ffffff";

  return (
    <div className="mt-6 flex justify-center">
      <motion.button
        type="submit"
        disabled={status === "sending"}
        aria-label={status === "sending" ? "Sending" : undefined}
        className="relative h-[52px] overflow-hidden rounded-full text-sm font-semibold"
        initial={false}
        animate={{
          width,
          backgroundColor: bg,
          color: status === "idle" ? "#000000" : "#ffffff",
          x: status === "error" && !reduce ? [0, -10, 10, -7, 7, -3, 0] : 0,
        }}
        transition={{ width: spring, backgroundColor: { duration: 0.25 }, x: { duration: 0.45 } }}
        whileHover={status === "idle" ? { backgroundColor: "#522BB3", color: "#ffffff" } : undefined}
        whileTap={status === "idle" ? { scale: 0.95 } : undefined}
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === "idle" && (
            <motion.span
              key="idle"
              className="flex items-center justify-center gap-2 whitespace-nowrap"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              Send message
              <motion.span aria-hidden="true" initial={{ x: 0 }} whileHover={{ x: 3 }}>→</motion.span>
            </motion.span>
          )}
          {status === "sending" && (
            <motion.span
              key="sending"
              className="absolute inset-0 m-auto block h-6 w-6 rounded-full border-2 border-white/30 border-t-white"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1, rotate: 360 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ rotate: { repeat: Infinity, duration: 0.8, ease: "linear" }, default: { duration: 0.15 } }}
            />
          )}
          {status === "sent" && (
            <motion.span
              key="sent"
              className="flex items-center justify-center gap-2 whitespace-nowrap"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={spring}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <motion.path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: 0.1 }}
                />
              </svg>
              Message sent
            </motion.span>
          )}
          {status === "error" && (
            <motion.span
              key="error"
              className="flex items-center justify-center whitespace-nowrap"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Didn&apos;t send. Try again
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

// Thank-you popup after a successful send. It springs in with a self-drawing tick; Android buzzes
// as it appears (from the send), and its Done button gives a tap haptic everywhere, iPhone included.
function SentPopup({ name, onClose }: { name: string | null; onClose: () => void }) {
  const reduce = useReducedMotion();

  React.useEffect(() => {
    if (!name) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [name, onClose]);

  return (
    <AnimatePresence>
      {name && (
        <motion.div
          key="sent-popup"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 px-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sent-title"
            className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#141516] p-8 text-center shadow-2xl"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#16a34a]"
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.08 }}
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <motion.path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  stroke="white"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.4, delay: 0.25 }}
                />
              </svg>
            </motion.div>
            <h3 id="sent-title" className="mt-6 text-2xl font-bold text-white">
              Thanks, {name}!
            </h3>
            <p className="mt-2 text-neutral-400">
              Your message is in my inbox. I&apos;ll get back to you within a couple of days.
            </p>
            <motion.button
              type="button"
              autoFocus
              onClick={onClose}
              whileTap={{ scale: 0.95 }}
              className="mt-7 w-full rounded-full bg-white py-3 text-sm font-semibold text-black hover:bg-[#522BB3] hover:text-white transition-colors"
            >
              Done
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

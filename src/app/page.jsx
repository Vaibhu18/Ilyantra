"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import { useSession } from "next-auth/react"
import ReactMarkdown from "react-markdown"
import { LuCode, LuDownload, LuEye, LuMessageSquare, LuRocket, LuShare2, LuSparkles, LuZap } from "react-icons/lu"
import { useGlobalContext } from "@/context/GlobalContext"
import { suggestions } from "@/data/suggestions"
import PromptBox from "@/components/PromptBox"
import SiteFooter from "@/components/SiteFooter"

const PENDING_KEY = "ilyantra:pending-prompt";

const FEATURES = [
  { icon: LuZap, title: "Streams code live", text: "Watch every file appear in real time as it is written." },
  { icon: LuCode, title: "Edit by chatting", text: "Ask for tweaks, new features or bug fixes." },
  { icon: LuDownload, title: "Export a Vite project", text: "Download a clean React + Vite project, ready to run." },
  { icon: LuShare2, title: "Share a live link", text: "Send a public, read-only preview in a single click." },
];

const STEPS = [
  { icon: LuMessageSquare, title: "Describe it", text: "Tell Ilyantra what you want in plain English." },
  { icon: LuEye, title: "Watch it build", text: "Code streams in and the app runs instantly in your browser." },
  { icon: LuRocket, title: "Refine and ship", text: "Keep chatting to iterate, then export or share it." },
];

const Home = () => {
  const { status } = useSession();
  const { isLoading, generate, stopGeneration, requireLogin, reply, clearReply } = useGlobalContext();
  const [userInput, setUserInput] = useState("");
  const startedRef = useRef(false);

  const run = useCallback(async (prompt) => {
    const ok = await generate(prompt, null);
    if (!ok) setUserInput(prompt);
  }, [generate]);

  const submit = (text) => {
    const prompt = (text ?? userInput).trim();
    if (!prompt || isLoading) return;
    if (status !== "authenticated") {
      // remember the idea, ask the visitor to sign in, and continue automatically afterwards
      try { sessionStorage.setItem(PENDING_KEY, prompt); } catch { /* storage blocked */ }
      setUserInput(prompt);
      requireLogin();
      return;
    }
    setUserInput("");
    run(prompt);
  };

  // an old chat-only answer should not follow the visitor to other pages
  useEffect(() => clearReply, [clearReply]);

  // resume the prompt typed before signing in (also survives the Google redirect)
  useEffect(() => {
    if (status !== "authenticated" || startedRef.current) return;
    let pending = null;
    try {
      pending = sessionStorage.getItem(PENDING_KEY);
      if (pending) sessionStorage.removeItem(PENDING_KEY);
    } catch { /* storage blocked */ }
    if (pending) {
      startedRef.current = true;
      setUserInput("");
      run(pending);
    }
  }, [status, run]);

  return (
    <div className="relative flex min-h-full w-full flex-col">
      {/* ambient background: soft brand-coloured glows + a faint grid that fades out */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 -top-48 h-112 w-176 max-w-[140vw] -translate-x-1/2 rounded-full bg-indigo-500/20 blur-[110px]" />
        <div className="absolute left-[12%] top-24 h-64 w-64 rounded-full bg-sky-500/10 blur-[100px] md:left-[22%]" />
        <div
          className="absolute inset-x-0 top-0 h-136 opacity-[0.55]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage: "radial-gradient(ellipse 60% 70% at 50% 0%, #000 30%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse 60% 70% at 50% 0%, #000 30%, transparent 75%)",
          }}
        />
      </div>

      {/* hero */}
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 pb-6 pt-10 text-center sm:px-6 sm:pt-16 md:pt-24">
        <p className="mb-5 flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/75 backdrop-blur sm:text-xs">
          <LuZap size={13} className="text-sky-400" /> Powered by Gemini 3
        </p>

        <h1 className="text-balance text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
          What do you want to{" "}
          <span className="bg-linear-to-r from-indigo-400 via-sky-400 to-cyan-300 bg-clip-text text-transparent">build?</span>
        </h1>
        <p className="mt-4 max-w-2xl text-balance text-sm font-medium text-white/60 sm:text-base md:text-lg">
          Describe an app. Watch it get written, run it instantly, then export or share it.
        </p>

        <div className="mt-8 w-full max-w-2xl text-left sm:mt-10">
          <PromptBox
            variant="hero"
            value={userInput}
            onChange={(value) => {
              if (reply) clearReply();
              setUserInput(value);
            }}
            onSubmit={() => submit()}
            loading={isLoading}
            onStop={stopGeneration}
            autoFocus
            rows={3}
            placeholder="Describe the app you want to build…"
          />
          {isLoading && <p className="mt-3 animate-pulse text-center text-sm text-sky-300">Starting your project…</p>}
          {reply && !isLoading && (
            <div role="status" className="mt-4 animate-in rounded-2xl border border-white/10 bg-white/5 p-4 text-sm duration-300 fade-in slide-in-from-top-1">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-sky-300">
                <LuSparkles size={13} /> Ilyantra
              </p>
              <div className="md-body text-white/85"><ReactMarkdown>{reply.message}</ReactMarkdown></div>
            </div>
          )}
        </div>

        <div className="mt-6 w-full max-w-2xl">
          <h2 className="text-xs font-medium uppercase tracking-wider text-white/40">Try one of these</h2>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                disabled={isLoading}
                onClick={() => submit(suggestion)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/3 px-3 py-1.5 text-[12px] font-medium text-white/70 transition hover:border-indigo-400/60 hover:bg-white/8 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto mt-14 w-full max-w-6xl px-4 sm:mt-20 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="group rounded-2xl border border-white/10 bg-white/3 p-4 transition hover:border-white/20 sm:p-5 hover:bg-white/6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500/25 to-sky-500/20 text-sky-300 ring-1 ring-white/10">
                <Icon size={19} />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-white">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-white/55 sm:text-[13px]">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* how it works */}
      <section className="mx-auto mt-16 w-full max-w-6xl px-4 sm:mt-24 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">From idea to running app in minutes</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/55">Three steps, no setup, nothing to install.</p>
        </div>
        <ol className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/3 p-6">
              <span aria-hidden className="absolute right-4 top-2 text-6xl font-bold text-white/4">{i + 1}</span>
              <Icon size={22} className="text-indigo-300" />
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-white/55">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-16 sm:mt-24" />
      <SiteFooter />
    </div>
  )
}

export default Home

"use client"
import { useEffect, useState } from "react";
import Image from "next/image";
import { getProviders, signIn } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";
import { LuSparkles, LuX, LuLoaderCircle } from "react-icons/lu";
import { useGlobalContext } from "@/context/GlobalContext";

const SignInModal = () => {
    const { authOpen, closeAuth } = useGlobalContext();
    const [providers, setProviders] = useState(null);
    const [busy, setBusy] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!authOpen) return;
        getProviders().then((p) => setProviders(p || {}));
        const onKey = (e) => e.key === "Escape" && closeAuth();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [authOpen, closeAuth]);

    if (!authOpen) return null;

    const loginGoogle = () => {
        setBusy("google");
        signIn("google");
    };

    const loginGuest = async () => {
        setBusy("guest");
        setError("");
        const res = await signIn("guest", { redirect: false });
        setBusy(null);
        if (res?.ok) closeAuth();
        else setError("Could not start a guest session. Please try again in a bit.");
    };

    return (
        <div
            className="fixed inset-0 z-60 flex animate-in items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md duration-200 fade-in"
            onClick={closeAuth}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="signin-title"
                onClick={(e) => e.stopPropagation()}
                className="relative m-auto w-full max-w-100 animate-in overflow-hidden rounded-3xl border border-white/10 bg-[#0e0e10] shadow-[0_30px_100px_-20px_rgba(99,102,241,0.55)] duration-300 fade-in zoom-in-95 slide-in-from-bottom-2"
            >
                {/* brand glow + faint grid behind the header */}
                <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-56">
                    <div className="absolute left-1/2 -top-24 h-56 w-80 -translate-x-1/2 rounded-full bg-indigo-500/35 blur-3xl" />
                    <div className="absolute -right-10 top-4 h-32 w-32 rounded-full bg-sky-400/20 blur-3xl" />
                    <div
                        className="absolute inset-0 opacity-70"
                        style={{
                            backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
                            backgroundSize: "28px 28px",
                            maskImage: "radial-gradient(ellipse 70% 100% at 50% 0%, #000 20%, transparent 80%)",
                            WebkitMaskImage: "radial-gradient(ellipse 70% 100% at 50% 0%, #000 20%, transparent 80%)",
                        }}
                    />
                </div>

                <button aria-label="Close" onClick={closeAuth} className="absolute right-3 top-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white">
                    <LuX size={18} />
                </button>

                <div className="relative px-6 pb-6 pt-9 text-center sm:px-8 sm:pb-7">
                    <Image src="/logo.png" width={72} height={64} alt="Ilyantra" priority className="mx-auto drop-shadow-[0_0_24px_rgba(99,102,241,0.5)]" />
                    <h2 id="signin-title" className="mt-5 text-2xl font-bold tracking-tight">Start building in seconds</h2>
                    <p className="mx-auto mt-2 max-w-xs text-balance text-sm text-white/55">Sign in to save your projects and keep your history.</p>

                    <div className="mt-7 flex flex-col gap-3">
                        {providers === null && (
                            <div className="flex items-center justify-center gap-2 py-6 text-sm text-white/50">
                                <LuLoaderCircle className="animate-spin" /> Loading…
                            </div>
                        )}

                        {providers?.guest && (
                            <button
                                onClick={loginGuest}
                                disabled={!!busy}
                                className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-sky-500 px-4 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(99,102,241,0.9)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {busy === "guest" ? <LuLoaderCircle className="animate-spin" /> : <LuSparkles />}
                                Try it as a guest – no signup
                            </button>
                        )}

                        {providers?.guest && providers?.google && (
                            <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-white/30" aria-hidden>
                                <span className="h-px flex-1 bg-white/10" /> or <span className="h-px flex-1 bg-white/10" />
                            </div>
                        )}

                        {providers?.google && (
                            <button
                                onClick={loginGoogle}
                                disabled={!!busy}
                                className="flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-white px-4 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {busy === "google" ? <LuLoaderCircle className="animate-spin" /> : <FcGoogle size={19} />}
                                Continue with Google
                            </button>
                        )}

                        {providers && !providers.guest && !providers.google && (
                            <p className="rounded-xl bg-red-500/10 p-3 text-left text-sm text-red-300">
                                No sign-in method is configured. Set the Google keys or enable guest login in <code>.env</code>.
                            </p>
                        )}
                        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
                    </div>

                    {providers?.guest && (
                        <p className="mt-5 text-[12px] leading-relaxed text-white/40">
                            Guest access is tied to this browser. Continue with Google to keep your projects on every device.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SignInModal;

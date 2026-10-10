"use client"
import { useEffect, useRef } from "react"
import { LuArrowUp, LuChevronDown, LuCircleStop, LuSparkles } from "react-icons/lu"
import { useGlobalContext } from "@/context/GlobalContext"
import { MODELS } from "@/lib/ai/models"

const MAX_LENGTH = 4000;
const MAX_HERO_HEIGHT = 260; // px – the hero textarea grows with the text up to this height

const GROUPS = [
    { name: "Free", items: MODELS.filter((m) => m.free) },
    { name: "Paid plan", items: MODELS.filter((m) => !m.free) },
].filter((group) => group.items.length);

const ModelOptions = () => GROUPS.map((group) => (
    <optgroup key={group.name} label={group.name} className="bg-[#171717]">
        {group.items.map((m) => (
            <option key={m.id} value={m.id} className="bg-[#171717]">{m.label}</option>
        ))}
    </optgroup>
));

/**
 * Prompt textarea + model picker + send / stop button. Shared by the home page (`variant="hero"`)
 * and the chat panel (default, compact).
 */
const PromptBox = ({ value, onChange, onSubmit, loading = false, onStop, placeholder, rows = 3, autoFocus = false, variant = "default" }) => {
    const { model, setModel } = useGlobalContext();
    const textareaRef = useRef(null);
    const canSend = value.trim().length > 0 && !loading;
    const hero = variant === "hero";

    const onKeyDown = (e) => {
        // Enter sends, Shift+Enter makes a new line (and never fires mid-IME-composition)
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (canSend) onSubmit();
        }
    };

    // hero: grow the textarea with its content
    useEffect(() => {
        const el = textareaRef.current;
        if (!hero || !el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, MAX_HERO_HEIGHT)}px`;
    }, [value, hero]);

    const textarea = (
        <textarea
            ref={textareaRef}
            aria-label="Describe what you want to build"
            rows={rows}
            autoFocus={autoFocus}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={loading}
            maxLength={MAX_LENGTH}
            className={hero
                ? "block w-full resize-none bg-transparent text-[15px] font-medium leading-relaxed outline-none placeholder:text-white/35 disabled:opacity-60 sm:text-base"
                : "w-full resize-none bg-transparent text-[14px] font-medium outline-none placeholder:text-white/40 disabled:opacity-60"}
            placeholder={placeholder}
        />
    );

    if (!hero) {
        return (
            <div className="rounded-xl border bg-white/4 p-3 shadow-lg transition focus-within:border-sky-500/60 focus-within:bg-white/6">
                {textarea}
                <div className="mt-2 flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-xs text-white/50">
                        <span className="sr-only">AI model</span>
                        <select
                            value={model}
                            onChange={(e) => setModel(e.target.value)}
                            disabled={loading}
                            title={MODELS.find((m) => m.id === model)?.hint}
                            className="cursor-pointer rounded-md bg-white/5 px-2 py-1 text-xs font-medium text-white/80 outline-none hover:bg-white/10 disabled:opacity-60"
                        >
                            <ModelOptions />
                        </select>
                    </label>

                    <div className="flex items-center gap-2">
                        <span className="hidden text-[11px] text-white/35 sm:inline">Enter to send · Shift+Enter for a new line</span>
                        {loading ? (
                            <button onClick={onStop} aria-label="Stop generating" title="Stop generating" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-red-500/90 hover:bg-red-500">
                                <LuCircleStop size={18} />
                            </button>
                        ) : (
                            <button onClick={onSubmit} disabled={!canSend} aria-label="Send" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-sky-500 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-30">
                                <LuArrowUp size={18} />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="group relative">
            {/* soft glow that intensifies while typing */}
            <div aria-hidden className="pointer-events-none absolute -inset-x-4 -bottom-6 top-6 rounded-4xl bg-linear-to-r from-indigo-500/25 via-sky-500/20 to-cyan-400/25 opacity-40 blur-3xl transition duration-500 group-focus-within:opacity-90" />

            {/* 1px border: neutral at rest, brand gradient on focus */}
            <div className="relative rounded-[22px] bg-white/12 p-px transition">
                <div aria-hidden className="absolute inset-0 rounded-[22px] bg-linear-to-br from-indigo-400 via-sky-400 to-cyan-300 opacity-0 transition duration-300 group-focus-within:opacity-100" />

                <div
                    onClick={() => textareaRef.current?.focus()}
                    className="relative cursor-text rounded-[21px] bg-[#0c0c0e] p-3.5 sm:p-5"
                >
                    {textarea}

                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/8 pt-3">
                        <label className="relative flex min-w-0 items-center" onClick={(e) => e.stopPropagation()}>
                            <span className="sr-only">AI model</span>
                            <LuSparkles size={14} className="pointer-events-none absolute left-3 text-indigo-300" />
                            <select
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                                disabled={loading}
                                title={MODELS.find((m) => m.id === model)?.hint}
                                className="max-w-full cursor-pointer appearance-none truncate rounded-full border border-white/10 bg-white/5 py-1.5 pl-8 pr-8 text-xs font-medium text-white/85 outline-none transition hover:border-white/25 hover:bg-white/8 focus-visible:border-sky-400/60 disabled:opacity-60"
                            >
                                <ModelOptions />
                            </select>
                            <LuChevronDown size={14} className="pointer-events-none absolute right-3 text-white/50" />
                        </label>

                        <div className="flex shrink-0 items-center gap-3" onClick={(e) => e.stopPropagation()}>
                            <span className="hidden text-[11px] text-white/35 md:inline">Enter to send · Shift+Enter for a new line</span>
                            {value.length > 0 && (
                                <span className={`hidden text-[11px] tabular-nums sm:inline ${value.length > MAX_LENGTH * 0.9 ? "text-amber-300" : "text-white/35"}`}>
                                    {value.length}/{MAX_LENGTH}
                                </span>
                            )}
                            {loading ? (
                                <button onClick={onStop} aria-label="Stop generating" title="Stop generating" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-red-500/90 transition hover:bg-red-500">
                                    <LuCircleStop size={18} />
                                </button>
                            ) : (
                                <button
                                    onClick={onSubmit}
                                    disabled={!canSend}
                                    aria-label="Send"
                                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-sky-500 text-white shadow-[0_8px_24px_-8px_rgba(99,102,241,0.9)] transition hover:scale-105 hover:brightness-110 disabled:cursor-not-allowed disabled:scale-100 disabled:bg-none disabled:bg-white/10 disabled:text-white/30 disabled:shadow-none"
                                >
                                    <LuArrowUp size={19} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PromptBox

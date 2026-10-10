import pkg from "../../package.json";

const SiteFooter = () => (
  <footer className="relative mt-auto w-full overflow-hidden">
    <div className="relative mx-auto w-full max-w-6xl px-4 pb-3 pt-14 text-xs text-white/55 sm:px-6 sm:pt-10 sm:text-[13px] lg:px-8">
      <div className="flex items-center justify-between gap-3 text-xs">
        <p suppressHydrationWarning>
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-white"> ilyantra</span>
        </p>
        <p>
          Powered by{" "}
          <span className="font-semibold uppercase tracking-wide text-white text-[11px]">
            VCODE.DEV
          </span>
        </p>
      </div>
      <p className="mt-3 text-center text-[11px] text-white/40">
        version {pkg.version}
      </p>
    </div>
  </footer>
);

export default SiteFooter;

"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LuFiles } from "react-icons/lu";
import {
  SandpackProvider,
  SandpackCodeEditor,
  SandpackFileExplorer,
  SandpackPreview,
  useSandpack,
} from "@codesandbox/sandpack-react";
import {
  SANDBOX_DEPENDENCIES,
  TAILWIND_CDN,
  prepareSandboxFiles,
} from "@/lib/sandbox";

const CUSTOM_SETUP = { dependencies: SANDBOX_DEPENDENCIES };
const OPTIONS = {
  externalResources: [TAILWIND_CDN],
  activeFile: "/App.js",
  recompileMode: "delayed",
  recompileDelay: 400,
  // boot the bundler straight away: "lazy" waits for an IntersectionObserver hit, which never comes
  // while the pane is hidden (mobile tab / Code tab) and leaves Sandpack idle with a blank preview
  initMode: "immediate",
};

const SAVE_DELAY_MS = 1200;
const codeOf = (file) => (typeof file === "string" ? file : file?.code);

const EditSync = ({ baseline, onChange, registerFlush }) => {
  const { sandpack } = useSandpack();
  const latest = useRef({});
  const timer = useRef(null);

  useEffect(() => {
    latest.current = { files: sandpack.files, baseline, onChange };
  });

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const { files, baseline: base, onChange: report } = latest.current;
    if (!report || !base) return;
    const changed = {};
    for (const [path, file] of Object.entries(base)) {
      const edited = codeOf(files?.[path]);
      if (typeof edited === "string" && edited !== codeOf(file))
        changed[path] = edited;
    }
    if (Object.keys(changed).length) await report(changed);
  }, []);

  useEffect(() => {
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
    return () => clearTimeout(timer.current);
  }, [sandpack.files, baseline, flush]);

  useEffect(() => {
    registerFlush?.(flush);
    return () => {
      registerFlush?.(null);
      flush();
    };
  }, [flush, registerFlush]);

  return null;
};

// Sandpack's own layout stacks the explorer above the editor below 768px and clips the editor
// off-screen, so on phones the files live behind a "Files" toggle and the editor gets the room.
const CodePane = () => {
  const { sandpack } = useSandpack();
  // remember which file was active when the list was opened: picking another file closes it
  const [openedOn, setOpenedOn] = useState(null);
  const filesOpen = openedOn === sandpack.activeFile;

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#151515] md:flex-row">
      <div className="flex shrink-0 items-center gap-2 border-b border-white/10 px-2 py-1.5 md:hidden">
        <button
          type="button"
          aria-expanded={filesOpen}
          onClick={() => setOpenedOn(filesOpen ? null : sandpack.activeFile)}
          className={`flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${filesOpen ? "bg-sky-500/20 text-sky-300" : "bg-white/10 text-white/80"}`}
        >
          <LuFiles size={14} /> Files
        </button>
        <span className="min-w-0 truncate text-xs text-white/55">{sandpack.activeFile}</span>
      </div>

      <div
        className={`${filesOpen ? "block" : "hidden"} max-h-[50%] shrink-0 overflow-y-auto border-b border-white/10 md:block md:max-h-none md:w-56 md:border-r md:border-b-0`}
      >
        <SandpackFileExplorer />
      </div>

      <div className="relative min-h-0 min-w-0 flex-1">
        <div className="absolute inset-0">
          <SandpackCodeEditor
            style={{ height: "100%" }}
            showLineNumbers
            showTabs
            closableTabs
          />
        </div>
      </div>
    </div>
  );
};

const AppSandbox = ({
  files,
  view = "preview",
  height = "100%",
  syncKey,
  onFilesChange,
  registerFlush,
}) => {
  const prepared = useMemo(
    () =>
      files && Object.keys(files).length
        ? prepareSandboxFiles(files)
        : undefined,
    [files],
  );
  const providerFiles = useMemo(() => prepared, [syncKey]);

  return (
    <SandpackProvider
      template="react"
      theme="dark"
      style={{
        height,
      }}
      files={providerFiles}
      customSetup={CUSTOM_SETUP}
      options={OPTIONS}
    >
      {onFilesChange && (
        <EditSync
          baseline={prepared}
          onChange={onFilesChange}
          registerFlush={registerFlush}
        />
      )}
      {/* Both panes stay mounted and are only hidden: unmounting the preview drops its bundler client,
          which is what left a white screen and "dispatch cannot be called while in idle mode" */}
      <div className="relative" style={{ height }}>
        <div
          className={`absolute inset-0 ${view === "preview" ? "" : "pointer-events-none invisible"}`}
          inert={view !== "preview"}
        >
          <SandpackPreview
            style={{ height: "100%" }}
            showNavigator
            showOpenInCodeSandbox={false}
          />
        </div>
        <div
          className={`absolute inset-0 ${view === "code" ? "" : "pointer-events-none invisible"}`}
          inert={view !== "code"}
        >
          <CodePane />
        </div>
      </div>
    </SandpackProvider>
  );
};

export default AppSandbox;

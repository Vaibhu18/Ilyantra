"use client"
import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getProjectByProjectId, getProjectsByUserId, saveProjectFiles, streamGeneration } from "@/lib/apiCalls";
import { FALLBACK_MODEL, MODELS } from "@/lib/ai/models";

const GlobalContext = createContext();

const MODEL_KEY = "ilyantra:model-v2";
const MODEL_EVENT = "ilyantra:model-change";

let memoryModel = null;
const subscribeModel = (cb) => {
    window.addEventListener("storage", cb);
    window.addEventListener(MODEL_EVENT, cb);
    return () => {
        window.removeEventListener("storage", cb);
        window.removeEventListener(MODEL_EVENT, cb);
    };
};
const readModel = () => {
    if (memoryModel) return memoryModel;
    try {
        const saved = localStorage.getItem(MODEL_KEY);
        if (MODELS.some((m) => m.id === saved)) return saved;
    } catch {  }
    return FALLBACK_MODEL;
};
const serverModel = () => FALLBACK_MODEL;

export const GlobalProvider = ({ children }) => {
    const { data: session } = useSession();
    const router = useRouter();

    const [sideBar, setSideBar] = useState(false);
    const [authOpen, setAuthOpen] = useState(false);
    const [projects, setProjects] = useState([]);
    const [projectsLoaded, setProjectsLoaded] = useState(false);
    const [selectProject, setSelectProject] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [reply, setReply] = useState(null);
    const [live, setLive] = useState(null);
    const [filesVersion, setFilesVersion] = useState(0);
    const model = useSyncExternalStore(subscribeModel, readModel, serverModel);

    const abortRef = useRef(null);
    const busyRef = useRef(false);
    const targetRef = useRef(null);
    const selectRef = useRef(null);

    useEffect(() => {
        selectRef.current = selectProject;
    }, [selectProject]);

    const setModel = useCallback((id) => {
        if (!MODELS.some((m) => m.id === id)) return;
        memoryModel = id;
        try { localStorage.setItem(MODEL_KEY, id); } catch {  }
        window.dispatchEvent(new Event(MODEL_EVENT));
    }, []);

    const toggleSidebar = useCallback(() => setSideBar((v) => !v), []);
    const openAuth = useCallback(() => setAuthOpen(true), []);

    const requireLogin = useCallback(() => {
        toast.error("Please log in first", {
            id: "login-required",
            description: "Sign in, or try it as a guest, to start building.",
        });
        setAuthOpen(true);
    }, []);
    const closeAuth = useCallback(() => setAuthOpen(false), []);

    const userId = session?.user?.id;
    useEffect(() => {
        if (!userId) return;
        let cancelled = false;
        getProjectsByUserId().then((result) => {
            if (cancelled) return;
            if (result.success) setProjects(result.projects);
            setProjectsLoaded(true);
        });
        return () => { cancelled = true; };
    }, [userId]);
    const projectsLoading = !!userId && !projectsLoaded;

    const loadProject = useCallback(async (id) => {
        if (selectRef.current?._id === id) return;
        if (busyRef.current && targetRef.current === id) return; // being generated right now
        const result = await getProjectByProjectId(id);
        if (result.success) {
            setSelectProject(result.project);
            setFilesVersion((v) => v + 1);
        } else {
            if (result.status === 401) requireLogin();
            else toast.error(result.message || "Project not found");
            router.push("/");
        }
    }, [router, requireLogin]);

    const stopGeneration = useCallback(() => abortRef.current?.abort(), []);
    const clearReply = useCallback(() => setReply(null), []);

    const saveEditedFiles = useCallback(async (changed) => {
        const id = selectRef.current?._id;
        if (!id || !changed || !Object.keys(changed).length) return;
        setSelectProject((prev) => {
            if (!prev || prev._id !== id) return prev;
            const fileData = { ...prev.fileData };
            for (const [path, code] of Object.entries(changed)) if (fileData[path]) fileData[path] = { ...fileData[path], code };
            return { ...prev, fileData };
        });
        const result = await saveProjectFiles(id, changed);
        if (!result.success) toast.error(result.message || "Could not save your changes.");
    }, []);

    const editFlushRef = useRef(null);
    const registerEditFlush = useCallback((fn) => { editFlushRef.current = fn; }, []);

    const generate = useCallback(async (prompt, projectId = null) => {
        const text = prompt.trim();
        if (!text || busyRef.current) return false;
        busyRef.current = true;

        if (projectId) await editFlushRef.current?.().catch(() => {});
        setReply(null);

        const ctrl = new AbortController();
        abortRef.current = ctrl;
        targetRef.current = projectId;
        setIsLoading(true);
        setLive({ files: {}, order: [], current: null });

        const userMsg = { role: "user", content: text };
        const pending = { role: "model", content: "", pending: true };
        setSelectProject((prev) =>
            projectId && prev
                ? { ...prev, messages: [...prev.messages, userMsg, pending] }
                : { _id: null, title: "New project", messages: [userMsg, pending], fileData: {} }
        );
        const update = (fn) =>
            setSelectProject((prev) => (prev && (prev._id ?? null) === targetRef.current ? fn(prev) : prev));

        const liveRef = { files: {}, order: [], current: null };
        let timer = null;
        const flush = () => {
            timer = null;
            setLive({ files: { ...liveRef.files }, order: [...liveRef.order], current: liveRef.current });
        };
        const scheduleFlush = () => { if (!timer) timer = setTimeout(flush, 60); };

        let finished = false;
        let createdId = projectId;
        try {
            for await (const ev of streamGeneration({ prompt: text, projectId, model, signal: ctrl.signal })) {
                switch (ev.type) {
                    case "project":
                        createdId = ev.project._id;
                        if (ev.isNew) {
                            targetRef.current = ev.project._id;
                            setSelectProject((prev) => ({ ...prev, _id: ev.project._id, title: ev.project.title }));
                            setProjects((prev) => [ev.project, ...prev]);
                            router.push(`/project/${ev.project._id}`);
                        }
                        break;
                    case "reply":
                        finished = true;
                        setSelectProject(null);
                        setReply({ message: ev.message });
                        break;
                    case "title":
                        update((p) => ({ ...p, title: ev.value }));
                        break;
                    case "explanation":
                        update((p) => {
                            const messages = p.messages.slice();
                            const last = messages[messages.length - 1];
                            messages[messages.length - 1] = { ...last, content: last.content + ev.delta };
                            return { ...p, messages };
                        });
                        break;
                    case "file-start":
                        if (!liveRef.order.includes(ev.path)) liveRef.order.push(ev.path);
                        liveRef.files[ev.path] = "";
                        liveRef.current = ev.path;
                        scheduleFlush();
                        break;
                    case "file-delta":
                        liveRef.files[ev.path] = (liveRef.files[ev.path] || "") + ev.delta;
                        scheduleFlush();
                        break;
                    case "file-end":
                        liveRef.files[ev.path] = ev.code;
                        liveRef.current = null;
                        scheduleFlush();
                        break;
                    case "done":
                        finished = true;
                        update((p) => ({ ...p, ...ev.project, messages: ev.messages, fileData: ev.fileData }));
                        setFilesVersion((v) => v + 1);
                        setProjects((prev) => [
                            { _id: ev.project._id, title: ev.project.title, isPublic: ev.project.isPublic },
                            ...prev.filter((p) => p._id !== ev.project._id),
                        ]);
                        break;
                    case "error":
                        throw new Error(ev.message);
                    default:
                        break;
                }
            }
            if (!finished) throw new Error("The connection was interrupted. Please try again.");
            return true;
        } catch (error) {
            const aborted = ctrl.signal.aborted || error?.name === "AbortError";
            if (aborted) toast("Generation stopped");
            else if (error?.status === 401) requireLogin();
            else toast.error(error?.message || "Something went wrong. Please try again.");

            if (projectId) {
                update((p) => ({ ...p, messages: p.messages.slice(0, -2) }));
            } else {
                setSelectProject(null);
                if (createdId) {
                    setProjects((prev) => prev.filter((p) => p._id !== createdId));
                    router.push("/");
                }
            }
            return false;
        } finally {
            if (timer) clearTimeout(timer);
            busyRef.current = false;
            abortRef.current = null;
            setIsLoading(false);
            setLive(null);
        }
    }, [model, router, requireLogin]);

    return (
        <GlobalContext.Provider value={{
            sideBar,
            toggleSidebar,
            authOpen,
            openAuth,
            requireLogin,
            closeAuth,
            projects,
            setProjects,
            projectsLoading,
            selectProject,
            setSelectProject,
            loadProject,
            isLoading,
            live,
            filesVersion,
            model,
            setModel,
            generate,
            stopGeneration,
            reply,
            clearReply,
            saveEditedFiles,
            registerEditFlush,
        }}>
            {children}
        </GlobalContext.Provider>
    )
}

export const useGlobalContext = () => useContext(GlobalContext);

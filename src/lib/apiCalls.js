
async function post(url, body = {}) {
    try {
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        const data = await res.json().catch(() => ({}));
        return { ...data, success: res.ok && data.success !== false, status: res.status };
    } catch {
        return { success: false, message: "Network error. Check your connection.", status: 0 };
    }
}

export const createNewProject = (data) => post("/api/project/create", data);
export const updateProjectByProjectId = (projectId, newMessage, fileData) =>
    post("/api/project/update-project", { projectId, newMessage, fileData });
export const saveProjectFiles = (projectId, files) => post("/api/project/save-files", { projectId, files });
export const getProjectByProjectId = (projectId) => post("/api/project/get-project-projectId", { projectId });
export const getProjectsByUserId = () => post("/api/project/get-project-userId");
export const deleteProjectByProjectId = (projectId) => post("/api/project/delete-project", { projectId });
export const setProjectShared = (projectId, isPublic) => post("/api/project/share", { projectId, isPublic });
export const getSharedProject = (projectId) => post("/api/project/get-shared", { projectId });

export async function* streamGeneration({ prompt, projectId, model, signal }) {
    const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, projectId, model }),
        signal,
    });

    if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw Object.assign(new Error(data.message || "Request failed"), { status: res.status });
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let nl;
        while ((nl = buffer.indexOf("\n")) !== -1) {
            const line = buffer.slice(0, nl).trim();
            buffer = buffer.slice(nl + 1);
            if (line) yield JSON.parse(line);
        }
    }
    if (buffer.trim()) yield JSON.parse(buffer.trim());
}

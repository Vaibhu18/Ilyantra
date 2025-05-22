const { default: axios } = require("axios")

export const createNewProject = async (data) => {
    const result = await axios.post("/api/project/create", { ...data });
    return result
}

export const updateProjectByProjectId = async (projectId, newMessage, fileData) => {
    const result = await axios.post("/api/project/update-project", { projectId, newMessage, fileData });
    return result
}

export const getProjectByProjectId = async (projectId) => {
    const result = await axios.post("/api/project/get-project-projectId", { projectId });
    return result
}

export const getProjectsByUserId = async (userId) => {
    const result = await axios.post("/api/project/get-project-userId", { userId })
    return result;
}

export const deleteProjectByProjectId = async (projectId) => {
    const result = await axios.post("/api/project/delete-project", { projectId });
    return result;
}

export const getAiTextResponse = async (prompt) => {
    const result = await axios.post("/api/AI/generate-text", { prompt })
    return result;
}

export const getAiFilesResponse = async (prompt) => {
    const result = await axios.post("/api/AI/generate-files", { prompt })
    console.log(result)
    return result;
}
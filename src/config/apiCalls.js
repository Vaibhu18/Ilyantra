import axios from "axios";

export const createNewProject = async (data) => {
    const result = await axios.post("/api/project/create-project", { ...data })
    return result;
}

export const getUserByEmail = async (email) => {
    const result = await axios.post("/api/get-user", { email })
    return result;
}

export const getProjectByProjectId = async (projectId) => {
    const result = await axios.post("/api/project/get-project", { projectId })
    return result;
}

export const getAllProjectsByUserId = async (userId) => {
    const result = await axios.post("/api/project/get-projects", { userId })
    return result;
}

export const deleteProjectByProjectId = async (projectId) => {
    const result = await axios.post("/api/project/delete-project", { projectId })
    return result;
}

export const updateMessageByProjectId = async (projectId, newMessage) => {
    await axios.post("/api/project/update-project", { projectId, newMessage });
}

export const getAiTextResponse = async (prompt) => {
    const result = await axios.post("/api/AI/generate-text", { prompt })
    return result
}
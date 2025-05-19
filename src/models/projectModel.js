import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({

    // fileData: {
    //     type: Map,
    //     of: new mongoose.Schema({
    //         code: { type: String, required: true }
    //     }, { _id: false })
    // },

    fileData: {
        type: mongoose.Schema.Types.Mixed
    },
    messages: [
        {
            role: { type: String, required: true },
            content: { type: String, required: true }
        }
    ],
    title: {
        type: String,
        default: "New Chat"
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    }
})

const projectModel = mongoose.models.project || mongoose.model("project", projectSchema);
export default projectModel;
import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        fileData: {
            type: mongoose.Schema.Types.Mixed,
        },
        messages: [
            {
                role: { type: String, required: true },
                content: { type: String, required: true },
            },
        ],
        title: {
            type: String,
            default: "New Chat",
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
            index: true,
        },
        isPublic: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true, minimize: false }
);

const projectModel = mongoose.models.project || mongoose.model("project", projectSchema);
export default projectModel;

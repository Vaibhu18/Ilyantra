import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    picture: {
        type: String,
        required: true,
    },
    tokens: {
        type: Number,
        default: 50000,
    },
    isGuest: {
        type: Boolean,
        default: false,
    },
});

const userModel = mongoose.models.user || mongoose.model("user", userSchema);
export default userModel;

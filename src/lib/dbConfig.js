import mongoose from "mongoose";

const connection = {};

export const connectDB = async () => {
    if (connection.isConnected) {
        console.log("MongoDB is already connected");
        return;
    }

    try {
        const db = await mongoose.connect(process.env.MONGODB_URI);
        connection.isConnected = db.connections[0].readyState;
        console.log("MongoDB is connected...");
    } catch (error) {
        console.error("MongoDB connection error:", error.message);
        process.exit(1);
    }
}
import mongoose from "mongoose";

/**
 * Establishes a connection to the MongoDB database.
 * If the connection fails, it prints an error message
 * and exits the process with a status code of 1.
 */
const connectDB = async (): Promise<void> => {
  try {
    const mongoUri:String = process.env.MONGODB_URI||"";
    await mongoose.connect(mongoUri as string);
    console.log("✅ MongoDB connected");
  } catch (error) {
    console.error("❌ MongoDB connection failed", error);
    process.exit(1);
  }
};

export default connectDB;


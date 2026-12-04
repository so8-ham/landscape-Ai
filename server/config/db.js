import mongoose from "mongoose";

const READY_STATE_LABELS = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

/**
 * Connect to MongoDB Atlas using MONGO_URI or MONGOURL from environment variables.
 */
export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || process.env.MONGOURL;

  if (!mongoUri) {
    console.error(
      "Database connection failed: MONGO_URI / MONGOURL is not defined in .env"
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      `MongoDB connected: host=${conn.connection.host}, db=${conn.connection.name}`
    );

    mongoose.connection.on("error", (err) => {
      console.error(`MongoDB runtime error: ${err.message}`);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("MongoDB disconnected");
    });

    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Return safe database connection status for health-check responses.
 * Never exposes connection strings, usernames, or credentials.
 */
export const getDbStatus = () => {
  const readyState = mongoose.connection.readyState;

  return {
    connected: readyState === 1,
    readyState,
    status: READY_STATE_LABELS[readyState] || "unknown",
    database: readyState === 1 ? mongoose.connection.name : null,
  };
};

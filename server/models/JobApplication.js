import mongoose from "mongoose";

const jobApplicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobOpening",
      required: true,
    },
    jobTitle: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true },
    resumeUrl: { type: String, default: "", trim: true },
    coverLetter: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["NEW", "REVIEWED", "SHORTLISTED", "REJECTED"],
      default: "NEW",
      index: true,
    },
  },
  { timestamps: true }
);

const JobApplication = mongoose.model("JobApplication", jobApplicationSchema);

export default JobApplication;

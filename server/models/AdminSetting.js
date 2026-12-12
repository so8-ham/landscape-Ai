import mongoose from "mongoose";

const adminSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "GLOBAL_CONFIG",
    },

    maxFileSizeMb: {
      type: Number,
      min: 1,
      max: 50,
      default: () => Number(process.env.MAX_FILE_SIZE_MB) || 10,
    },

    allowRegistrations: {
      type: Boolean,
      default: true,
    },

    maintenanceNotice: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const AdminSetting = mongoose.model("AdminSetting", adminSettingSchema);

export default AdminSetting;

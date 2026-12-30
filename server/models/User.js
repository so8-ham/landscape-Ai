import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { ACCOUNT_TYPES, USER_ROLES } from "../utils/constants.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },

    phone: {
      type: String,
      trim: true,
      match: [/^[+]?[\d\s-]{10,15}$/, "Please enter a valid phone number"],
      default: null,
    },

    accountType: {
      type: String,
      enum: ACCOUNT_TYPES,
      default: "INDIVIDUAL",
      required: [true, "Account type is required"],
    },

    businessName: {
      type: String,
      trim: true,
      default: null,
    },

    role: {
      type: String,
      enum: USER_ROLES,
      default: "USER",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    analysisCredits: {
      type: Number,
      default: 0,
      min: 0,
    },

    emailOtpHash: {
      type: String,
      default: null,
      select: false,
    },

    emailOtpExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },

    resetPasswordOtpHash: {
      type: String,
      default: null,
      select: false,
    },

    resetPasswordOtpExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },

    resetPasswordAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ role: 1 });
userSchema.index({ accountType: 1 });

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    accountType: this.accountType,
    businessName: this.businessName,
    role: this.role,
    isVerified: this.isVerified,
    isActive: this.isActive,
    analysisCredits: this.analysisCredits ?? 0,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model("User", userSchema);

export default User;

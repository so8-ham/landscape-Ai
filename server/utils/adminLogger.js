import AdminActivityLog from "../models/AdminActivityLog.js";

/**
 * Record an administrative action safely without exposing passwords, tokens, or document text.
 */
export const logAdminAction = async ({
  adminId,
  actionType,
  targetType,
  targetId = null,
  outcome = "SUCCESS",
  reason = null,
  metadata = {},
  req = null,
}) => {
  try {
    if (!adminId) return null;

    return await AdminActivityLog.create({
      adminId,
      actionType,
      targetType,
      targetId: targetId ? String(targetId) : null,
      outcome,
      reason: reason ? String(reason).slice(0, 500) : null,
      metadata,
      ipAddress: req?.ip || null,
    });
  } catch (err) {
    console.warn(`Admin activity log warning: ${err.message}`);
    return null;
  }
};

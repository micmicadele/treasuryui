import { notificationEventApi } from "src/api/notificationApi";

/**
 * Reusable composable for sending notification events
 * @param {Object} options - Notification options
 * @param {Array} options.user_id - Array of user IDs who will receive the notification
 * @param {string} options.label - Notification label/message (optional - auto-generated from notification_type if not provided)
 * @param {string} options.operation - Operation type: "add" or "remove"
 * @param {string} options.notification_type - Type of notification (1, 2, etc.)
 * @returns {Promise} API response
 */
export const useNotificationUpdate = async (options) => {
  const {
    user_id,
    label,
    operation = "add",
    notification_type = "1",
    ...additionalData
  } = options;

  // Validate required fields
  if (!user_id || !Array.isArray(user_id) || user_id.length === 0) {
    throw new Error("user_id must be a non-empty array");
  }

  // Auto-generate label from notification_type if not provided
  const finalLabel = label || NOTIFICATION_LABELS_TYPES[notification_type];

  if (!finalLabel) {
    throw new Error(
      `No label provided and no default label found for notification_type: ${notification_type}`
    );
  }

  const notificationFormData = {
    user_id,
    label: finalLabel,
    operation,
    notification_type,
    ...additionalData, // Allow passing additional custom fields
  };

  try {
    const response = await notificationEventApi(notificationFormData);
    console.log("✅ Notification sent:", notificationFormData);
    return response;
  } catch (error) {
    console.error("❌ Failed to send notification:", error);
    throw error;
  }
};

// Preset notification types for convenience
export const NOTIFICATION_TYPES = {
  DEPOSIT_REQUEST: "1",
  PAYMENT_REQUEST: "2",
  // Add more types as needed
};

// Map notification types to their labels
export const NOTIFICATION_LABELS_TYPES = {
  1: "New Deposit Request",
  2: "New Payment Request",
  // Add more type-to-label mappings as needed
};

// Helper function for deposit notifications
export const notifyDepositRequest = async (
  users,
  operation = "add",
  additionalData = {}
) => {
  return useNotificationUpdate({
    user_id: users,
    operation,
    notification_type: NOTIFICATION_TYPES.DEPOSIT_REQUEST,
    ...additionalData,
  });
};

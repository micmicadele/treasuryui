import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "../auth-user/auth-store";

export const useNotificationStore = defineStore("notification-store", () => {
  const baseUrl = "notification";

  const { getSessionStorage } = useAuthStore();
  const current_user = getSessionStorage();

  const getNotifications = async () => {
    try {
      const response = await api.get(`${baseUrl}/${current_user.EmpId}`);
      return response.data;
    } catch (error) {
      // The API uses 400 for an empty notification list.
      if (
        error.response?.status === 400 &&
        error.response?.data?.message === "No Notification Found"
      ) {
        return [];
      }
      throw error;
    }
  };

  const getNotificationData = async (formData) => {
    const response = await api.post(`${baseUrl}`, formData);
    return response.data;
  };

  const getNotifDashboard = async (formData) => {
    const response = await api.post(`${baseUrl}/dashboard`, formData);
    return response.data;
  };

  const triggerNotificationEvent = (formData) => {
    return api.post(`event/${baseUrl}`, formData);
  };

  return {
    getNotifications,
    triggerNotificationEvent,
    getNotificationData,
    getNotifDashboard,
  };
});

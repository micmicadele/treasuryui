import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "../auth-user/auth-store";

export const useNotificationStore = defineStore("notification-store", () => {
  const baseUrl = "notification";

  const { getSessionStorage } = useAuthStore();
  const current_user = getSessionStorage();

  const getNotifications = async () => {
    const response = await api.get(`${baseUrl}/${current_user.EmpId}`);
    return response.data;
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

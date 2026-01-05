import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "../auth-user/auth-store";

export const useNotificationStore = defineStore("notification-store", () => {
  const baseUrl = "notifications";
  const { getSessionStorage } = useAuthStore();
  const current_user = getSessionStorage();

  const getNotifications = async () => {
    const response = await api.get(`${baseUrl}/${current_user.user_id}`);
    return response.data;
  };

  const newRequest = async (data) => {
    const response = await api.post(`${baseUrl}`, data);
    return response;
  };

  return {
    getNotifications,
    newRequest,
  };
});

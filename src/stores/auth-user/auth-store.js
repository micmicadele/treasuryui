import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { SessionStorage } from "quasar";
import { onMounted, ref } from "vue";

const storeName = "auth-user";

export const useAuthStore = defineStore(storeName, () => {
  const getUser = async (EmpId) => {
    const response = await api.get(`/user/${EmpId}`);

    SessionStorage.remove(storeName); //to clear the previous value of session storage
    if (response.status === 200) {
      SessionStorage.set(storeName, response.data);
      return response;
    }
    return response;
  };

  const getUserMenu = async (EmpId) => {
    const system = "treasury";
    const response = await api.get(`user/menu/${EmpId}/${system}`);
    // console.log(response.data);
    return response.data;
  };

  const getSessionStorage = () => {
    // Retrieve the value from session storage
    if (SessionStorage.getItem(storeName)) {
      const { user } = SessionStorage.getItem(storeName);
      return user;
    }
  };

  const isAuthenticated = () => {
    return SessionStorage.getItem(storeName) ? true : false;
  };

  return {
    getUser,
    getUserMenu,
    getSessionStorage,
    isAuthenticated,
  };
});

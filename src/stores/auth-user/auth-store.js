import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { SessionStorage } from "quasar";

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

  const getUserMenu = async (EmpId, system = "treasury") => {
    const response = await api.get(`user/menu/${EmpId}/${system}`);
    // console.log(response.data);
    return response.data;
  };

  const getSessionStorage = () => {
    // Retrieve the value from session storage
    if (SessionStorage.getItem(storeName)) {
      const { user } = SessionStorage.getItem(storeName);
      user.wname = user.last_name + ", " + user.first_name;
      return user;
    }
  };

  const isAuthenticated = () => {
    return SessionStorage.getItem(storeName) ? true : false;
  };

  const fetchBranchAccess = async () => {
    const EmpId = getSessionStorage()?.EmpId;

    const response = await api.get(`/user/branch-access/${EmpId}`);

    const { data } = response;

    if (data?.length > 0) {
      const result = data.map((branch) => ({
        value: branch.branch_code,
        label: branch.branch_location,
      }));

      return result;
    }

    return [];
  };

  return {
    getUser,
    getUserMenu,
    getSessionStorage,
    isAuthenticated,
    fetchBranchAccess,
  };
});

export default useAuthStore;

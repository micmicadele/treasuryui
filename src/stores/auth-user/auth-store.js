import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { SessionStorage } from "quasar";

const storeName = "auth-user-treasury";

export const useAuthStore = defineStore(storeName, () => {
  const getUser = async (EmpId) => {
    //fetch user info
    const response = await api.get(`/user/${EmpId}`);

    SessionStorage.remove(storeName); //to clear the previous value of session storage
    if (response.status === 200) {
      //save to sessionstorage for easy access of data in any component
      SessionStorage.set(storeName, response.data);
      return response;
    }
    return response;
  };

  const getUserMenu = async (EmpId, system = "treasury") => {
    const response = await api.get(`user/menu/${EmpId}/${system}`);
    // console.log(response.data);
    return response;
  };

  const getMenu = async (system = "treasury") => {
    const response = await api.get(`user/menu/${system}`);
    return response.data;
  };

  const getUAC = async (empid) => {
    const response = await api.post(`/menu/user`, {
      empid: empid,
      program: "treasury",
      company: "EGMPC",
    });

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((uac) => ({
        ...uac,
      }));

      return result;
    }
    return [];
  };

  const getBranchAccess = async (EmpId) => {
    const response = await api.get(`/user/branch-access/${EmpId}/treasury`);

    const { data } = response;
    if (data.length > 0) {
      const result = data.map((br) => ({
        branch_code: br.branch_code,
      }));
      return result;
    }
    return [];
  };

  const saveMenu = async (formData) => {
    const response = await api.post("/menu/user/save", formData);
    return response;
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

  const fetchBranchAccess = async (id = null) => {
    const EmpId = id ?? getSessionStorage()?.EmpId;

    if (!EmpId) return [];

    const response = await api.get(`/user/branch-access/${EmpId}/treasury`);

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
  const getBranchesForCompany = async (company) => {
    const response = await api.get(`/utilities/libraries/branches/${company}`);
    const { data } = response;
    if (data.length > 0) {
      const result = data.map((br) => ({
        ...br,
      }));
      return result;
    }
    return [];
  };
  const getCurrentUser = getSessionStorage();

  return {
    getUser,
    getUserMenu,
    getBranchesForCompany,
    getSessionStorage,
    isAuthenticated,
    fetchBranchAccess,
    saveMenu,
    getBranchAccess,
    getUAC,
    getCurrentUser,
    getMenu,
  };
});

export default useAuthStore;

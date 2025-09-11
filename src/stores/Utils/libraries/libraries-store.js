import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "src/stores/auth-user/auth-store";

const storeName = "libraries-store";

export const useLibrariesStore = defineStore(storeName, () => {
  const authStore = useAuthStore();

  const baseURL = "/utilities/libraries";
  const user = authStore.getSessionStorage();

  const fetchLibrary = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    switch (type) {
      case "accounts":
        route = `fetch-accounts/${formData?.brcode}`;
        break;
      case "employees":
        route = `fetch-employees`;
        break;
      case "taxpayers":
        route = `fetch-all-taxpayers`;
        break;
      case "taxpayer-details":
        route = `fetch-taxpayer-details/${formData?.tin}`;
        break;
      case "all-branches":
        route = `fetch-all-branches`;
        break;
      case "branches":
        route = `fetch-branches/${user?.EmpId}/ALL`;
        break;
      case "branch-details":
        route = `fetch-branch-details/${formData?.brcode}`;
        break;
      case "tax-payers":
        route = `fetch-tax-payers/search-${formData?.search}`;
        break;
    }

    const response = await api.get(`${baseURL}/${route}`);

    return response;
  };

  return { fetchLibrary };
});

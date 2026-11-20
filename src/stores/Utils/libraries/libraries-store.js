import { defineStore } from "pinia";
import { api, documentAPI } from "src/boot/axios";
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
      case "jv-accounts":
        return api.get(`accounts-payable/jv/accounts/${formData?.brcode}`, {
          params: { bookdate: formData?.bookdate || undefined },
        });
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

  const fetchDocumentTypes = async () => {
    const response = await documentAPI.get(`/document-types`);

    const { data } = response;

    if (data?.length > 0) {
      return data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));
    }

    return [];
  };

  const validateDocument = async (formData) => {
    const response = await documentAPI.post(`/classify`, formData);

    return response;
  };

  return { fetchLibrary, fetchDocumentTypes, validateDocument };
});

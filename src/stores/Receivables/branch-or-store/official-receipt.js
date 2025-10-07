import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "src/stores/auth-user/auth-store";

const storeName = "branch-or-store";

export const useBranchORStore = defineStore(storeName, () => {
  const authStore = useAuthStore();

  const baseURL = "/accounts-receivable/official-receipt";
  const user = authStore.getSessionStorage();

  const fetchData = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    formData.empid = user?.EmpId;

    switch (type) {
      case "or-for-edit":
        route = "utilities/fetch-branch-or-for-editing";
        break;
      case "or-details":
        route = "utilities/fetch-branch-or-details";
        break;
      case "branch-coa":
        route = "utilities/fetch-branch-accounts";
        break;
    }

    const response = await api.post(`${baseURL}/${route}`, formData);

    return response;
  };
  //
  const submitForm = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    formData.empid = user?.EmpId;

    switch (type) {
      case "save-or":
        route = "transactions/save-or-details-branch";
        break;
      case "cancel-or":
        route = "utilities/cancel-branch-or";
        break;
      case "disapprove-request":
        route = "utilities/disapprove-branch-request";
        break;
    }

    const response = await api.post(`${baseURL}/${route}`, formData);

    return response;
  };

  return { fetchData, submitForm };
});

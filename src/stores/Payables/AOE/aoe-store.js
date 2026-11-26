import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "src/stores/auth-user/auth-store";

const storeName = "aoe-store";

export const useAOEStore = defineStore(storeName, () => {
  const authStore = useAuthStore();

  const baseURL = "/accounts-payable/advances-to-oe";
  const user = authStore.getSessionStorage();

  const printReport = async (formData, type) => {
    if (type == "") {
      return;
    }

    //"working-paper"
    //"outstanding-balance"
    //"outstanding-balance-detailed"
    //"forwarded-balance-per-employee"

    const response = await api.post(
      `${baseURL}/printing-forms/${type}`,
      formData,
      { responseType: "blob", headers: { Accept: "application/pdf" } }
    );

    const { data } = response;
    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    return url;
  };

  const fetchData = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    formData.empid = user?.EmpId;

    switch (type) {
      case "":
        route = "";
        break;
    }

    const response = await api.post(`${baseURL}/${route}`, formData);

    return response;
  };

  const submitForm = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    formData.empid = user?.EmpId;

    switch (type) {
      case "":
        route = "";
        break;
    }

    const response = await api.post(`${baseURL}/${route}`, formData);

    return response;
  };

  return { printReport, fetchData, submitForm };
});

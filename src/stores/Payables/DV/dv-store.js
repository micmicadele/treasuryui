import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "src/stores/auth-user/auth-store";

const storeName = "dv-store";

export const useDVStore = defineStore(storeName, () => {
  const authStore = useAuthStore();

  const baseURL = "/accounts-payable/disbursement-voucher";
  const user = authStore.getSessionStorage();

  const printReport = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    switch (type) {
      case "dv":
        route = "dv-print";
        break;
      case "dv-detail":
        route = "dv-detailed-print";
        break;
      case "2307":
        route = "2307-print";
        break;
    }

    const response = await api.post(`${baseURL}/reports/${route}`, formData, {
      responseType: "blob",
      headers: {
        Accept: "application/pdf",
      },
    });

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
      case "dv":
        route = "fetch-dv";
        break;
      case "dv-detail":
        route = "fetch-dv-details";
        break;
      case "cfp":
        route = "fetch-cfp";
        break;
      case "tax-compute":
        route = "auto-compute-tax";
        break;
    }

    const response = await api.post(
      `${baseURL}/transactions/${route}`,
      formData
    );

    return response;
  };

  const submitForm = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    formData.empid = user?.EmpId;

    switch (type) {
      case "save-dv":
        route = "save-dv";
        break;
      case "save-cfp":
        route = "update-cfp";
        break;
      case "cancel-dv":
        route = "cancel-dv";
        break;
    }

    const response = await api.post(
      `${baseURL}/transactions/${route}`,
      formData
    );

    return response;
  };

  return { printReport, fetchData, submitForm };
});

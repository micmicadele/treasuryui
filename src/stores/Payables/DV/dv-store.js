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
        route = "reports/dv-print";
        break;
      case "dv-detail":
        route = "reports/dv-detailed-print";
        break;
      case "2307":
        route = "reports/2307-print";
        break;
    }

    const response = await api.post(`${baseURL}/${route}`, formData, {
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
        route = "transactions/fetch-dv";
        break;
      case "fetch-dv-details":
        route = "utilities/fetch-complete-dv-details";
        break;
      case "dv-form":
        route = "utilities/pre-form";
        break;
      case "dv-detail":
        route = "transactions/fetch-dv-details";
        break;
      case "cfp":
        route = "transactions/fetch-cfp";
        break;
      case "tax-compute":
        route = "transactions/auto-compute-tax";
        break;
      // fetch dv form pre-filled
      case "dv-form":
        route = "transactions/fetch-dv-form";
        break;
      // pro forma
      case "suppliers":
        route = "utilities/fetch-util-suppliers";
        break;
      case "var":
        route = "utilities/fetch-var";
        break;
      case "util-proforma-entries":
        route = "transactions/fetch-pro-forma-entries";
        break;
      case "util-fetch-cfp":
        route = "transactions/fetch-info-from-cfp";
        break;
      case "util-fetch-consolidated":
        route = "utilities/fetch-consolidation-details";
        break;
      case "checking-accounts":
        route = "utilities/fetch-checking-accounts";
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
      case "save-dv":
        route = "transactions/save-dv";
        break;
      case "save-util-dv":
        route = "transactions/save-util-dv";
        break;
      case "save-cfp":
        route = "transactions/update-cfp";
        break;
      case "cancel-dv":
        route = "transactions/cancel-dv";
        break;
      case "save-various-payee":
        route = "transactions/save-various-payees";
        break;
      case "save-account-details":
        route = "transactions/save-detailed-accounts";
        break;
      case "fetch-reference":
        route = "utilities/fetch-reference";
        break;
      case "fetch-reference-details":
        route = "utilities/fetch-reference-details";
        break;
      case "save-attached-documents":
        route = "utilities/save-attached-documents";
        break;
    }

    const response = await api.post(`${baseURL}/${route}`, formData);

    return response;
  };

  return { printReport, fetchData, submitForm };
});

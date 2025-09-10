import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "dv-store";

export const useDVStore = defineStore(storeName, () => {
  const printReport = async (formData, type) => {
    let route = "";

    if (route == "") {
      return;
    }

    switch (type) {
      case "dv":
        report = "dv-print";
        break;
      case "dv-detail":
        report = "dv-detailed-print";
        break;
      case "2307":
        report = "2307-print";
        break;
    }

    const response = await api.post(
      `/accounts-payable/disbursement-voucher/reports/${route}`,
      formData,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

  const fetchData = async (formData, type) => {
    let route = "";

    if (route == "") {
      return;
    }

    switch (type) {
      case "dv":
        report = "fetch-dv";
        break;
      case "dv-detail":
        report = "fetch-dv-details";
        break;
    }

    const response = await api.post(
      `/accounts-payable/disbursement-voucher/transactions/${route}`,
      formData
    );

    return response;
  };

  const submitForm = async (formData, type) => {
    let route = "";

    if (route == "") {
      return;
    }

    switch (type) {
      case "save-dv":
        report = "save-dv";
        break;
    }

    const response = await api.post(
      `/accounts-payable/disbursement-voucher/transactions/${route}`,
      formData
    );

    return response;
  };

  return { printReport, fetchData, submitForm };
});

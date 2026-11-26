import { defineStore } from "pinia";
import { api } from "src/boot/axios";

export const useADLStore = defineStore("adlStore", () => {
  const extractData = async (formData) => {
    const res = api.post(
      `accounts-payable/account-detail-listing/extract-data`,
      formData
    );

    return res;
  };

  const printData = async (formData) => {
    const { data } = await api.post(
      `accounts-payable/account-detail-listing/extract-data`,
      formData,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    return url;
  };
  return {
    extractData,
    printData,
  };
});

export default useADLStore;

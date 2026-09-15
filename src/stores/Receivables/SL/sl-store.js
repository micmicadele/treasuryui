import { defineStore } from "pinia";
import { api } from "src/boot/axios";

export const useSLStore = defineStore("slStore", () => {
  const printData = async (formData) => {
    const { data } = await api.post(
      `accounts-receivable/subsidiary-ledger/extract-data`,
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
    printData,
  };
});

export default useSLStore;

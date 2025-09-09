import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { useNotify } from "src/hooks/useNotify";

const storeName = "pcv-store";

export const usePCVStore = defineStore(storeName, () => {
  const notify = useNotify();
  const baseUrl = "/debit-credit-memo";

  const saveBalance = async (formData) => {
    try {
      const response = await api.post(`${baseUrl}/save-balance`, formData);
      return response.data;
    } catch (error) {
      console.log("Error saving balance: " + error);
      notify.showNotify("negative", "Error saving balance");
    }
  };

  const getAdvances = async () => {
    try {
      const response = await api.get(`${baseUrl}/advances`);
      return response.data;
    } catch (error) {
      console.log("Error fetching advances: " + error);
      notify.showNotify("negative", "Error fetching advances");
    }
  };

  return {
    saveBalance,
    getAdvances,
  };
});

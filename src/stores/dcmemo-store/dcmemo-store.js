import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { useNotify } from "src/hooks/useNotify";

const storeName = "dcmemo-store";

export const useDCMemoStore = defineStore(storeName, () => {
  const notify = useNotify();
  const baseUrl = "/debit-credit-memo";

  const handleApiError = (error, defaultMessage = "An error occurred.") => {
    const message =
      error?.response?.data?.message || error?.message || defaultMessage;
    console.log(message);
    notify.showNotify("negative", message);
    return;
  };

  const saveBalance = async (formData) => {
    try {
      const response = await api.post(`${baseUrl}/save-balance`, formData);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error saving balance");
    }
  };

  const getAdvances = async () => {
    try {
      const response = await api.get(`${baseUrl}/advances`);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error fetching advances");
    }
  };

  const getPreviousSignatory = async () => {
    try {
      const response = await api.get(`${baseUrl}/previous-signatory`);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error fetching previous signatory");
    }
  };

  return {
    saveBalance,
    getAdvances,
    getPreviousSignatory,
  };
});

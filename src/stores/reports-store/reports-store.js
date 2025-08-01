import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "report-store";

export const useReportStore = defineStore(storeName, () => {
  const getBranches = async (id) => {
    try {
      const response = await api.get(`/user/branch-access/${id}`);
      return response.data;
    } catch (error) {
      return [];
    }
  };
  return { getBranches };
});

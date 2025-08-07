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

  const fetchAllData = async () => {
    try {
      const response = await api.post(`/treasury/alldata/`);
      if (response.data.length > 0) {
        const reuslt = response.data.map((bank, index) => ({
          No: ++index,
          ...bank,
        }));

        return reuslt;
      }
    } catch (error) {
      return [];
    }
  };

  const newRfv = async (brCode) => {
    try {
      console.log("brCode");

      const response = await api.post(`/treasury/newrfv/${brCode}`);
      return response.data;
    } catch (error) {
      return [];
    }
  };
  const printRfv = async (rfvNum, brCode) => {
    try {
      const response = await api.post(
        `/treasury/printrfv/${rfvNum}/${brCode}`,
        {},
        { responseType: "blob" }
      );

      return new Blob([response.data], { type: "application/pdf" });
    } catch (error) {
      console.error("Print error:", error);
    }
  };

  return { getBranches, newRfv, printRfv, fetchAllData };
});

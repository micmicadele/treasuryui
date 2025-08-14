import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "pcv-store";

export const usePCVStore = defineStore(storeName, () => {
  const getAllPCV = async (month, year) => {
    try {
      const response = await api.get(
        `/accounts-payable/petty-cash-voucher/month-${month}/year-${year}`
      );
      const { data } = response;

      const result = data.map((pcv, index) => ({
        No: ++index,
        ...pcv,
      }));
      return result;
    } catch (error) {
      console.log("Error fetching PCV: " + error);
      return [];
    }
  };

  // get library of branches

  // rpcf meaning?
  const printRPCF = async (id) => {
    try {
      const response = await api.get(`/user/branch-access/${id}`);
      return response;
    } catch (error) {
      console.log("Error printing RPCF: " + error);
      return error;
    }
  };

  const printPCV = async (id) => {
    try {
      const response = await api.get(`/user/branch-access/${id}`);
      return response;
    } catch (error) {
      console.log("Error printing PCV: " + error);
      return error;
    }
  };

  return {
    getAllPCV,
    printPCV,
    printRPCF,
  };
});

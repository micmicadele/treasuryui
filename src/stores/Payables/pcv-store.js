import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "pcv-store";

export const usePCVStore = defineStore(storeName, () => {
  const baseUrl = "/accounts-payable/petty-cash-voucher";

  const getAllPCV = async (month, year) => {
    try {
      const response = await api.get(`${baseUrl}/month-${month}/year-${year}`);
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
      const response = await api.get(`${baseUrl}/user/branch-access/${id}`);
      return response;
    } catch (error) {
      console.log("Error printing RPCF: " + error);
      return error;
    }
  };

  const printPCV = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/branch-access/brcode-${brcode}`
      );
      return response;
    } catch (error) {
      console.log("Error printing PCV: " + error);
      return error;
    }
  };

  const getPreviousSignatory = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/previous-signatory/brcode-${brcode}`
      );
      return response.data;
    } catch (error) {
      console.log("Error printing PCV: " + error);
      return error;
    }
  };

  const getTaxPayers = async (filter, search) => {
    const response = await api.get(
      `${baseUrl}/utilities/tax-payers/filter-by-${filter}/search-${search}`
    );
    return response.data;
  };

  return {
    getAllPCV,
    printPCV,
    printRPCF,
    getTaxPayers,
    getPreviousSignatory,
  };
});

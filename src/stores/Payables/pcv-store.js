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
      console.log("Error fetching previous signatory of PCV: " + error);
      return error;
    }
  };

  const getTaxPayers = async (filter, search) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/tax-payers/filter-by-${filter}/search-${search}`
      );
      const { tax_payers, atc_codes } = response.data;
      console.log(tax_payers, atc_codes);
      return { tax_payers, atc_codes };
    } catch (error) {
      console.log("Error fetching tax payers: " + error);
      return { tax_payers: [], atc_codes: [] };
    }
  };

  const getPCV = async (brcode) => {
    const response = await api.get(
      `${baseUrl}/utilities/get-pcv/brcode-${brcode}`
    );
    const { data } = response;

    if (data) {
      const result = data.map((item) => ({
        custom_value:
          item.pcvnum +
          "|" +
          item.pcvdate +
          "|" +
          item.payee +
          "|" +
          (item.pcvamount > 0 ? item.pcvamount : 0),
        ...item,
      }));

      return result;
    }
    return [];
  };

  const getUserBranches = async (empid) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/branches/empid-${empid}`
      );
      return response.data;
    } catch (error) {
      console.log("Error fetching user branch: " + error);
      return error;
    }
  };

  const getPCVNumber = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/transactions/pcv-number/brcode-${brcode}`
      );
      return response.data.pcvnumber;
    } catch (error) {
      console.log("Error fetching PCV number: " + error);
      return error;
    }
  };

  const getOtherCOA = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/other-coa/brcode-${brcode}`
      );
      return response.data;
    } catch (error) {
      console.log("Error fetching other COA: " + error);
      return error;
    }
  };

  const getRate = async (taxcode, tin) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/rate/taxcode-${taxcode}/tin-${tin}`
      );
      return response.data;
    } catch (error) {
      console.log("Error fetching rate: " + error);
      return error;
    }
  };

  const getATC = async (tin) => {
    try {
      const response = await api.get(`${baseUrl}/utilities/atc/tin-${tin}`);
      console.log("store", response);
      return response.data;
    } catch (error) {
      console.log("Error fetching ATC: " + error);
      return error;
    }
  };

  return {
    getRate,
    getATC,
    getOtherCOA,
    getPCVNumber,
    getUserBranches,
    getPCV,
    getAllPCV,
    printPCV,
    printRPCF,
    getTaxPayers,
    getPreviousSignatory,
  };
});

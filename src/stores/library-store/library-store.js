import { defineStore } from "pinia";
import { api } from "src/boot/axios";

export const useLibraryStore = defineStore("library-store", () => {
  const baseUrl = "utilities/libraries";

  const getEmployees = async () => {
    const response = await api.get(`${baseUrl}/all-employees`);
    return response.data;
  };

  const getCOA = async () => {
    const response = await api.get(`${baseUrl}/all-coa`);
    const { data } = response;

    if (data) {
      const result = data.map((coa) => ({
        AccountName: `${coa.acctcode}  |  ${coa.acctname}`,
        ...coa,
      }));
      return result;
    }
    return [];
  };

  const getTaxPayers = async () => {
    const { data } = await api.get(`${baseUrl}/fetch-all-taxpayers`);
    return data;
  };

  const getBranches = async () => {
    const response = await api.get(`${baseUrl}/all-branch`);
    if (response.status === 200) {
      return response.data;
    }
    return [];
  };

  const getBranchDetails = async (brcode) => {
    const { data } = await api.get(`${baseUrl}/find-branch/${brcode}`);
    return data;
  };

  const getPayTo = async () => {
    const { data } = await api.get(`${baseUrl}/all-payto`);
    return data;
  };

  return {
    getEmployees,
    getBranches,
    getBranchDetails,
    getCOA,
    getPayTo,
    getTaxPayers,
  };
});

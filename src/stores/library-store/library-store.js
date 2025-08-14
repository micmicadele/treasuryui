import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { checkData } from "src/hooks/useDataManipulation";

export const useLibraryStore = defineStore("library-store", () => {
  const baseUrl = "utilities/libraries";

  const getEmployees = async () => {
    const response = await api.get(`${baseUrl}/all-employees`);
    return response.data;
  };

  const getCOA = async () => {
    const response = await api.get(`${baseUrl}/all-coa`);
    return response.data;
  };

  const getBranches = async () => {
    const response = await api.get(`${baseUrl}/all-branch`);
    if (response.status === 200) {
      return response.data;
    }
    return [];
  };

  return { getEmployees, getBranches,getCOA };

});

import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { checkData } from "src/hooks/useDateManipulation";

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

  return { getEmployees, getCOA };
});

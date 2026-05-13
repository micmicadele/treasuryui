import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { formatData } from "src/hooks/DataFormatter";

export const useJVStore = defineStore("jvStore", () => {
  const { FullDate } = formatData();

  const fetchAlljvData = async (formdata) => {
    try {
      const { data } = await api.get(`accounts-payable/jv/alljv`, {
        params: formdata,
      });

      if (data.length <= 0) return [];

      return data.map((info) => {
        return {
          jvnumber: info.jvnumber,
          brcode: info.brcode,
          jvdate: info.jvdate,
          particulars: info.particulars,
          branchLocation: info.branchLocation,
        };
      });
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const getBranches = async (id) => {
    try {
      const response = await api.get(`/user/branch-access/${id}`);
      return response.data;
    } catch (error) {
      return [];
    }
  };

  return {
    fetchAlljvData,
    getBranches,
  };
});

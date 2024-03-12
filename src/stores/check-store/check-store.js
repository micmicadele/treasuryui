import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { onMounted, ref } from "vue";

const storeName = "check-store";

export const useCheckStore = defineStore(storeName, () => {
  const getCheck = async (id) => {
    const response = await api.get(`check/${id}`);
    if (response.status === 200) {
      return response.data;
    }
    return [];
  };
  const getChecks = async (id) => {
    const response = await api.get(`check/account/${id}`);
    if (response.status === 200) {
      const result = response.data.map((data, index) => ({
        No: ++index,
        ...data,
      }));
      return result;
    }
    return [];
  };

  const updateCheck = async (id) => {
    const response = await api.put(`check/${id}`);
    return response;
  };

  const getDisbursement = async (id) => {
    const response = await api.get(`check/disbursement/${id}`);
    if (response.status === 200) {
      const result = response.data.map((check, index) => ({
        No: ++index,
        ...check,
        // checkamount: parseFloat(check.checkamount).toLocaleString(),
        checkamount: check.checkamount,
      }));
      // console.log("result");
      return result;
    }
    return [];
  };

  return { getCheck, getDisbursement, updateCheck, getChecks };
});

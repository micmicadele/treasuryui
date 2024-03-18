import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { onMounted, ref } from "vue";

const storeName = "check-store";

export const useCheckStore = defineStore(storeName, () => {
  const getCheck = async (id) => {
    try {
      const response = await api.get(`check/${id}`);
      if (response.status === 200) {
        return response.data;
      }
    } catch (error) {
      return [];
    }
  };
  const getChecks = async (id) => {
    try {
      const response = await api.get(`check/account/${id}`);
      if (response.status === 200) {
        const result = response.data.map((data, index) => ({
          No: ++index,
          ...data,
        }));
        return result;
      }
    } catch (error) {
      return [];
    }
  };

  const updateCheck = async (id, status) => {
    const response = await api.put(`check/${id}/${status}`);
    return response;
  };

  const getDisbursement = async (id) => {
    try {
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
    } catch (error) {
      return [];
    }
  };

  const getTransferChecks = async (formData) => {
    try {
      const response = await api.post(`check/transfer`, formData);
      console.log(response);
      if (response.status === 200) {
        const result = response.data.map((check, index) => ({
          No: ++index,
          ...check,
          checkamount: check.checkamount,
        }));
        // console.log("result");
        return result;
      }
      return [];
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getFundReceipt = async (id, brcode) => {
    try {
      const response = await api.get(`check/receipt/${id}/${brcode}`);
      if (response.status === 200) {
        console.log(response);

        const result = response.data.map((check, index) => ({
          No: ++index,
          ...check,
          // checkamount: parseFloat(check.checkamount).toLocaleString(),
          checkamount: check.checkamount,
        }));
        // console.log("result");
        return result;
      }
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  return {
    getCheck,
    getDisbursement,
    updateCheck,
    getChecks,
    getTransferChecks,
    getFundReceipt,
  };
});

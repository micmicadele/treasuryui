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
  const getChecks = async (id, brcode) => {
    try {
      const response = await api.get(`check/account/${id}/${brcode}`);
      console.log(response);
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
    console.log(response.data);
    return response;
  };

  const getDisbursement = async (id, brcode) => {
    try {
      const response = await api.get(`check/disbursement/${id}/${brcode}`);
      if (response.status === 200) {
        const result = response.data.map((check, index) => ({
          No: ++index,
          ...check,
          // checkamount: parseFloat(check.checkamount).toLocaleString(),
          checkamount: check.checkamount,
        }));
        console.log(result);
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
        console.log("result");
        return result;
      }
      return [];
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getFundReceipt = async (formData) => {
    try {
      const response = await api.post(`check/receipt`, formData);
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

  const storeFundTransfer = async (formData) => {
    const response = await api.post(`check/storetransfer`, formData);
    return response;
  };

  const updateFunds = async (formData) => {
    const response = await api.put(`check/updatefunds`, formData);
    return response;
  };

  const getCheckReceiver = async (formData) => {
    const response = await api.post(`check/receiver`, formData);
    return response;
  };

  return {
    getCheck,
    getDisbursement,
    updateCheck,
    getChecks,
    getTransferChecks,
    getFundReceipt,
    storeFundTransfer,
    updateFunds,
    getCheckReceiver,
  };
});

//

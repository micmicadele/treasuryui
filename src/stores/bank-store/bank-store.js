import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { onMounted, ref } from "vue";

const storeName = "bank-store";

export const useBankProfilingStore = defineStore(storeName, () => {
  const getBanks = async () => {
    try {
      const response = await api.get(`profiling/bank`);
      if (response.status === 200) {
        if (response.data.length > 0) {
          const reuslt = response.data.map((bank, index) => ({
            No: ++index,
            ...bank,
          }));

          return reuslt;
        }
      }
    } catch (error) {
      return [];
    }
  };

  const getBank = async (id) => {
    const response = await api.get(`profiling/bank/${id}`);
    if (response.status === 200) {
      return response.data;
    }
    return [];
  };

  const storeBank = async (formData) => {
    const response = await api.post(`profiling/bank`, formData);
    return response;
  };

  const updateBank = async (formData, id) => {
    const response = await api.put(`profiling/bank/${id}`, formData);
    return response;
  };

  const storeBankAccount = async (formData) => {
    const response = await api.post(`bank`, formData);
    return response;
  };

  const updateBankAccount = async (formData, id) => {
    const response = await api.put(`bank/${id}`, formData);
    return response;
  };

  const updateBankStatus = async (formData, id) => {
    const response = await api.put(`bank/status/${id}`, formData);
    return response;
  };

  const getBankAccounts = async () => {
    try {
      const response = await api.get(`bank`);
      console.log(response);

      if (response.status === 200) {
        let banks = [];
        let inactive = [];
        if (response.data.banks.length > 0) {
          banks = response.data.banks.map((bank, index) => ({
            No: ++index,
            bank_name: bank.bankname,
            bank_branch: bank.bankbranch,
            ...bank,
            BrCode: bank.brcode?.trim(),
          }));
        }

        if (response.data.inactive.length > 0) {
          inactive = response.data.inactive.map((bank, index) => ({
            No: ++index,
            bank_name: bank.bankname,
            bank_branch: bank.bankbranch,
            ...bank,
            BrCode: bank.brcode?.trim(),
          }));
        }

        return { banks, inactive };

        const result = response.data.map((bank, index) => ({
          No: ++index,
          bank_name: bank.bankname,
          bank_branch: bank.bankbranch,
          ...bank,
          BrCode: bank.brcode?.trim(),
        }));
        console.log(result);
        return result;
      }
    } catch (error) {
      return [];
    }
  };

  const getBankAccount = async (id) => {
    const response = await api.get(`bank/${id}`);
    if (response.status === 200) {
      return response.data;
    }
    return [];
  };

  const getBranch = async () => {
    const response = await api.get(`branch`);

    if (response.status === 200) {
      const result = response.data.map((data) => ({
        ...data,
        BrCode: data.BrCode,
      }));
      console.log(result);
      return result;
    }
    return [];
  };

  const getAccounts = async (id) => {
    const response = await api.get(`deposit/account/${id}`);

    if (response.status === 200) {
      console.log(response.data);
      return response.data;
    }
    return [];
  };

  return {
    getBanks,
    getBank,
    storeBank,
    updateBank,
    storeBankAccount,
    updateBankAccount,
    getBankAccounts,
    getBankAccount,
    getBranch,
    getAccounts,
    updateBankStatus,
  };
});

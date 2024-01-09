import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { onMounted, ref } from "vue";

const storeName = "deposit-store";

export const useDepositStore = defineStore(storeName, () => {
  const getDeposits = async () => {
    try {
      const response = await api.get(`deposit`);
      if (response.status === 200) {
        const result = response.data.map((deposit, index) => ({
          No: ++index,
          ...deposit,
        }));

        return result;
      }
    } catch (error) {
      return [];
    }
  };

  const getDeposit = async (id) => {
    const response = await api.get(`deposit/${id}`);
    if (response.status === 200) {
      return response.data;
    }
    return [];
  };

  const storeDeposit = async (formData) => {
    const response = await api.post(`deposit`, formData);
    return response;
  };

  const updateDeposit = async (formData, id) => {
    const response = await api.put(`deposit/${id}`, formData);
    return response;
  };

  const getReports = async () => {
    try {
      const response = await api.get(`dashboard/report`);

      if (response.status === 200) {
        const result = response.data.map((report, index) => ({
          No: ++index,

          ...report,
        }));
        console.log(result);
        return result;
      }
    } catch (error) {
      return [];
    }
  };

  return { getDeposits, storeDeposit, getDeposit, updateDeposit, getReports };
});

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
      console.log(response);
      // return;
      if (response.status === 200) {
        // Map the response data to an array of promises
        const resultPromises = response.data.map(async (report, index) => ({
          No: ++index,
          // totalDisbursement: await getDisbursementSum(report.AcctNum),
          // totalDisbursement: 0,
          alert_dv: 0,
          alert_intransit: 0,
          alert_received: 0,

          ...report,
          Daily: report.Daily,
        }));

        // Wait for all promises to resolve using Promise.all()
        const result = await Promise.all(resultPromises);

        // Log the result
        console.log("Processed data:", result);

        // Return the result
        return result;

        console.log(result);
        return result;
      }
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getDisbursementSum = async (id) => {
    const response = await api.get(`check/sum/disbursement/${id}`);
    if (response.status === 200) {
      const result = response.data.map((check, index) => ({
        totalDisbursement: check.Total,
      }));

      return parseFloat(result[0].totalDisbursement).toLocaleString();
    }
    return 0.0;
  };

  return { getDeposits, storeDeposit, getDeposit, updateDeposit, getReports };
});

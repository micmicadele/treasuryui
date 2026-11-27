import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { onMounted, ref } from "vue";

const storeName = "check-store";

export const useCheckStore = defineStore(storeName, () => {
  const newFundReceipts = ref([]);
  const newDisbursements = ref([]);
  const newReleasedChecks = ref([]);

  const usePrint = async (data) => {
    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    return window.open(url, "_blank", "width=1250,height=500,top=100,left=150");
  };

  const printColumn = async (formdata) => {
    try {
      const { data } = await api.post("check/print", formdata, {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      });
      return usePrint(data);
    } catch (e) {
      console.error(e);
    }
  };

  const printBankAccount = async (formdata) => {
    try {
      const { data } = await api.post("check/print/all", formdata, {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      });
      return usePrint(data);
    } catch (e) {
      console.error(e);
    }
  };

  const setNewRecords = (status, data) => {
    switch (status) {
      case 5:
        newFundReceipts.value.unshift(data);
        break;
      case 2:
        newDisbursements.value.unshift(data);
        break;
      case 1:
        newReleasedChecks.value.unshift(data);
        break;
      default:
        break;
    }

    console.log(newFundReceipts.value);
  };

  const clearNewRecords = (type) => {
    switch (type) {
      case "fundReceipts":
        newFundReceipts.value = [];
        break;

      case "disbursement":
        newDisbursements.value = [];
        break;

      case "releasedChecks":
        newReleasedChecks.value = [];
        break;
      default:
        break;
    }
  };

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

  const getChecks = async (id, brcode, dateFrom = null, dateTo = null) => {
    try {
      let url = `check/account/${id}/${brcode}`;
      if (dateFrom && dateTo) {
        url += `?date_from=${dateFrom}&date_to=${dateTo}`;
      }
      const response = await api.get(url);
      console.log(response);
      if (response.status === 200) {
        const result = response.data.map((data, index) => ({
          No: ++index,
          newRecord: false,
          ...data,
        }));
        return result;
      }
    } catch (error) {
      return [];
    }
  };

  const getReleasedChecks = async (id, brcode, dateFrom = null, dateTo = null) => {
    try {
      let url = `check/released/${id}/${brcode}`;
      if (dateFrom && dateTo) {
        url += `?date_from=${dateFrom}&date_to=${dateTo}`;
      }
      const response = await api.get(url);
      console.log(response);
      console.log(newReleasedChecks.value);

      if (response.status === 200) {
        const result = response.data.map((check, index) => {
          // Check if there's a matching record in newReleasedChecks
          const isNewRecord = newReleasedChecks.value.some(
            (item) =>
              item.checknumber == check.checknumber &&
              item.brcode == check.brcode
          );

          return {
            No: ++index,
            newRecord: isNewRecord,
            ...check,
          };
        });
        return result;
      }
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const updateCheck = async (id, status, brcode, accountcode) => {
    const response = await api.put(`check/${id}/${status}`);

    if (response.status === 200) {
    }

    console.log(response.data);
    return response;
  };
  const updateForReleaseChecks = async (formData) => {
    const response = await api.post(`check/forrelease`, formData);
    console.log(response.data);
    if (response.status === 200) {
      return response;
    }
  };

  const getDisbursement = async (id, brcode, dateFrom = null, dateTo = null) => {
    try {
      let url = `check/disbursement/${id}/${brcode}`;
      if (dateFrom && dateTo) {
        url += `?date_from=${dateFrom}&date_to=${dateTo}`;
      }
      const response = await api.get(url);
      console.log(newDisbursements.value);

      if (response.status === 200) {
        const result = response.data.map((check, index) => {
          // Check if there's a matching record in newDisbursements
          const isNewRecord = newDisbursements.value.some(
            (item) =>
              item.checknumber == check.checknumber &&
              item.brcode == check.brcode
          );

          return {
            No: index + 1,
            ...check,
            newRecord: isNewRecord, // mark true if match found
            checkamount: check.checkamount,
          };
        });

        console.log(result);
        return result;
      }

      return [];
    } catch (error) {
      console.error("Error fetching disbursement:", error);
      return [];
    }
  };

  const getTransferChecks = async (formData, dateFrom = null, dateTo = null) => {
    try {
      const payload = { ...formData };
      if (dateFrom && dateTo) {
        payload.date_from = dateFrom;
        payload.date_to = dateTo;
      }
      const response = await api.post(`check/transfer`, payload);
      console.log(response);
      if (response.status === 200) {
        const result = response.data.map((check, index) => ({
          No: ++index,
          ...check,
          checkamount: check.checkamount,
          newRecord: false,
        }));
        console.log(result);
        return result;
      }
      return [];
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getFundReceipt = async (formData, dateFrom = null, dateTo = null) => {
    try {
      const payload = { ...formData };
      if (dateFrom && dateTo) {
        payload.date_from = dateFrom;
        payload.date_to = dateTo;
      }
      const response = await api.post(`check/receipt`, payload);
      if (response.status === 200) {
        console.log(newFundReceipts.value);

        const result = response.data.map((check, index) => {
          // Check if there's a matching record in newDisbursements
          const isNewRecord = newFundReceipts.value.some(
            (item) =>
              item.checknumber == check.checknumber &&
              item.brcode == check.brcode
          );

          return {
            No: ++index,
            ...check,
            // checkamount: parseFloat(check.checkamount).toLocaleString(),
            newRecord: isNewRecord, // mark true if match found
            checkamount: check.checkamount,
            particulars: check.particulars,
          };
        });
        console.log(result);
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
    updateForReleaseChecks,
    getChecks,
    getReleasedChecks,
    getTransferChecks,
    getFundReceipt,
    storeFundTransfer,
    updateFunds,
    getCheckReceiver,
    newFundReceipts,
    newReleasedChecks,
    newDisbursements,
    setNewRecords,
    clearNewRecords,
    printColumn,
    printBankAccount,
  };
});

//

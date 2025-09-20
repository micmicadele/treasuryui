import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "official-receipt-store";

const useOfficialReceiptStore = defineStore(storeName, () => {
  const getCOA = async (BrCode) => {
    const response = await api.get(
      `/accounts-receivable/official-receipt/utilities/get-coa-list/${BrCode}`
    );

    const { data } = response;

    if (data?.length > 0) {
      const result = data.map((coa) => ({
        value: coa.acctcode,
        label: coa.acctname,
      }));

      return result;
    }

    return [];
  };

  const getReferenceDetails = async (formData) => {
    const response = await api.post(
      "/accounts-receivable/official-receipt/utilities/fetch-reference",
      formData
    );

    return response;
  };

  const getORNumber = async (BrCode) => {
    const response = await api.get(
      `/accounts-receivable/official-receipt/utilities/get-or-series/${BrCode}`
    );

    return response;
  };

  const getORDetails = async (formData) => {
    const response = await api.post(
      "/accounts-receivable/official-receipt/transactions/get-details",
      formData
    );

    const { data } = response;

    if (data?.length > 0) {
      return data;
    }

    return [];
  };

  const cancelOfficialReceipt = async (formData) => {
    const response = await api.post(
      "/accounts-receivable/official-receipt/utilities/cancel-or",
      formData
    );

    return response;
  };

  const printOfficialReceipt = async (formData) => {
    const response = await api.post(
      `/accounts-receivable/official-receipt/transactions/print-or`,
      formData,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

  const getORSeriesOfBranches = async (EmpId) => {
    const response = await api.get(
      `/accounts-receivable/official-receipt/utilities/get-all-series/${EmpId}`
    );

    const { data } = response;

    if (data?.length > 0) {
      return data;
    }

    return [];
  };

  const saveNewORSeries = async (formData) => {
    const response = await api.post(
      "/accounts-receivable/official-receipt/utilities/save-or-series",
      formData
    );

    return response;
  };

  const saveOfficialReceipt = async (formData) => {
    const response = await api.post(
      "/accounts-receivable/official-receipt/transactions/save-details",
      formData
    );

    return response;
  };

  return {
    getORDetails,
    cancelOfficialReceipt,
    printOfficialReceipt,
    getORNumber,
    getReferenceDetails,
    getCOA,
    getORSeriesOfBranches,
    saveNewORSeries,
    saveOfficialReceipt,
  };
});

export default useOfficialReceiptStore;

import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import {
  PRINT_PDF_MIME_TYPE,
  PRINT_PDF_REQUEST_CONFIG,
} from "src/constants/printDefaults";
import { formatData } from "src/hooks/DataFormatter";
import { ref } from "vue";

const JV_PRINT_ENDPOINTS = {
  main: "jv-print",
  ar: "jvar-print",
  detail: "jvdetail-print",
  transfer: "jvdvtransfer-print",
  transferSummary: "jvdvtransfersummary-print",
};

export const useJVStore = defineStore("jvStore", () => {
  const { FullDate } = formatData();
  const baseURL = "accounts-payable/jv";

  const formdata = ref({});
  const entryRows = ref([]);

  const fetchAlljvData = async (formdata) => {
    try {
      const { data } = await api.get(`${baseURL}/alljv`, {
        params: formdata,
      });

      const rows = Array.isArray(data) ? data : data?.data ?? [];

      if (rows.length <= 0) return [];

      return rows.map((info) => {
        return {
          jvnumber: info.jvnumber,
          brcode: info.brcode ?? info.branch_code ?? info.BrCode,
          jvdate: info.jvdate,
          particulars: info.particulars,
          branchLocation: info.branchLocation,
          posted: info.posted,
          cancelled: info.cancelled,
        };
      });
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const extractRrf = async (formdata) => {
    const { data } = await api.post(`${baseURL}/extract-rrf`, formdata);
    return data;
  };

  const reverseJv = async (formdata) => {
    const { data } = await api.post(`${baseURL}/reverse-jv`, formdata);
    return data;
  };

  const transferExpense = async (formdata) => {
    const { data } = await api.post(`${baseURL}/transfer-expense`, formdata);
    return data;
  };

  const takeUpSharing = async (formdata) => {
    const { data } = await api.post(`${baseURL}/take-up-sharing`, formdata);
    return data;
  };

  const takeUpExpense = async (formdata) => {
    const { data } = await api.post(`${baseURL}/take-up-expense`, formdata);
    return data;
  };

  const printJvReport = async (formdata, endpoint) => {
    const { data } = await api.post(
      `${baseURL}/reports/${endpoint}`,
      formdata,
      PRINT_PDF_REQUEST_CONFIG
    );

    const blob = new Blob([data], { type: PRINT_PDF_MIME_TYPE });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

  const printJV = async (formdata) =>
    printJvReport(formdata, JV_PRINT_ENDPOINTS.main);

  const printJvAr = async (formdata) =>
    printJvReport(formdata, JV_PRINT_ENDPOINTS.ar);

  const printJvDetail = async (formdata) =>
    printJvReport(formdata, JV_PRINT_ENDPOINTS.detail);

  const printJvDvTransfer = async (formdata) =>
    printJvReport(formdata, JV_PRINT_ENDPOINTS.transfer);

  const printJvDvTransferSummary = async (formdata) =>
    printJvReport(formdata, JV_PRINT_ENDPOINTS.transferSummary);

  const getBranches = async (id) => {
    try {
      const response = await api.get(`/user/branch-access/${id}`);
      return response.data;
    } catch (error) {
      return [];
    }
  };

  const saveJV = async (formData) => {
    try {
      const response = await api.post(`${baseURL}/save`, formData);
      return response.data;
    } catch (error) {
      console.error("Error saving JV:", error);
      throw error;
    }
  };

  const postJV = async (formData) => {
    const response = await api.post(`${baseURL}/postjv`, formData);
    return response;
  };

  const unpostJV = async (formData) => {
    const response = await api.post(`${baseURL}/unpost`, formData);
    return response;
  };

  const deleteJV = async (formData) => {
    const response = await api.post(`${baseURL}/delete`, formData);
    return response;
  };

  const cancelJV = async (formData) => {
    const response = await api.post(`${baseURL}/cancel`, formData);
    return response;
  };

  const fetchJvData = async (brcode, jvnumber) => {
    try {
      const response = await api.post(`${baseURL}/fetch/${brcode}/${jvnumber}`);

      return response.data;
    } catch (error) {
      console.error("Failed to fetch JV data:", error);

      throw error;
    }
  };

  const updateJv = async (brcode, jvnumber, formData) => {
    try {
      const response = await api.put(
        `${baseURL}/update/${brcode}/${jvnumber}`,
        formData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating JV:", error);
      console.log(error.response?.data);

      throw error;
    }
  };

  const getDVPreview = async (formData) => {
    const response = await api.post(`${baseURL}/dv-preview`, formData);

    return response.data;
  };

  const getBanks = async (brcode) => {
    const { data } = await api.get(`${baseURL}/bank-accounts/${brcode}`);

    return data.map((item) => ({
      label: `${item.bank} - ${item.acctnum}`,
      value: item.bank,
      bank: item.bank,
      acctnum: item.acctnum,
    }));
  };

  const saveJvDetail = async (payload) => {
    try {
      const response = await api.post(`${baseURL}/save/detail`, payload);

      return response.data;
    } catch (error) {
      throw error;
    }
  };

  // const getContracts = async (brcode) => {
  //   try {
  //     const { data } = await api.post(`${baseURL}/contract/${brcode}`);

  //     return data?.data ?? [];
  //   } catch (error) {
  //     console.error("Failed to fetch contracts:", error);
  //     return [];
  //   }
  // };

  const saveJvDvAr = async (payload) => {
    try {
      const response = await api.post(`${baseURL}/save/jvdvar`, payload);

      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const searchTaxPayers = async (search) => {
    const { data } = await api.get(
      `utilities/libraries/fetch-tax-payers/search-${search}`
    );
    console.log("Store Data:", data);
    return data;
  };

  const checkCutOffPosted = async (payload) => {
    try {
      const { data } = await api.post(`${baseURL}/check-cutoff`, payload);
      return data;
    } catch (error) {
      return (
        error.response?.data ?? {
          success: false,
          message: "Unable to validate JV Number.",
        }
      );
    }
  };

  const checkJvExists = async (payload) => {
    try {
      const { data } = await api.post(`${baseURL}/check-jv-exists`, payload);

      return data;
    } catch (error) {
      return (
        error.response?.data || {
          success: false,
          message: "Unable to validate JV Number.",
        }
      );
    }
  };

  const getDefaultSignatories = async (brcode) => {
    console.log("Sending brcode:", brcode);

    const response = await api.get(`${baseURL}/default-signatories/${brcode}`);

    console.log("Response:", response.data);

    return response.data;
  };

  const saveDefaultSignatories = async (formData) => {
    const response = await api.post(`${baseURL}/default-signatories`, formData);

    return response.data;
  };

  return {
    fetchAlljvData,
    extractRrf,
    reverseJv,
    transferExpense,
    takeUpSharing,
    takeUpExpense,
    printJV,
    printJvAr,
    printJvDetail,
    printJvDvTransfer,
    printJvDvTransferSummary,
    getBranches,
    saveJV,
    postJV,
    unpostJV,
    deleteJV,
    cancelJV,
    fetchJvData,
    updateJv,
    getDVPreview,
    formdata,
    entryRows,
    getBanks,
    saveJvDetail,
    // getContracts,
    saveJvDvAr,
    searchTaxPayers,
    checkCutOffPosted,
    checkJvExists,
    getDefaultSignatories,
    saveDefaultSignatories,
  };
});

import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { useAuthStore } from "src/stores/auth-user/auth-store";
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

export const JV_APPROVAL_ACTIONS = {
  DELETE: "Delete",
  UNPOST: "Unpost",
};

export const useJVStore = defineStore("jvStore", () => {
  const { FullDate } = formatData();
  const authStore = useAuthStore();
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
          temporaryjv: info.temporaryjv,
          status: info.status,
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
      const response = await api.get(`/user/branch-access/${id}/treasury`);
      return response.data;
    } catch (error) {
      return [];
    }
  };

  const saveJV = async (formData) => {
    try {
      const response = await api.post(`${baseURL}/save`, { ...formData, empid: authStore.getSessionStorage()?.EmpId });
      return response.data;
    } catch (error) {
      console.error("Error saving JV:", error);
      throw error;
    }
  };

  const postJV = async (formData) => {
    const response = await api.post(`${baseURL}/postjv`, { ...formData, empid: authStore.getSessionStorage()?.EmpId });
    return response;
  };

  const unpostJV = async (formData) => {
    const response = await api.post(`${baseURL}/unpost`, { ...formData, empid: authStore.getSessionStorage()?.EmpId });
    return response;
  };

  // Delete JV uses the cancellation flow for voiding JV transactions.

  const cancelJV = async (formData) => {
    const response = await api.post(`${baseURL}/cancel`, { ...formData, empid: authStore.getSessionStorage()?.EmpId });
    return response;
  };

  const createApprovalRequest = async (formData) => {
    const response = await api.post(`${baseURL}/approval-requests`, { ...formData, empid: authStore.getSessionStorage()?.EmpId });
    return response;
  };

  const fetchApprovalRequests = async (formData = {}) => {
    const { data } = await api.get(`${baseURL}/approval-requests`, {
      params: formData,
    });

    const rows = Array.isArray(data) ? data : data?.data ?? [];

    return rows.map((info, index) => ({
      No: index + 1,
      id: info.id ?? info.request_id ?? info.uid,
      brcode: info.brcode ?? info.branch_code ?? info.BrCode,
      branch: info.branch ?? info.branchLocation ?? info.BrLoc,
      jvnumber: info.jvnumber ?? info.jv_no ?? info.jvnum,
      requested_by:
        info.requested_by_name ??
        info.requestedByName ??
        info.requested_by_display ??
        info.requested_by ??
        info.requestedBy,
      requested_by_id:
        info.requested_by_id ?? info.requested_by_empid ?? info.empid,
      reason: info.reason ?? info.request_reason ?? "",
      requested_action:
        info.requested_action ?? info.action ?? info.action_type ?? "",
      status: String(info.status ?? "pending").toLowerCase(),
      requested_at:
        info.requested_at ?? info.created_at ?? info.request_date ?? "",
      raw: info,
    }));
  };

  const approveApprovalRequest = async (id, formData) => {
    const response = await api.post(
      `${baseURL}/approval-requests/${id}/approve`,
      { ...formData, empid: authStore.getSessionStorage()?.EmpId }
    );
    return response;
  };

  const disapproveApprovalRequest = async (id, formData) => {
    const response = await api.post(
      `${baseURL}/approval-requests/${id}/disapprove`,
      { ...formData, empid: authStore.getSessionStorage()?.EmpId }
    );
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

  const fetchJvBodyDetails = async (payload) => {
    const { data } = await api.post(`${baseURL}/fetch-detail`, payload);

    return data;
  };

  const fetchCompleteJvDetails = async (payload) => {
    const { data } = await api.post(
      `${baseURL}/fetch-complete-jv-details`,
      payload
    );

    return data;
  };

  const fetchJvArDetails = async (payload) => {
    const { data } = await api.post(`${baseURL}/fetch-ar-detail`, payload);

    return data;
  };

  const fetchCompleteJvArDetails = async (payload) => {
    const { data } = await api.post(
      `${baseURL}/fetch-complete-jv-ar-details`,
      payload
    );

    return data;
  };

  const updateJv = async (brcode, jvnumber, formData) => {
    try {
      const response = await api.put(
        `${baseURL}/update/${brcode}/${jvnumber}`,
        { ...formData, empid: authStore.getSessionStorage()?.EmpId }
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
      const response = await api.post(`${baseURL}/save/detail`, { ...payload, empid: authStore.getSessionStorage()?.EmpId });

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
      const response = await api.post(`${baseURL}/save/jvdvar`, { ...payload, empid: authStore.getSessionStorage()?.EmpId });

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
    const response = await api.post(`${baseURL}/default-signatories`, { ...formData, empid: authStore.getSessionStorage()?.EmpId });

    return response.data;
  };

  const getArea = async (brcode, bookcode) => {
    try {
      const response = await api.get(`${baseURL}/area/${brcode}`, {
        params: { bookcode },
      });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch area:", error);
      return null;
    }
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
    cancelJV,
    createApprovalRequest,
    fetchApprovalRequests,
    approveApprovalRequest,
    disapproveApprovalRequest,
    fetchJvData,
    fetchJvBodyDetails,
    fetchCompleteJvDetails,
    fetchJvArDetails,
    fetchCompleteJvArDetails,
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
    getArea,
  };
});

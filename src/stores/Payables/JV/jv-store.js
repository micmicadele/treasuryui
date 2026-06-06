import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { formatData } from "src/hooks/DataFormatter";

export const useJVStore = defineStore("jvStore", () => {
  const { FullDate } = formatData();
  const baseURL = "accounts-payable/jv";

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

  const printJV = async (formdata) => {
    const { data } = await api.post(`${baseURL}/reports/jv-print`, formdata, {
      responseType: "blob",
      headers: {
        Accept: "application/pdf",
      },
    });

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

  const printJvAr = async (formdata) => {
    const { data } = await api.post(`${baseURL}/reports/jvar-print`, formdata, {
      responseType: "blob",
      headers: {
        Accept: "application/pdf",
      },
    });

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

  const printJvDetail = async (formdata) => {
    const { data } = await api.post(
      `${baseURL}/reports/jvdetail-print`,
      formdata,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

  const printJvDvTransfer = async (formdata) => {
    const { data } = await api.post(
      `${baseURL}/reports/jvdvtransfer-print`,
      formdata,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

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

  // const deleteJv = async (formData) => {
  //   const response = await api.post(`${baseURL}/delete`, formData);
  //   return response;
  // };

  const cancelJV = async (formData) => {
    const response = await api.post(`${baseURL}/cancel`, formData);
    return response;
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
    getBranches,
    saveJV,
    postJV,
    unpostJV,
    // deleteJv,
    cancelJV,
  };
});

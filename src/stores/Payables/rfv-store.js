import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useNotify } from "src/hooks/useNotify";

const storeName = "report-store";

export const useReportStore = defineStore(storeName, () => {
  const latestRfvNum = async (brcode) => {
    try {
      const response = await api.post(`/treasury/latestRFV/${brcode}`);
      return response.data;
    } catch (error) {
      console.log(error);
      return "";
    }
  };

  const notify = useNotify();
  const handleApiError = (error, defaultMessage = "An error occurred.") => {
    const message = error?.response?.data?.message || error || defaultMessage;

    notify.showNotify("warning", message, 100);
    return;
  };

  const getBranches = async (id) => {
    try {
      const response = await api.get(`/user/branch-access/${id}/treasury`);
      return response.data;
    } catch (error) {
      return [];
    }
  };
  const replenishRFV = async (brcode) => {
    try {
      const response = await api.post(`/treasury/replenish/${brcode}`);
      return response.data;
    } catch (error) {
      return [];
    }
  };
  const searchRFV = async (empid, rfvnum) => {
    try {
      const response = await api.post(`/treasury/search/${empid}/${rfvnum}`);
      console.log(response);

      if (response.data && response.data.length > 0) {
        return response.data.map((item, index) => ({
          ...item,
          No: index + 1,
        }));
      }

      return [];
    } catch (error) {
      console.error("Search RFV API error:", error);
      return [];
    }
  };

  const fetchAllData = async (empid, brCode, dateFrom, dateTo) => {
    try {
      const response = await api.post(`/treasury/alldata/`, {
        brCode: brCode || null,
        dateFrom: dateFrom || null,
        dateTo: dateTo || null,
        empid: empid || null,
      });

      if (response.data.length > 0) {
        return response.data.map((bank, index) => ({
          No: ++index,
          ...bank,
        }));
      }
      return [];
    } catch (error) {
      console.error("Error fetching data:", error);
      return [];
    }
  };

  const newRfv = async (brCode) => {
    try {
      const response = await api.post(`/treasury/newrfv/${brCode}`);
      return response.data;
    } catch (error) {
      return [];
    }
  };
  const printRfv = async (rfvNum, brCode) => {
    try {
      const { data } = await api.post(
        `/treasury/printrfv/${rfvNum}/${brCode}`,
        {},
        {
          responseType: "blob",
          headers: {
            Accept: "application/pdf",
          },
        }
      );

      const blob = new Blob([data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank_rfv", "width=1250,height=500,top=100,left=150");
    } catch (error) {
      console.error("Print error:", error);
    }
  };

  const print2307 = async (rfvNum, brCode) => {
    try {
      const { data } = await api.post(
        `/treasury/2307-print`,
        { rfvnum: rfvNum, brcode: brCode },
        {
          responseType: "blob",
          headers: {
            Accept: "application/pdf",
          },
        }
      );

      const blob = new Blob([data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank_2307", "width=1250,height=500,top=100,left=150");
    } catch (error) {
      console.error("Print error:", error);
    }
  };

  const updateVat = async (rfvNumber, vatVal) => {
    try {
      const response = await api.post(`/treasury/updateVat`, {
        rfvnum: rfvNumber,
        vatable: vatVal,
      });
      return response.data;
    } catch (error) {
      console.log("Error updating VAT:", error);
    }
  };
  const getSignatories = async (brCode) => {
    try {
      const response = await api.post(`/treasury/getSignatories/${brCode}`);
      return response;
    } catch (error) {
      console.log(error);
    }
  };
  const getBankDetails = async (brCode) => {
    try {
      const response = await api.post(`/treasury/getBankDetails/${brCode}`);
      return response.data;
    } catch (error) {
      console.log(error);
    }
  };
  const getPayTo = async () => {
    try {
      const response = await api.post(`/treasury/getPayTo`);
      return response.data;
    } catch (error) {
      console.log(error);
    }
  };
  const getCheckNumber = async (bankName, brcode) => {
    try {
      const response = await api.post(`/treasury/getCheckNumber`, {
        bankName: bankName,
        brCode: brcode,
      });
      return response.data;
    } catch (error) {
      return respo.data;
    }
  };
  const getAccountDetials = async () => {
    try {
      const response = await api.get(`/treasury/getAccountCode`);
      return response.data;
    } catch (error) {
      console.log(error);
    }
  };
  const save = async (formData) => {
    const response = await api.post(`/treasury/save`, formData);
    return response;
  };

  const fetchRowData = async (formData) => {
    const user = useAuthStore().getSessionStorage();
    try {
      const response = await api.post(`/treasury/fetchRowData`, { ...formData, editorEmpId: String(user?.EmpId ?? "").trim() || undefined });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  };
  const updateRFV = async (formData) => {
    const user = useAuthStore().getSessionStorage();
    const response = await api.post(`/treasury/updateRFV`, { ...formData, editorEmpId: String(user?.EmpId ?? "").trim() || undefined });
    return response;
  };

  const fetchAccount = async (formData) => {
    try {
      const response = await api.post(
        `/treasury/fetchAccountDetails`,
        formData
      );
      return response.data;
    } catch (error) {
      console.log(error);
    }
  };

  const handleRFV = async (formData) => {
    try {
      const { data } = await api.post(`/treasury/handleRFV`, formData);

      if (Array.isArray(data) && data.length > 0) {
        const rrf = data[0];

        const rrfData = {
          branch_code: formData.brcode,
          type: formData.type,
          rrf_number: rrf.rrfNum,
          ...(formData.type === "VIEW" && { refno: rrf.refno }),
        };

        const pdfResponse = await api.post(`/treasury/printrrf`, rrfData, {
          responseType: "blob",
          headers: { Accept: "application/pdf" },
        });

        const blob = new Blob([pdfResponse.data], {
          type: "application/pdf",
        });
        const url = window.URL.createObjectURL(blob);

        window.open(url, "_blank", "width=1250,height=500,top=100,left=150");
      }

      return data;
    } catch (error) {
      handleApiError(error, formData.type, formData.type);
    }
  };

  const printRRF = async (formData) => {
    const pdfResponse = await api.post(`/treasury/printrrf`, formData, {
      responseType: "blob",
      headers: { Accept: "application/pdf" },
    });

    const blob = new Blob([pdfResponse.data], {
      type: "application/pdf",
    });
    const url = window.URL.createObjectURL(blob);

    window.open(url, "_blank", "width=1250,height=500,top=100,left=150");
  };

  const cancelCheck = async (formData) => {
    try {
      const response = await api.post(`/treasury/cancelCheck`, formData);

      return response;
    } catch (error) {
      handleApiError(error);
    }
  };

  const printCheck = async (formData) => {
    try {
      const { data } = await api.post(`/treasury/printCheck`, formData, {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      });
      const blob = new Blob([data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank", "width=1250,height=500,top=100,left=150");
    } catch (error) {
      handleApiError(error);
    }
  };

  const releaseCheck = async (formData) => {
    try {
      const response = await api.post(`/treasury/releaseCheck`, formData);

      if (response.data.message && response.status === 200) {
        await printCheck(formData);
      }

      return response;
    } catch (error) {
      // handleApiError(error);
    }
  };
  const getCheckOptions = async (formData) => {
    try {
      const response = await api.post(`/treasury/CheckOptions`, formData);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  };
  const newCheck = async (formData) => {
    try {
      const response = await api.post(`/treasury/newCheck`, formData);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  };
  return {
    searchRFV,
    print2307,
    getAccountDetials,
    getBranches,
    newRfv,
    printRfv,
    fetchAllData,
    updateVat,
    getSignatories,
    getBankDetails,
    getPayTo,
    getCheckNumber,
    save,
    fetchRowData,
    updateRFV,
    latestRfvNum,
    replenishRFV,
    fetchAccount,
    handleRFV,
    cancelCheck,
    printCheck,
    releaseCheck,
    newCheck,
    getCheckOptions,
    printRRF,
  };
});

import { defineStore } from "pinia";
import { api } from "src/boot/axios";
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

    notify.showNotify("warning", message);
    return;
  };

  const getBranches = async (id) => {
    try {
      const response = await api.get(`/user/branch-access/${id}`);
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
      console.log(rfvnum);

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
    console.log(brCode, dateFrom, dateTo);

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
      console.log("brCode");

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
      window.open(url, "_blank", "width=1250,height=500,top=100,left=150");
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
    console.log(brCode);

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
      console.log(bankName);

      const response = await api.post(`/treasury/getCheckNumber`, {
        bankName: bankName,
        brCode: brcode,
      });
      return response.data;
    } catch (error) {
      console.log(error);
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
    try {
      const response = await api.post(`/treasury/save`, formData);
      return response.data;
    } catch (error) {
      console.log(error);
    }
  };

  const fetchRowData = async (formData) => {
    try {
      const response = await api.post(`/treasury/fetchRowData`, formData);
      return response.data;
    } catch (error) {
      console.log(error);
    }
  };
  const updateRFV = async (formData) => {
    try {
      const response = await api.post(`/treasury/updateRFV`, formData);
      return response.data;
    } catch (error) {
      console.log(error);
    }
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
        for (const rrf of data) {
          try {
            const rrfData = {
              rrf_number: rrf.rrfNum,
              refno: rrf.refno,
              branch_code: formData.brcode,
            };
            console.log(rrfData);

            const pdfResponse = await api.post(`/treasury/printrrf`, rrfData, {
              responseType: "blob",
              headers: { Accept: "application/pdf" },
            });

            const blob = new Blob([pdfResponse.data], {
              type: "application/pdf",
            });
            const url = window.URL.createObjectURL(blob);
            window.open(
              url,
              "_blank",
              "width=1250,height=500,top=100,left=150"
            );
          } catch (pdfError) {
            console.error(`Error opening PDF for RRF ${rrf.rrfNum}:`, pdfError);
          }
        }
      }

      return data;
    } catch (error) {
      handleApiError(error, formData.type, formData.type);
    }
  };

  return {
    searchRFV,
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
  };
});

import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { useNotify } from "src/hooks/useNotify";

const storeName = "pcv-store";

export const usePCVStore = defineStore(storeName, () => {
  const notify = useNotify();
  const baseUrl = "/accounts-payable/petty-cash-voucher";

  const handleApiError = (error, defaultMessage = "An error occurred.") => {
    const message =
      error?.response?.data?.message || error?.message || defaultMessage;
    console.log(message);
    notify.showNotify("negative", message);
    return;
  };

  const getPCVByBranchMonthYear = async (brcode, month, year) => {
    try {
      const response = await api.get(
        `${baseUrl}/brcode-${brcode}/month-${month}/year-${year}`
      );
      const { data } = response;

      const result = data.map((pcv, index) => ({
        No: ++index,
        ...pcv,
      }));
      return result;
    } catch (error) {
      handleApiError(error, "Error fetching PCV by branch, month, and year.");
      return [];
    }
  };

  const getCurrentDayPCV = async () => {
    try {
      const response = await api.get(`${baseUrl}/`);
      const { data } = response;

      const result = data.map((pcv, index) => ({
        No: ++index,
        ...pcv,
      }));
      return result;
    } catch (error) {
      handleApiError(error, "Error fetching PCV");
      return [];
    }
  };

  const pcvFilter = async (formData) => {
    try {
      const response = await api.post(`${baseUrl}/filter-dashboard`, formData);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error filtering PCV");
    }
  };

  const getPCVNumber = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/transactions/pcv-number/brcode-${brcode}`
      );
      return response.data.pcvnumber;
    } catch (error) {
      handleApiError(error, "Error fetching PCV number");
    }
  };

  const storePCV = async (formData) => {
    try {
      const response = await api.post(`${baseUrl}/transactions/save`, formData);
      return response;
    } catch (error) {
      handleApiError(error, "Error storing PCV");
    }
  };

  const editPCV = async (brcode, id) => {
    try {
      const response = await api.get(
        `${baseUrl}/transactions/edit/brcode-${brcode}/pcvnum-${id}`
      );
      return response;
    } catch (error) {
      handleApiError(error, "Error editing PCV");
    }
  };

  const updatePCV = async (formData, brcode, id) => {
    try {
      const response = await api.patch(
        `${baseUrl}/transactions/update/brcode-${brcode}/pcvnum-${id}`,
        formData
      );
      return response;
    } catch (error) {
      handleApiError(error, "Error updating PCV");
    }
  };

  const getPreviousSignatory = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/previous-signatory/brcode-${brcode}`
      );
      return response.data;
    } catch (error) {
      handleApiError(error, "Error fetching previous signatory of PCV");
    }
  };

  const getTaxPayers = async (filter, search) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/tax-payers/filter-by-${filter}/search-${search}`
      );
      const { tax_payers, atc_codes } = response.data;

      return { tax_payers, atc_codes };
    } catch (error) {
      handleApiError(error, "Error fetching tax payers");
      return { tax_payers: [], atc_codes: [] };
    }
  };

  const getOtherCOA = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/other-coa/brcode-${brcode}`
      );
      return response.data;
    } catch (error) {
      handleApiError(error, "Error fetching other COA");
    }
  };

  const getRate = async (taxcode, tin) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/rate/taxcode-${taxcode}/tin-${tin}`
      );
      console.log("fetch rate", response);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error fetching rate");
    }
  };

  const getATC = async (tin) => {
    try {
      const response = await api.get(`${baseUrl}/utilities/atc/tin-${tin}`);
      console.log("fetch atc", response);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error fetching ATC");
    }
  };

  const posting = async (type, formData) => {
    const url = {
      // POST RRF, ref: PCV_POST_HO.PHP AND PCV_POST2.PHP
      "post-2": `${baseUrl}/transactions/post-2`,
      "post-ho": `${baseUrl}/transactions/post-ho`,
      // PRE POST, ref: PCV_Post.php and PCV_Post1.php
      "pre-post1": `${baseUrl}/transactions/pre-post1`,
    };

    try {
      const response = await api.post(`${url[type]}`, formData);
      return response;
    } catch (error) {
      handleApiError(error, "Error posting");
    }
  };

  const printing = async (type, formData) => {
    let new_base = `${baseUrl}/transactions/${type}`;

    // const url = {
    //   // PRINT PCV, ref: PCV_PRINT.PHP
    //   "print-pcv": `${new_base}/brcode-${formData.brcode}/pcvnum-${formData.pcvnum}`,
    //   // PRE-POST, ref: PCV_Post.php and PCV_Post1.php
    //   "pre-print1": `${new_base}/brcode-${formData.brcode}/empid-${formData.EmpId}/pcv-numbers:${formData.pcvnumbers}`,
    //   // POST RRF, ref: PCV_POST_HO.PHP AND PCV_POST2.PHP
    //   "print-2": `${new_base}/brcode-${formData.brcode}/rrfnumber-${formData.rrfnum}`,
    //   "print-ho": `${new_base}/brcode-${formData.brcode}/rrfnumber-${formData.rrfnum}/dvnumber-${formData.dvnumber}`,
    //   // PRINT RRF, ref: PCV_PRINT3.PHP
    //   "print-3": `${new_base}/brcode-${formData.brcode}/rrfnumber-${formData.rrfnumber}`,
    // };

    try {
      const { data } = await api.post(`${new_base}`, formData, {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      });

      const blob = new Blob([data], { type: "application/pdf" });
      const res_url = window.URL.createObjectURL(blob);
      window.open(
        res_url,
        `post-rrf-and-printing|${type}`,
        "status=1,toolbar=1,menubar=1"
      );
    } catch (error) {
      handleApiError(error, "Error printing");
    }
  };

  return {
    getCurrentDayPCV,
    pcvFilter,
    editPCV,
    storePCV,
    updatePCV,
    getRate,
    getATC,
    getOtherCOA,
    getPCVNumber,
    getTaxPayers,
    getPreviousSignatory,
    posting,
    printing,
    getPCVByBranchMonthYear,
  };
});

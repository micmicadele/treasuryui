import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { useNotify } from "src/hooks/useNotify";

const storeName = "pcv-store";

export const usePCVStore = defineStore(storeName, () => {
  const notify = useNotify();
  const baseUrl = "/accounts-payable/petty-cash-voucher";

  const getAllPCV = async (brcode, month, year) => {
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
      console.log("Error fetching PCV: " + error);
      return [];
    }
  };

  const pcvFilter = async (formData) => {
    try {
      const response = await api.post(`${baseUrl}/filter-dashboard`, formData);
      return response.data;
    } catch (error) {
      console.log("Error filtering PCV: " + error);
      notify.showNotify("negative", "Error filtering PCV Dashboard");
    }
  };

  const getPCVNumber = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/transactions/pcv-number/brcode-${brcode}`
      );
      return response.data.pcvnumber;
    } catch (error) {
      console.log("Error fetching PCV number: " + error);
      notify.showNotify("negative", "Error fetching PCV number");
    }
  };

  const storePCV = async (formData) => {
    try {
      const response = await api.post(`${baseUrl}/transactions/save`, formData);
      return response;
    } catch (error) {
      console.log("Error storing PCV: " + error);
      notify.showNotify("negative", "Error saving PCV");
    }
  };

  const editPCV = async (id) => {
    try {
      const response = await api.get(
        `${baseUrl}/transactions/edit/pcvnum-${id}`
      );
      return response;
    } catch (error) {
      console.log("Error editing PCV: " + error);
      notify.showNotify("negative", "Error editing PCV: " + error);
    }
  };

  const updatePCV = async (formData, id) => {
    try {
      const response = await api.patch(
        `${baseUrl}/transactions/update/pcvnum-${id}`,
        formData
      );
      return response;
    } catch (error) {
      console.log("Error updating PCV: " + error);
      notify.showNotify("negative", "Error updating PCV: " + error);
    }
  };

  const printPCV = async (brcode, pcvnum) => {
    try {
      const response = await api.get(
        `${baseUrl}/transactions/print/brcode-${brcode}/pcvnum-${pcvnum}`
      );
      return response;
    } catch (error) {
      console.log("Error printing PCV: " + error);
      notify.showNotify("negative", "Error printing PCV: " + error);
    }
  };

  const getPreviousSignatory = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/previous-signatory/brcode-${brcode}`
      );
      return response.data;
    } catch (error) {
      console.log("Error fetching previous signatory of PCV: " + error);
      notify.showNotify(
        "negative",
        "Error fetching PCV previous signatory: " + error
      );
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
      console.log("Error fetching tax payers: " + error);
      notify.showNotify("negative", "Error fetching tax payers");
      return { tax_payers: [], atc_codes: [] };
    }
  };

  const getUserBranches = async (empid) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/branches/empid-${empid}`
      );
      return response.data;
    } catch (error) {
      console.log("Error fetching user branch: " + error);
      notify.showNotify("negative", "Error fetching user branch: " + error);
    }
  };

  const getOtherCOA = async (brcode) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/other-coa/brcode-${brcode}`
      );
      return response.data;
    } catch (error) {
      console.log("Error fetching other COA: " + error);
      notify.showNotify(
        "negative",
        "Error fetching other COA. Please contact ITD"
      );
    }
  };

  const getRate = async (taxcode, tin) => {
    try {
      const response = await api.get(
        `${baseUrl}/utilities/rate/taxcode-${taxcode}/tin-${tin}`
      );
      return response.data;
    } catch (error) {
      console.log("Error fetching rate: " + error);
      notify.showNotify("negative", "Error fetching rate: " + error);
    }
  };

  const getATC = async (tin) => {
    try {
      const response = await api.get(`${baseUrl}/utilities/atc/tin-${tin}`);
      console.log("store", response);
      return response.data;
    } catch (error) {
      console.log("Error fetching ATC: " + error);
      notify.showNotify("negative", "Error fetching ATC: " + error);
    }
  };

  const postRRF = async (head_office = null, formData) => {
    try {
      let post_type = `post-2`;

      if (head_office == "001") {
        post_type = `post-ho`;
      }

      const response = await api.post(
        `${baseUrl}/transactions/${post_type}`,
        formData
      );

      return response;
    } catch (error) {
      console.log("Error posting RRF: " + error);
      notify.showNotify("negative", "Error posting RRF: " + error);
    }
  };

  const prePost = async (formData) => {
    try {
      const response = await api.post(
        `${baseUrl}/transactions/pre-post1`,
        formData
      );
      return response;
    } catch (error) {
      console.log("Error in Pre-post: " + error);
      notify.showNotify("negative", "Error in Pre-posting: " + error);
    }
  };

  const prePrint = async (empid, brcode, pcv_numbers) => {
    try {
      const response = await api.get(
        `${baseUrl}/transactions/pre-print1/empid-${empid}/brcode-${brcode}/pcv-numbers:${pcv_numbers}`
      );
      return response;
    } catch (error) {
      console.log("Error in Pre-print: " + error);
      notify.showNotify("negative", "Error in Pre-printing: " + error);
    }
  };

  return {
    getAllPCV,
    pcvFilter,
    editPCV,
    storePCV,
    updatePCV,
    postRRF,
    getRate,
    getATC,
    getOtherCOA,
    getPCVNumber,
    getUserBranches,
    getTaxPayers,
    getPreviousSignatory,
    prePost,
    prePrint,
    printPCV,
  };
});

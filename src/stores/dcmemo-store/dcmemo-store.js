import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { useNotify } from "src/hooks/useNotify";

const storeName = "dcmemo-store";

export const useDCMemoStore = defineStore(storeName, () => {
  const notify = useNotify();
  const baseUrl = "/debit-credit-memo";

  const handleApiError = (error, defaultMessage = "An error occurred.") => {
    const message =
      error?.response?.data?.message || error?.message || defaultMessage;
    console.log(message);
    notify.showNotify("negative", message);
    return;
  };

  const submitForm = async (id = null, formData, type) => {
    let submit_type = "save-dcmemo";
    let method = "post";

    switch (type) {
      case "add":
        submit_type = "save-dcmemo";
        method = "post";
        break;
      case "update":
        submit_type = "update-dcmemo";
        method = "patch";
        break;
      case "balance":
        submit_type = "save-balance";
        method = "post";
        break;
    }

    try {
      const response =
        method === "post"
          ? await api.post(`${baseUrl}/${submit_type}`, formData)
          : await api.patch(`${baseUrl}/${submit_type}/id-${id}`, formData);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error submitting form");
    }
  };

  const fetchDatas = async (endpoint, params = {}) => {
    let param_url = "";
    // endpoint can be 'employees', 'previous-signatory', 'branch'
    switch (endpoint) {
      case "previous-signatory":
        break;
      case "memos":
        break;
      case "companies":
        param_url = `branch-${params.brcode}`;
        break;
      case "employee-advances":
        param_url = `empid-${params.empid}`;
        break;
      case "advances-amount":
        param_url = `empid-${params.empid}`;
        break;
    }

    try {
      const response = await api.get(`${baseUrl}/${endpoint}/${param_url}`);
      console.log(
        "fetch datas",
        response.data,
        `${baseUrl}/${endpoint}/${param_url}`
      );
      return response.data;
    } catch (error) {
      handleApiError(error, "Error fetching data");
    }
  };

  const dashboard_action = async (id, action_type) => {
    // action can be 'post', 'cancel', 'edit'

    console.log(action_type);

    try {
      const response = await api.get(`${baseUrl}/${action_type}/${id}`);
      console.log(response);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error performing action");
    }
  };

  const printing = async (print_type, formData) => {
    let url = "";
    switch (print_type) {
      case "print-ledger":
        url = `${baseUrl}/${print_type}/id-${formData.dmcm_no}/particular-${formData.particular}/empname-${formData.empname}`;
        break;
      case "print-dcmemo":
        url = `${baseUrl}/${print_type}/id-${formData.dmcm_no}`;
        break;
    }
    try {
      const response = await api.get(url);
      console.log(response);
      return response;
    } catch (error) {
      handleApiError(error, "Error generating print");
    }
  };

  return {
    submitForm,
    fetchDatas,
    printing,
    dashboard_action,
  };
});

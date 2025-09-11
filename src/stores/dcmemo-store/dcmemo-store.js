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

  const submitForm = async (formData, type) => {
    let submit_type = "save-dcmemo";

    switch (type) {
      case "add":
        submit_type = "save-dcmemo";
        break;
      case "update":
        submit_type = "update-dcmemo";
        break;
    }

    try {
      const response = await api.post(`${baseUrl}/${submit_type}`, formData);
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
    }

    try {
      const response = await api.get(`${baseUrl}/${endpoint}/${param_url}`);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error fetching data");
    }
  };

  const dashboard_action = async (id, action) => {
    // action can be 'approve', 'disapprove', 'cancel'
    let action_type = "post";

    switch (action) {
      case "post":
        action_type = "post";
        break;
      case "cancel":
        action_type = "cancel";
        break;
    }

    try {
      const response = await api.post(`${baseUrl}/${action_type}/${id}`);
      return response.data;
    } catch (error) {
      handleApiError(error, "Error performing action");
    }
  };

  const printing = async (id, type) => {
    let print_type = "print-dcmemo";

    switch (type) {
      case "dcmemo":
        print_type = "print-dcmemo";
        break;
      case "acknowledgement":
        print_type = "print-acknowledgement";
        break;
    }

    try {
      const response = await api.get(`${baseUrl}/${print_type}/${id}`, {
        responseType: "blob",
      });
      return response.data;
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

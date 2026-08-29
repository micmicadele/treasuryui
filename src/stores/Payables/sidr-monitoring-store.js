import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import useAuthStore from "src/stores/auth-user/auth-store";

const storeName = "sidr-monitoring-store";

export const useSIDRMonitoringStore = defineStore(storeName, () => {
  const authStore = useAuthStore();
  const baseURL = "/accounts-payable/sidr-monitoring";

  const currentEmpId = () => authStore.getSessionStorage()?.EmpId;

  const withUser = (formData = {}) => ({
    ...formData,
    empid: currentEmpId(),
  });

  const withHistory = (formData = {}, history = {}) =>
    withUser({
      ...formData,
      history: {
        module: "SIDR Monitoring",
        empid: currentEmpId(),
        ...history,
      },
    });

  const createHistory = (action, details = {}) => ({
    action,
    ...details,
  });

  const fetchDashboard = async (formData = {}) => {
    const response = await api.post(`${baseURL}/transactions/fetch`, withUser(formData));
    return response.data;
  };

  const fetchEntry = async (formData = {}) => {
    const response = await api.post(`${baseURL}/transactions/entry`, withUser(formData));
    return response.data;
  };

  const saveEntry = async (formData = {}, history = {}) => {
    const response = await api.post(
      `${baseURL}/transactions/save`,
      withHistory(formData, history)
    );
    return response.data;
  };

  const deleteEntry = async (formData = {}, history = {}) => {
    const response = await api.post(
      `${baseURL}/transactions/delete`,
      withHistory(formData, history)
    );
    return response.data;
  };

  const fetchPoNumbers = async (formData = {}) => {
    const response = await api.post(
      `${baseURL}/transactions/po-numbers`,
      withUser(formData)
    );
    return response.data;
  };

  const fetchJoNumbers = async (formData = {}) => {
    const response = await api.post(
      `${baseURL}/transactions/jo-numbers`,
      withUser(formData)
    );
    return response.data;
  };

  return {
    createHistory,
    fetchDashboard,
    fetchEntry,
    saveEntry,
    deleteEntry,
    fetchPoNumbers,
    fetchJoNumbers,
  };
});

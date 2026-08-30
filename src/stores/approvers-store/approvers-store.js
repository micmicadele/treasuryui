import { defineStore } from "pinia";
import { api } from "src/boot/axios";

export const useApproversStore = defineStore("approvers-store", () => {
  const modulesUrl = "profiling/modules";
  const approversUrl = "profiling/approvers";

  const getEmployees = async () => {
    const response = await api.get("user/treasury/all");
    return response.data;
  };

  const getModules = async () => {
    const { data } = await api.get(modulesUrl);
    return data;
  };

  const storeModule = async (formData) => {
    const { data } = await api.post(modulesUrl, formData);
    return data;
  };

  const showModule = async (id) => {
    const { data } = await api.get(`${modulesUrl}/${id}`);
    return data;
  };

  const updateModule = async (id, formData) => {
    const { data } = await api.put(`${modulesUrl}/${id}`, formData);
    return data;
  };

  const destroyModule = async (id) => {
    const { data } = await api.delete(`${modulesUrl}/${id}`);
    return data;
  };

  const getApprovers = async () => {
    const { data } = await api.get(approversUrl);
    return data;
  };

  const storeApprover = async (formData) => {
    const { data } = await api.post(approversUrl, formData);
    return data;
  };

  const showApprover = async (id) => {
    const { data } = await api.get(`${approversUrl}/${id}`);
    return data;
  };

  const updateApprover = async (id, formData) => {
    const { data } = await api.put(`${approversUrl}/${id}`, formData);
    return data;
  };

  const destroyApprover = async (id) => {
    const { data } = await api.delete(`${approversUrl}/${id}`);
    return data;
  };

  return {
    getEmployees,
    getModules,
    storeModule,
    showModule,
    updateModule,
    destroyModule,
    getApprovers,
    storeApprover,
    showApprover,
    updateApprover,
    destroyApprover,
  };
});

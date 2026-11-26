import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { onMounted, ref } from "vue";

const storeName = "taxpayer-store";

export const useTaxPayerStore = defineStore(storeName, () => {
  const getTaxPayers = async () => {
    const response = await api.get(`utilities/libraries/taxpayer/all`);

    const { data } = response;

    if (data?.length > 0) {
      return data;
    }

    return [];
  };

  const storeTaxpayer = async (formData) => {
    const response = await api.post(
      `utilities/libraries/taxpayer/save`,
      formData
    );
    return response;
  };

  const fetchtaxPayer = async (formData) => {
    const response = await api.post(
      `utilities/libraries/taxpayer/fetch-taxpayer`,
      formData
    );
    return response;
  };

  const changeStatus = async (formData) => {
    const response = await api.post(
      `utilities/libraries/taxpayer/change-status`,
      formData
    );
    return response;
  };

  return {
    getTaxPayers,
    fetchtaxPayer,
    storeTaxpayer,
    changeStatus,
  };
});

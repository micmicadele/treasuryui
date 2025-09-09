import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "dv-store";

export const useDVStore = defineStore(storeName, () => {
  const getDV = async (EmpId) => {
    const response = await api.get(
      `/accounts-payable/disbursement-voucher/${EmpId}`
    );

    const { data } = response;

    if (data?.length > 0) {
      return data;
    }

    return [];
  };

  return { getDV };
});

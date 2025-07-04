import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "official-receipt-store";

const useOfficialReceiptStore = defineStore(storeName, () => {
  const getORDetails = async (formData) => {
    const response = await api.post(
      "/accounts-receivable/official-receipt/transactions/get-details",
      formData
    );

    const { data } = response;

    if (data?.length > 0) {
      return data;
    }

    return [];
  };

  const cancelOfficialReceipt = async (formData) => {
    const response = await api.post(
      "/accounts-receivable/official-receipt/utilities/cancel-or",
      formData
    );

    return response;
  };

  return { getORDetails, cancelOfficialReceipt };
});

export default useOfficialReceiptStore;

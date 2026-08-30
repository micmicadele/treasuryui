import { defineStore } from "pinia";
import { api } from "src/boot/axios";
const storeName = "iaps-report-store";

const useIapsReportStore = defineStore(storeName, () => {
  const getReport = async (formData) => {
    const response = await api.post(
      `reports-miscellaneous/iaps-reports/extract/${formData.rpType}`,
      formData
    );

    return response.data;
  };

  const printReport = async (formData) => {
    const response = await api.post(
      `reports-miscellaneous/iaps-reports/print/${formData.rpType}`,
      formData,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    return response;
  };

  return {
    getReport,
    printReport,
  };
});
export default useIapsReportStore;

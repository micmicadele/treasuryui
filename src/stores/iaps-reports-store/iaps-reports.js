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
    try {
      const response = await api.post(
        `reports-miscellaneous/iaps-reports/print/${formData.rpType}`,
        formData,
        {
          responseType: "blob",
          headers: { Accept: "application/pdf" },
        }
      );
      const payload = response.data;
      if (!(payload instanceof Blob) || await payload.slice(0, 5).text() !== "%PDF-") {
        const error = new Error("The server did not return a valid PDF report.");
        error.response = response;
        throw error;
      }
      return response;
    } catch (error) {
      let data = error.response?.data;
      if (data instanceof Blob) {
        try { data = JSON.parse(await data.text()); } catch { data = null; }
      }
      const message = data?.message || error.message || "Unable to generate the report.";
      const reportError = new Error(message);
      reportError.response = { ...error.response, data: { message } };
      throw reportError;
    }
  };

  return {
    getReport,
    printReport,
  };
});
export default useIapsReportStore;

import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { onMounted, ref, watch } from "vue";

const storeName = "deposit-store";

export const useDepositStore = defineStore(storeName, () => {
  // Track new deposits from real-time notifications
  const newDeposits = ref([]);

  // Set new deposit record when notification is received
  const setNewDeposit = (depositData) => {
    newDeposits.value.unshift(depositData);
    console.log("📥 New deposit added to tracker:", depositData);
    console.log("📊 Total new deposits:", newDeposits.value.length);
  };

  // Clear new deposits tracker
  const clearNewDeposits = () => {
    newDeposits.value = [];
    console.log("🗑️ New deposits tracker cleared");
  };

  const getDeposits = async () => {
    try {
      const response = await api.get(`deposit`);
      if (response.status === 200) {
        const result = response.data.map((deposit, index) => {
          // Check if this deposit is in the newDeposits tracker
          const isNewRecord = newDeposits.value.some(
            (item) => item.deposit_id === deposit.deposit_id
          );

          return {
            No: ++index,
            ...deposit,
            newRecord: isNewRecord, // Mark as new if found in tracker
          };
        });

        return result;
      }
    } catch (error) {
      return [];
    }
  };

  const getDeposit = async (id) => {
    const response = await api.get(`deposit/${id}`);
    if (response.status === 200) {
      const data = response.data;
      const result = data.files.map((file) => ({
        name: file.file_name,
        docs: `${import.meta.env.VITE_STORAGE_HOST}/${file.path}`,
        fromServer: true,
        size: file.file_size,
        path: file.path,
        id: file.file_id,
        status: "existing",
      }));
      data.files = result;
      console.log(data);

      return data;
    }
    return [];
  };

  const storeDeposit = async (formData) => {
    const response = await api.post(`deposit`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response;
  };

  const updateDeposit = async (formData) => {
    const response = await api.post(`deposit/update`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response;
  };

  // Helper function to build dashboard report URL with optional date range
  const buildReportUrl = (brcode, dateFrom = null, dateTo = null) => {
    let url = `dashboard/report/${brcode}`;
    
    // Validate and add date parameters
    if (dateFrom && dateTo) {
      const from = typeof dateFrom === 'string' ? dateFrom.trim() : dateFrom;
      const to = typeof dateTo === 'string' ? dateTo.trim() : dateTo;
      
      if (from && to) {
        url += `?date_from=${encodeURIComponent(from)}&date_to=${encodeURIComponent(to)}`;
        console.log("📅 Report URL with date range:", { brcode, dateFrom: from, dateTo: to });
      }
    }
    
    return url;
  };

  const getReports = async (brcode, dateFrom = null, dateTo = null) => {
    try {
      const url = buildReportUrl(brcode, dateFrom, dateTo);
      
      console.log("🔄 Fetching reports from:", url);
      const response = await api.get(url);
      console.log("✅ Response received with", response.data.length, "records");
      
      if (response.status === 200) {
        // Map the response data to an array of promises
        const resultPromises = response.data.map(async (report, index) => ({
          No: ++index,
          alert_dv: 0,
          alert_received: 0,
          ...report,
          Daily: report.Daily,
        }));

        // Wait for all promises to resolve using Promise.all()
        const result = await Promise.all(resultPromises);

        console.log("✅ Processed data:", result);
        return result;
      }
    } catch (error) {
      console.error("❌ Error fetching reports:", error);
      return [];
    }
  };

  const getDisbursementSum = async (id) => {
    const response = await api.get(`check/sum/disbursement/${id}`);
    if (response.status === 200) {
      const result = response.data.map((check, index) => ({
        totalDisbursement: check.Total,
      }));

      return parseFloat(result[0].totalDisbursement).toLocaleString();
    }
    return 0.0;
  };

  const approveDeposit = async (formData) => {
    const response = await api.post(`deposit/approve`, formData);
    return response;
  };

  const getDepositFiles = async (id) => {
    try {
      const response = await api.get(`deposit/files/${id}`);
      if (response.status === 200) {
        const data = response.data;
        const result = data.map((file, index) => ({
          No: ++index,
          file_name: file.file_name,
          docs: `${import.meta.env.VITE_STORAGE_HOST}/${file.path}`,
          fromServer: true,
          size: file.file_size,
        }));

        console.log(result);

        return result;
      }
    } catch (error) {
      return [];
    }
  };

  return {
    getDeposits,
    storeDeposit,
    getDeposit, 
    updateDeposit,
    getReports,
    approveDeposit,
    getDepositFiles,
    // New deposit tracking
    newDeposits,
    setNewDeposit,
    clearNewDeposits,
  };
});

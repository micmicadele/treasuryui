<script setup>
import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { computed, onMounted, reactive, ref, watch } from "vue";
import {
  columns,
  disbursementColumn,
  fundReceiptColumns,
  fundTransitColumns,
  releasedCheckColumns,
} from "./constants/columns";
import { useNotify } from "src/hooks/useNotify";
import BaseChip from "src/components/Base/BaseChip.vue";
import { formatData } from "src/hooks/DataFormatter";
import { createModalInstance } from "src/composables/dialogs/createModalInstance";
import ContainerDialog from "src/components/Dialog/ContainerDialog.vue";
import DateRangeModal from "src/components/Dialog/DateRangeModal.vue";
import { useCheckStore } from "src/stores/check-store/check-store";
import BaseIconButton from "src/components/Base/BaseIconButton.vue";
import ConfirmationDialog from "src/components/Dialog/ConfirmationDialog.vue";
import { useChecksAction } from "./composables/useChecksAction";
import { useDialogText } from "./composables/useDialogText";
import { storeToRefs } from "pinia";
import SelectBranch from "src/components/DataBinded/SelectBranch.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { onUnmounted } from "vue";
import { useBankChannel } from "src/composables/useBankChannel";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import SelectBanks from "src/components/DataBinded/SelectBanks.vue";
const { getSessionStorage } = useAuthStore();
const { getBanks } = useBankProfilingStore();
const { dialog, showConfirmationDialog } = createModalInstance();
const {
  dialog: dateRangeDialog,
  showConfirmationDialog: showDateRangeDialog,
} = createModalInstance();
const {
  intransitDialogBody,
  releasedCheckDialogBody,
  forReleasedCheckDialogBody,
} = useDialogText();

const {
  dialog: forwardDialog,
  showConfirmationDialog: showForwardConfirmationDialog,
} = createModalInstance();

const currentUser = getSessionStorage();
const rows = ref([]);
const tableRows = ref([]);
const tableColumns = ref([]);
const branch = reactive({
  brcode: currentUser.brcode.trim(),
  bankinitial: { bankid: null, bankinitial: "", bankname: "All Banks" },
});

// Store date range for persistent filtering
const dateRange = reactive({
  dateFrom: null,
  dateTo: null,
  isActive: false,
});

const loading = ref(true);
const selectedRow = reactive({ type: null, BankName: "", total: 0 });
const { getReports } = useDepositStore();
const { pageLoading, danger, success } = useNotify();
const { forwardFundsTransfer, releaseCheck, forReleaseCheck } = useChecksAction(
  rows,
  tableRows,
  selectedRow
);
const { ParseCurrency } = formatData();
const checkStore = useCheckStore();
const {
  getFundReceipt,
  getDisbursement,
  getChecks,
  getTransferChecks,
  setNewRecords,
  getReleasedChecks,
  clearNewRecords,
  printColumn,
  printBankAccount,
} = checkStore;

const { newFundReceipts, newDisbursements, newReleasedChecks } =
  storeToRefs(checkStore);

// Bank channel composable for real-time updates
const {
  lastReceivedData,
  connectionStatus,
  updateCount,

  channelResponse,
  setupBankChannel,
  cleanupBankChannel,
} = useBankChannel();

// Bank update handler function
const handleBankUpdate = (event, response) => {
  console.log("🏦 Processing bank update in AccountDashboard:", event);
  console.log("📡 Channel response data:", response);

  // Example: Update specific bank data based on the event
  if (event.data) {
    console.log("📊 Bank rows before update:", rows.value.length);

    // Access the complete channel response
    if (response) {
      console.log("🔌 Socket ID:", response.socketId);
      console.log("📅 Timestamp:", response.timestamp);
      console.log("🔢 Update Number:", response.updateNumber);
      console.log("🌐 Connection Status:", response.connectionStatus);

      // Use the response data for your business logic
      const bankData = response.data;
      if (bankData) {
        // Example: Update specific bank account based on the response
        // if (bankData.accountNumber) {
        //   const bankIndex = rows.value.findIndex(bank => bank.AcctNum === bankData.accountNumber);
        //   if (bankIndex !== -1) {
        //     // Update bank balances, totals, etc.
        //     if (bankData.changes) {
        //       Object.keys(bankData.changes).forEach(key => {
        //         rows.value[bankIndex][key] = bankData.changes[key];
        //       });
        //     }
        //   }
        // }
      }
    }

    // Here you can add logic to update your bank rows
    // For example:
    // - Find the relevant bank account
    // - Update balances, totals, etc.
    // - Refresh UI components

    console.log("✅ Bank data processed successfully");
  }
};

// Watch for channel response changes
watch(
  channelResponse,
  (newResponse, oldResponse) => {
    if (newResponse) {
      if (newResponse.data) {
        console.log("💼 Processing bank data from channel response...");

        const incomingData = newResponse.data.data;
        console.log("🆕 NEWWW", incomingData);

        setNewRecords(
          incomingData.checkData.checkstatus,
          incomingData.checkData
        );

        // if (incomingData.updated_by == currentUser.EmpId) {
        //   console.log("⏭️ Update originated from current user, skipping...");
        //   return;
        // }

        if (incomingData.brcode == branch.brcode) {
          const index = rows.value.findIndex(
            (row) => row.AcctNum == incomingData.AcctNum
          );
          console.log(index);

          if (index !== -1) {
            const selectedRow = rows.value[index];

            rows.value[index] = {
              ...rows.value[index],
              ...incomingData,

              alert_dv: selectedRow.alert_dv + incomingData.alert_dv,
              alert_received:
                selectedRow.alert_received + incomingData.alert_received,
              alert_released:
                selectedRow.alert_released + incomingData.alert_released,
            };
          }
          console.log(rows.value[index]);
        }
      }

      console.groupEnd();
    }
  },
  { deep: true }
);

onMounted(async () => {
  // branch.BrCode = currentUser.brcode.trim();
  // branch.brcode = currentUser.brcode.trim();

  pageLoading(true, "Loading Account Dashboard...");

  // Try to restore date range from localStorage
  const savedDateRange = localStorage.getItem('dashboardDateRange');
  if (savedDateRange) {
    try {
      const parsed = JSON.parse(savedDateRange);
      if (parsed.isActive && parsed.dateFrom && parsed.dateTo) {
        dateRange.isActive = parsed.isActive;
        dateRange.dateFrom = parsed.dateFrom;
        dateRange.dateTo = parsed.dateTo;
        console.log("📅 Restored date range from localStorage:", parsed);
      }
    } catch (error) {
      console.error("Error parsing saved date range:", error);
    }
  }

  // Check if date range is active (either from localStorage or current state)
  if (dateRange.isActive && dateRange.dateFrom && dateRange.dateTo) {
    console.log("🔄 Initial load with date range:", { from: dateRange.dateFrom, to: dateRange.dateTo });
    rows.value = await getReports(currentUser.brcode, dateRange.dateFrom, dateRange.dateTo);
  } else {
    rows.value = await getReports(currentUser.brcode);
  }

  loading.value = false;
  pageLoading(false);

  // Setup bank channel subscription with callback
  setupBankChannel(handleBankUpdate);
});

// Cleanup on unmount
onUnmounted(() => {
  cleanupBankChannel();
});

// // Watch connection status changes
// watch(connectionStatus, (newStatus, oldStatus) => {
//   console.log(`🔌 Connection Status Changed: ${oldStatus} → ${newStatus}`);

//   if (newStatus === "connected") {
//     console.log("🟢 Real-time updates are active");
//   } else if (newStatus === "error") {
//     console.log("🔴 Real-time updates failed");
//   }
// });

watch(
  () => branch.brcode,
  async (newBrcode) => {
    loading.value = true;
    rows.value = [];
    branch.bankinitial = {
      bankid: null,
      bankinitial: "",
      bankname: "All Banks",
    };

    // Reset tracking variables
    connectionStatus.value = "disconnected";
    updateCount.value = 0;
    lastReceivedData.value = null;

    // Cleanup existing subscription
    cleanupBankChannel();

    // Apply date range filter if active
    if (dateRange.isActive && dateRange.dateFrom && dateRange.dateTo) {
      console.log("🔄 Fetching with date range:", dateRange.dateFrom, "to", dateRange.dateTo);
      rows.value = await getReports(newBrcode, dateRange.dateFrom, dateRange.dateTo);
    } else {
      rows.value = await getReports(newBrcode);
    }
    loading.value = false;

    // Re-setup subscription
    setupBankChannel(handleBankUpdate);
  }
);

// Watch for date range changes to update data with new filter
watch(
  () => ({ isActive: dateRange.isActive, from: dateRange.dateFrom, to: dateRange.dateTo }),
  async (newDateRange) => {
    // Only refetch if already loaded and date range is active
    if (rows.value.length > 0) {
      loading.value = true;
      console.log("📅 Date range changed, refetching data...", newDateRange);
      
      // Save to localStorage for persistence across page loads
      if (newDateRange.isActive) {
        localStorage.setItem('dashboardDateRange', JSON.stringify({
          isActive: newDateRange.isActive,
          dateFrom: newDateRange.from,
          dateTo: newDateRange.to
        }));
        console.log("💾 Date range saved to localStorage");
      } else {
        localStorage.removeItem('dashboardDateRange');
        console.log("🗑️ Date range cleared from localStorage");
      }
      
      if (newDateRange.isActive && newDateRange.from && newDateRange.to) {
        rows.value = await getReports(branch.brcode, newDateRange.from, newDateRange.to);
        console.log("✅ Data refetched with new date range");
      } else {
        rows.value = await getReports(branch.brcode);
        console.log("✅ Data refetched without date range");
      }
      
      loading.value = false;
    }
  }
);

// Computed property to filter rows based on selected bank
const filteredRows = computed(() => {
  // If bankinitial is empty or not an object, show all rows
  if (!branch.bankinitial || typeof branch.bankinitial !== "object") {
    return rows.value;
  }

  const { bankid, bankinitial, bankname } = branch.bankinitial;

  // If no bankid, bankinitial, or bankname is "All Banks", show all rows ("All Banks" case)
  if (
    (!bankid || bankid === null) &&
    !bankinitial &&
    (!bankname || bankname === "All Banks")
  ) {
    return rows.value;
  }

  console.log(
    "Filtering with bankid:",
    bankid,
    "bankinitial:",
    bankinitial,
    "bankname:",
    bankname
  );

  // Filter rows based on bankid, bankinitial, or bankname (case-insensitive)
  return rows.value.filter((row) => {
    const rowBankName = (row.BankName || "").toUpperCase();

    // Match by bankid (convert to numbers for comparison)
    if (bankid && bankid !== 0 && bankid !== "0") {
      const selectedBankId = Number(bankid);
      const rowBankId = Number(row.bankid);

      if (!isNaN(selectedBankId) && !isNaN(rowBankId) && rowBankId !== 0) {
        if (rowBankId === selectedBankId) {
          console.log(
            "✅ Matched by bankid:",
            row.BankName,
            "bankid:",
            row.bankid
          );
          return true;
        }
      }
    }

    // Match by BankName containing bankinitial (case-insensitive)
    if (bankinitial && rowBankName) {
      if (rowBankName.includes(bankinitial.toUpperCase())) {
        console.log("✅ Matched by bankinitial in BankName:", row.BankName);
        return true;
      }
    }

    // Match by BankName containing bankname (case-insensitive)
    if (bankname && bankname !== "All Banks" && rowBankName) {
      if (rowBankName.includes(bankname.toUpperCase())) {
        console.log("✅ Matched by bankname in BankName:", row.BankName);
        return true;
      }
    }

    return false;
  });
});

const setTotalByType = (row, type) => {
  if (type == "fundReceipt") {
    return row.TotalIntransitReceivedFunds;
  } else if (type == "disbursement") {
    return row.TotalDV;
  } else if (type == "releasedCheck") {
    return row.TotalReleasedCheck;
  } else if (type == "forReleaseCheck") {
    return row.TotalForReleaseCheck;
  } else if (type == "intransitFunds") {
    return row.TotalIntransitFunds;
  }

  return 0;
};

// Fetch data based on type
const fetchData = async (row, type) => {
  const formData = {
    accountnumber: row.AcctNum,
    brcode: row.brcode,
    accountcode: row.AcctCode,
  };

  // Add date range parameters if active
  const dateFromParam = dateRange.isActive && dateRange.dateFrom ? dateRange.dateFrom : null;
  const dateToParam = dateRange.isActive && dateRange.dateTo ? dateRange.dateTo : null;

  // mapping for cleaner logic
  const config = {
    fundReceipt: {
      columns: fundReceiptColumns,
      fetch: () => getFundReceipt(formData, dateFromParam, dateToParam),
      title: "Fund Transfer Receipts",
    },
    disbursement: {
      columns: disbursementColumn,
      fetch: () => getDisbursement(row.AcctNum, row.brcode, dateFromParam, dateToParam),
      title: "Disbursements",
    },
    forReleaseCheck: {
      columns: releasedCheckColumns,
      fetch: () => getChecks(row.AcctNum, row.brcode, dateFromParam, dateToParam),
      title: "Scheduled for Release Checks",
    },
    releasedCheck: {
      columns: releasedCheckColumns,
      fetch: async () => await getReleasedChecks(row.AcctNum, row.brcode, dateFromParam, dateToParam),
      title: "Released Checks",
    },
    intransitFunds: {
      columns: fundTransitColumns,
      fetch: () => getTransferChecks(formData, dateFromParam, dateToParam),
      title: "Intransit Funds",
    },
  };

  const selected = config[type];

  if (!selected) {
    console.warn(`Unknown fetchData type: ${type}`);
    return "Unknown Data Type";
  }

  try {
    pageLoading(true, `Fetching ${selected.title}...`);
    tableColumns.value = selected.columns;
    tableRows.value = await selected.fetch();
    return selected.title;
  } catch (error) {
    console.error("Error fetching data:", error);
    tableRows.value = [];
    return `${selected.title} (Failed to Load)`;
  } finally {
    pageLoading(false);
  }
};

const handlePrintColumn = async (type) => {
  pageLoading(true, "Loading Print Layout...");
  row.type = type;
  
  // Calculate totals for numeric columns
  const totals = {
    No: "TOTAL",
    checkamount: tableRows.value.reduce((sum, row) => sum + (parseFloat(row.checkamount) || 0), 0),
    checkdate: "",
    dvnumber: "",
    checknumber: "",
    particulars: "",
    from_acctname: "",
    to_acctname: "",
    acctcode: "",
  };
  
  const bodyWithTotals = [...tableRows.value, totals];
  
  const formdata = {
    head: JSON.stringify(selectedRow),
    body: JSON.stringify(bodyWithTotals),
    column: JSON.stringify(tableColumns.value),
    dateFrom: dateRange.isActive ? dateRange.dateFrom : null,
    dateTo: dateRange.isActive ? dateRange.dateTo : null,
  };

  await printColumn(formdata);
  pageLoading(false);
};

const handlePrintBankAccount = async () => {
  pageLoading(true, "Loading Print Layout...");
  
  // Calculate totals for numeric columns
  const totals = {
    BranchName: "TOTALS",
    BankName: "",
    AcctNum: "",
    AcctCode: "",
    BegBal: rows.value.reduce((sum, row) => sum + (parseFloat(row.BegBal) || 0), 0),
    Daily: rows.value.reduce((sum, row) => sum + (parseFloat(row.Daily) || 0), 0),
    TotalIntransitReceivedFunds: rows.value.reduce((sum, row) => sum + (parseFloat(row.TotalIntransitReceivedFunds) || 0), 0),
    TotalDV: rows.value.reduce((sum, row) => sum + (parseFloat(row.TotalDV) || 0), 0),
    BankBalance: rows.value.reduce((sum, row) => sum + (parseFloat(row.BankBalance) || 0), 0),
    TotalIntransitFunds: rows.value.reduce((sum, row) => sum + (parseFloat(row.TotalIntransitFunds) || 0), 0),
    TotalForReleaseCheck: rows.value.reduce((sum, row) => sum + (parseFloat(row.TotalForReleaseCheck) || 0), 0),
    TotalReleasedCheck: rows.value.reduce((sum, row) => sum + (parseFloat(row.TotalReleasedCheck) || 0), 0),
    AdjustedBalance: rows.value.reduce((sum, row) => sum + (parseFloat(row.AdjustedBalance) || 0), 0),
  };
  
  const bodyWithTotals = [...rows.value, totals];
  
  const formdata = {
    header: JSON.stringify({
      title: "Bank Account Report",
      brcode: branch.brcode,
    }),
    body: JSON.stringify(bodyWithTotals),
    dateFrom: dateRange.isActive ? dateRange.dateFrom : null,
    dateTo: dateRange.isActive ? dateRange.dateTo : null,
  };
  await printBankAccount(formdata);
  pageLoading(false);
};

// Show dialog handler
const handleShowDialog = async (row, type) => {
  console.log(`Show Dialog for type "${type}"`, row);

  Object.assign(selectedRow, {
    ...row,
    type,
    total: setTotalByType(row, type),
  });

  const title = await fetchData(row, type);

  let cancelAction = () => {};

  if (type === "disbursement") {
    cancelAction = () => {
      row.alert_dv = 0;
      console.log(row);

      const resetDV = newDisbursements.value.filter(
        (checks) => checks.AcctCode != row.AcctCode
      );
      newDisbursements.value = resetDV;
    };
  } else if (type === "fundReceipt") {
    cancelAction = () => {
      row.alert_received = 0;

      const resetFR = newFundReceipts.value.filter(
        (checks) => checks.AcctCode != row.AcctCode
      );
      newFundReceipts.value = resetFR;

      console.log(row);
    };
  } else if (type === "releasedCheck") {
    cancelAction = () => {
      row.alert_released = 0;

      const resetRC = newReleasedChecks.value.filter(
        (checks) => checks.AcctCode != row.AcctCode
      );
      newReleasedChecks.value = resetRC;

      console.log(row);
    };
  }

  dialog.data = row;
  showConfirmationDialog({
    showConfirm: true,
    confirmAction: async () => {
      await handlePrintColumn(row);
    },
    title,
    closeLabel: "Close",
    confirmLabel: "Print",
    cancelAction: () => cancelAction(),
  });
};

const handleShowForwardDialog = async (row) => {
  console.log(row);

  let title = "";
  let body = "";
  let action = null;

  if (selectedRow.type === "releasedCheck") {
    ({ body, title } = releasedCheckDialogBody(row));
    action = () => releaseCheck(row);
  } else if (selectedRow.type === "intransitFunds") {
    ({ body, title } = intransitDialogBody(row));
    action = () => forwardFundsTransfer(row);
  } else if (selectedRow.type === "forReleaseCheck") {
    ({ body, title } = forReleasedCheckDialogBody(row));
    action = () => forReleaseCheck(row);
  }

  showForwardConfirmationDialog({
    showConfirm: true,
    title: title,
    body: body,
    confirmAction: async () => {
      pageLoading(true, "Performing Action...");
      await action(row);
      pageLoading(false);
    },
    confirmIcon: "arrow_outward",
    closeLabel: "Cancel",
    confirmLabel: "Forward",
  });
};

// Handle date range filter
const handleShowDateRangeModal = () => {
  console.log("📅 Opening date range filter modal");
  dateRangeDialog.show = true;
  dateRangeDialog.title = "Filter by Date Range";
  dateRangeDialog.icon = "date_range";
  dateRangeDialog.color = "primary";
  dateRangeDialog.applyAction = async (selectedDateRange) => {
    console.log("🔄 Applying date filter:", selectedDateRange);
    pageLoading(true, "Loading data with date filter...");
    try {
      // Store the date range for persistent filtering
      dateRange.dateFrom = selectedDateRange.dateFrom;
      dateRange.dateTo = selectedDateRange.dateTo;
      dateRange.isActive = true;
      
      console.log("💾 Storing date range:", dateRange);
      rows.value = await getReports(branch.brcode, dateRange.dateFrom, dateRange.dateTo);
      console.log("✅ Dashboard data updated with filtered results");
    } catch (error) {
      console.error("❌ Error applying date filter:", error);
      danger("Failed to load filtered data");
    } finally {
      pageLoading(false);
    }
  };
  dateRangeDialog.cancelAction = () => {
    console.log("❌ Date range filter cancelled");
  };
};
</script>

<template>
  <PageContainer>
    <ConfirmationDialog :dialogData="forwardDialog" />
    <DateRangeModal :dialogData="dateRangeDialog" />

    <!--DIALOG TABLE-->
    <ContainerDialog :dialogData="dialog">
      <BaseTable :columns="tableColumns" :rows="tableRows" :flat="true">
        <template #top>
          <div class="row text-h6">
            <div class="col-md-12">Account:{{ selectedRow.BankName }}</div>
            <div class="col-md-12">
              Total Amount: {{ ParseCurrency(selectedRow.total) }}
            </div>
          </div>
        </template>

        <template #action="{ row }">
          <BaseIconButton
            v-if="selectedRow.type == 'intransitFunds'"
            icon="arrow_outward"
            @click="() => handleShowForwardDialog(row)"
            tooltip="Forward Check?"
          />

          <BaseIconButton
            v-if="selectedRow.type == 'releasedCheck'"
            icon="arrow_outward"
            @click="() => handleShowForwardDialog(row)"
            tooltip="Release Check?"
          />
          <BaseIconButton
            v-if="selectedRow.type == 'forReleaseCheck'"
            icon="arrow_outward"
            @click="() => handleShowForwardDialog(row)"
            tooltip="Release Check?"
          />
        </template>
      </BaseTable>
    </ContainerDialog>

    <!--DASHBOARD TABLE-->
    <BaseTable
      :rows="filteredRows"
      :columns="columns"
      :loading="loading"
      :stickyHeader="true"
    >
      <template #top>
        <SelectBranch :branch="branch" design="col-xs-12 col-md-4 q-px-sm" />
        <SelectBanks :branch="branch" design="col-xs-12 col-md-4 q-px-sm" />
        <BaseIconButton
          icon="calendar_month"
          @click="handleShowDateRangeModal"
          :tooltip="dateRange.isActive ? `Filter: ${dateRange.dateFrom} to ${dateRange.dateTo}` : 'Filter by Date Range'"
          :color="dateRange.isActive ? 'positive' : 'primary'"
        />
        <q-badge 
          v-if="dateRange.isActive"
          color="positive" 
          text-color="white" 
          floating
          rounded
          class="q-ml-xs"
        >
          📅
        </q-badge>
        <BaseIconButton
          icon="print"
          @click="async () => await handlePrintBankAccount()"
          tooltip="Print All Data"
        />
      </template>

      <template #intransitFundsReceived="{ row }">
        <BaseChip
          :label="row.TotalIntransitReceivedFunds"
          :action="() => handleShowDialog(row, 'fundReceipt')"
          :counter="row.alert_received"
        >
        </BaseChip>

        <!-- v-if="row.alert_dv" -->
      </template>
      <template #disbursement="{ row }">
        <BaseChip
          :label="row.TotalDV"
          :action="() => handleShowDialog(row, 'disbursement')"
          :counter="row.alert_dv"
        >
        </BaseChip>
      </template>

      <template #BankBalance="{ row }">
        {{ ParseCurrency(row.BankBalance) }}
      </template>
      <template #intransitFunds="{ row }">
        <BaseChip
          :label="row.TotalIntransitFunds"
          :action="() => handleShowDialog(row, 'intransitFunds')"
        />
      </template>
      <template #TotalForReleaseCheck="{ row }">
        <BaseChip
          :label="row.TotalForReleaseCheck"
          :action="() => handleShowDialog(row, 'forReleaseCheck')"
        />
      </template>
      <template #TotalReleasedCheck="{ row }">
        <BaseChip
          :label="row.TotalReleasedCheck"
          :action="() => handleShowDialog(row, 'releasedCheck')"
          :counter="row.alert_released"
        >
        </BaseChip>
      </template>
    </BaseTable>
  </PageContainer>
</template>

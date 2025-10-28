<script setup>
import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { onMounted, reactive, ref, watch } from "vue";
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
import { useCheckStore } from "src/stores/check-store/check-store";
import BaseIconButton from "src/components/Base/BaseIconButton.vue";
import ConfirmationDialog from "src/components/Dialog/ConfirmationDialog.vue";
import { useChecksAction } from "./composables/useChecksAction";
import { useDialogText } from "./composables/useDialogText";
import { storeToRefs } from "pinia";
import SelectBranch from "src/components/DataBinded/SelectBranch.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
const { getSessionStorage } = useAuthStore();
const { dialog, showConfirmationDialog } = createModalInstance();
const { intransitDialogBody, releasedCheckDialogBody } = useDialogText();
const {
  dialog: forwardDialog,
  showConfirmationDialog: showForwardConfirmationDialog,
} = createModalInstance();

const currentUser = getSessionStorage();
const rows = ref([]);
const tableRows = ref([]);
const tableColumns = ref([]);
const branch = reactive({ brcode: currentUser.brcode });
const loading = ref(true);
const selectedRow = reactive({ type: null, BankName: "", total: 0 });
const { getReports } = useDepositStore();
const { pageLoading, danger, success } = useNotify();
const { forwardFundsTransfer, releaseCheck } = useChecksAction(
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
  clearNewRecords,
} = checkStore;

const { newFundReceipts, newDisbursements } = storeToRefs(checkStore);

onMounted(async () => {
  pageLoading(true, "Loading Account Dashboard...");
  rows.value = await getReports(currentUser.brcode);
  loading.value = false;
  pageLoading(false);
});

const handleShowFundTransfer = (row) => {
  console.log("Show Fund Transfer for row:", row);
};

watch(
  () => branch.brcode,
  async (newBrcode) => {
    loading.value = true;
    rows.value = [];
    rows.value = await getReports(newBrcode);
    loading.value = false;
  }
);

const setTotalByType = (row, type) => {
  if (type == "fundReceipt") {
    return row.TotalIntransitReceivedFunds;
  } else if (type == "disbursement") {
    return row.TotalDV;
  } else if (type == "releasedCheck") {
    return row.TotalReleasedCheck;
  } else if (type == "intransitFunds") {
    return row.TotalIntransitFunds;
  }

  return 0;
};

const fetchData = async (row, type) => {
  const formData = {
    accountnumber: row.AcctNum,
    brcode: row.brcode,
    accountcode: row.AcctCode,
  };

  // mapping for cleaner logic
  const config = {
    fundReceipt: {
      columns: fundReceiptColumns,
      fetch: () => getFundReceipt(formData),
      title: "Fund Transfer Receipts",
    },
    disbursement: {
      columns: disbursementColumn,
      fetch: () => getDisbursement(row.AcctNum, row.brcode),
      title: "Disbursements",
    },
    releasedCheck: {
      columns: releasedCheckColumns,
      fetch: () => getChecks(row.AcctNum, row.brcode),
      title: "Released Checks",
    },
    intransitFunds: {
      columns: fundTransitColumns,
      fetch: () => getTransferChecks(formData),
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
      // const selectedIndex = newDisbursements.findIndex(
      //   (item) =>
      //     item.checknumber == row.checknumber && item.brcode == row.brcode
      // );
    };
  } else if (type === "fundReceipt") {
    cancelAction = () => {
      row.alert_received = 0;

      console.log(row);
    };
  }

  console.log(cancelAction);

  dialog.data = row;
  showConfirmationDialog({
    showConfirm: true,
    confirmAction: () => {
      console.log("Confirmed action for:", type);
    },
    title,
    closeLabel: "Close",
    confirmLabel: "Save",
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
</script>

<template>
  <PageContainer>
    <ConfirmationDialog :dialogData="forwardDialog" />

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
        </template>
      </BaseTable>
    </ContainerDialog>

    <!--DASHBOARD TABLE-->
    <BaseTable :rows="rows" :columns="columns" :loading="loading">
      <template #top>
        <SelectBranch :branch="branch" design="col-xs-12 col-md-5 q-px-sm" />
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
      <template #TotalReleasedCheck="{ row }">
        <BaseChip
          :label="row.TotalReleasedCheck"
          :action="() => handleShowDialog(row, 'releasedCheck')"
        />
      </template>
    </BaseTable>
  </PageContainer>
</template>

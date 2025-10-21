<script setup>
import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { onMounted, reactive, ref } from "vue";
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
const { dialog, showConfirmationDialog } = createModalInstance();

const rows = ref([]);
const tableRows = ref([]);
const tableColumns = ref([]);
const loading = ref(true);
const { getReports } = useDepositStore();
const { pageLoading, danger, success } = useNotify();
const { ParseCurrency } = formatData();
const { getFundReceipt, getDisbursement, getChecks, getTransferChecks } =
  useCheckStore();
const selectedRow = reactive({ type: null, BankName: "", total: 0 });

onMounted(async () => {
  pageLoading(true, "Loading Account Dashboard...");
  rows.value = await getReports();
  loading.value = false;
  pageLoading(false);
});

const handleShowFundTransfer = (row) => {
  console.log("Show Fund Transfer for row:", row);
};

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
  let title = "";
  let total = 0;

  const formData = {
    accountnumber: row.AcctNum,
    brcode: row.brcode,
    accountcode: row.AcctCode,
  };

  if (type == "fundReceipt") {
    tableColumns.value = fundReceiptColumns;
    tableRows.value = await getFundReceipt(formData);
    title = "Fund Transfer Receipts";
  } else if (type == "disbursement") {
    tableColumns.value = disbursementColumn;
    tableRows.value = await getDisbursement(row.AcctNum, row.brcode);
    title = "Disbursements";
  } else if (type == "releasedCheck") {
    tableColumns.value = releasedCheckColumns;
    tableRows.value = await getChecks(row.AcctNum, row.brcode);
    title = "Released Checks";
  } else if (type == "intransitFunds") {
    tableColumns.value = fundTransitColumns;
    tableRows.value = await getTransferChecks(formData);
    title = "Intransit Funds";
  }

  return title;
};

const handleShowDialog = async (row, type) => {
  console.log("Show Dialog for row:", row);

  Object.assign(selectedRow, {
    ...row,
    type: type,
    total: setTotalByType(row, type),
  });

  pageLoading(true, "Fetching Data...");
  const title = await fetchData(row, type);
  pageLoading(false);
  dialog.data = row;
  showConfirmationDialog({
    showConfirm: true,

    confirmAction: () => {},
    title: title,
    closeLabel: "Close",
    confirmLabel: "Save",
  });
};
</script>

<template>
  <PageContainer>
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

        <template #action>
          <BaseIconButton
            v-if="selectedRow.type == 'releasedCheck'"
            icon="arrow_outward"
            @click="() => {}"
            tooltip="Forward Check?"
          />
        </template>
      </BaseTable>
    </ContainerDialog>

    <BaseTable :rows="rows" :columns="columns" :loading="loading">
      <template #intransitFundsReceived="{ row }">
        <BaseChip
          :label="row.TotalIntransitReceivedFunds"
          :action="() => handleShowDialog(row, 'fundReceipt')"
        >
        </BaseChip>
        <!-- <q-badge
          floating
          color="red"
          rounded
          v-if="props.row.alert_intransit"
          >{{ props.row.alert_intransit }}</q-badge
        > -->
      </template>
      <template #disbursement="{ row }">
        <BaseChip
          :label="row.TotalDV"
          :action="() => handleShowDialog(row, 'disbursement')"
        />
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

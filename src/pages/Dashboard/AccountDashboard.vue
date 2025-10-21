<script setup>
import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { onMounted, ref } from "vue";
import { columns } from "./constants/columns";
import { useNotify } from "src/hooks/useNotify";
import BaseChip from "src/components/Base/BaseChip.vue";
import { formatData } from "src/hooks/DataFormatter";

const rows = ref([]);
const loading = ref(true);
const { getReports } = useDepositStore();
const { pageLoading, danger, success } = useNotify();
const { ParseCurrency } = formatData();

onMounted(async () => {
  pageLoading(true, "Loading Account Dashboard...");
  rows.value = await getReports();
  loading.value = false;
  pageLoading(false);
});
</script>

<template>
  <PageContainer>
    <BaseTable :rows="rows" :columns="columns" :loading="loading">
      <template #intransitFundsReceived="{ row }">
        <BaseChip
          :label="row.TotalIntransitReceivedFunds"
          :action="() => console.log('test')"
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
        <BaseChip :label="row.TotalDV" />
      </template>
      <template #BankBalance="{ row }">
        {{ ParseCurrency(row.BankBalance) }}
      </template>
      <template #intransitFunds="{ row }">
        <BaseChip :label="row.TotalIntransitFunds" />
      </template>
      <template #TotalReleasedCheck="{ row }">
        <BaseChip :label="row.TotalReleasedCheck" />
      </template>
    </BaseTable>
  </PageContainer>
</template>

<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import PageContainer from "src/components/PageContainer.vue";
import TableFilter from "./components/TableFilter.vue";
import { useInitialData } from "./composable/useInitialData";
import { useALStore } from "src/stores/Payables/al-store";
import { useNotify } from "src/hooks/useNotify";
import { watchEffect } from "vue";
import { dashboard_column } from "./constants/columns";

const { branch, filter, rows } = useInitialData();
const { getDashboard, printAL } = useALStore();
const { pageLoading } = useNotify();

const handlePrint = async (row) => {
  try {
    pageLoading(true);
    await printAL(row);
    pageLoading(false);
  } catch (e) {
    pageLoading(false);
  }
};

watchEffect(async () => {
  if (filter.datefrom != "" && filter.dateto != "") {
    rows.value = await getDashboard(filter);
  }
});
</script>

<template>
  <PageContainer>
    <BaseTable :rows="rows" :columns="dashboard_column">
      <template #filter>
        <BaseTableFilter>
          <TableFilter :filter="filter" :branch="branch" />
        </BaseTableFilter>
      </template>
      <template #action="{ row }">
        <BaseButton
          color="black"
          icon="print"
          tooltip="print"
          @click="handlePrint(row)"
        />
      </template>
    </BaseTable>
  </PageContainer>
</template>

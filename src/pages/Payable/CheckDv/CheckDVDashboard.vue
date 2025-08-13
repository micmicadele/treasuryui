<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import PageContainer from "src/components/PageContainer.vue";
import TableAction from "./components/TableAction.vue";
import moment from "moment/moment";
import { onMounted, watchEffect } from "vue";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { useNotify } from "src/hooks/useNotify";
import { dashboard_column } from "./constants/columns";
import { getYears } from "src/hooks/useDateFormat";
import { redirect } from "./constants/route-names";
import { useInitialData } from "./composables/useInitilData";
import TableHeader from "./components/TableHeader.vue";

const { branch, rows, select, year } = useInitialData();

const { getDashboard } = useCheckDVStore();
const { getBranches } = useLibraryStore();
const { pageLoading, showNotify } = useNotify();
const { add_page } = redirect();

const handleRedirect = () => {
  if (select.brcode === "1234")
    return showNotify("warning", "Please select branch first!");

  return add_page(select.brcode);
};

onMounted(async () => {
  pageLoading(true);
  const curryear = getYears();
  year.value = curryear.map((year) => {
    return { year: year.toString() };
  });
  const branches = await getBranches();
  branch.value.push({ BrCode: "1234", BrLoc: "All Branches" });
  branch.value.push(...branches);
  select.year = moment().year();
  pageLoading(false);
});

watchEffect(async () => {
  if (select.year && select.brcode) {
    pageLoading(true);
    rows.value = await getDashboard(select);
    pageLoading(false);
  }
});
</script>

<template>
  <PageContainer>
    <BaseTable :rows="rows" :columns="dashboard_column">
      <template #top>
        <BaseButton icon="add" @click="handleRedirect" />
      </template>
      <template #filter>
        <BaseTableFilter>
          <TableHeader :formdata="select" :years="year" :branches="branch" />
        </BaseTableFilter>
      </template>
      <template #action="{ row }">
        <TableAction :row="row" />
      </template>
    </BaseTable>
  </PageContainer>
</template>

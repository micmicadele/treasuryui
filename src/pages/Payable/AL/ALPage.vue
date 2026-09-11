<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import PageContainer from "src/components/PageContainer.vue";
import TableFilter from "./components/TableFilter.vue";
import RedirectDialog from "./components/RedirectDialog.vue";
import { useInitialData } from "./composable/useInitialData";
import { useALStore } from "src/stores/Payables/al-store";
import { useNotify } from "src/hooks/useNotify";
import { onMounted, reactive, ref, watchEffect } from "vue";
import { useRoute } from "vue-router";
import { dashboard_column } from "./constants/columns";
import moment from "moment/moment";
import useAuthStore from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/route-names.js";

const { branch, filter, rows, dialog } = useInitialData();
const { getDashboard, printAL, cancelAL } = useALStore();
const { success, warning } = useNotify();
const { pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const { view_page } = redirect();

const { params } = useRoute();
const loading = ref(false);

const handlePrint = async (row) => {
  loading.value = true;
  pageLoading(loading.value);
  try {
    await printAL(row);
  } catch (e) {
    console.log(e);
  }
  loading.value = false;
  pageLoading(loading.value);
};

const handleCancel = async (row) => {
  loading.value = true;
  pageLoading(loading.value);
  try {
    console.log(row);

    const response = await cancelAL({ ...row, empid: currentUser?.EmpId });

    rows.value = await getDashboard(filter);
    success(response?.data?.message ?? "Successfully cancelled.");
  } catch (e) {
    console.log(e);
    warning(e?.response?.data?.message ?? "Failed to cancel.");
  }
  loading.value = false;
  pageLoading(loading.value);
};

const handleView = (row) => {
  if (row.status == 2)
    return warning("Unable to edit the AL. It has already been cancelled.");
  if (row.status == 1)
    return warning("Unable to edit the AL. It has already been posted.");

  view_page(row);
};

onMounted(async () => {
  loading.value = true;
  pageLoading(loading.value);
  branch.value.push({ value: "1234", label: "All Branches" });
  filter.brcode = params.brcode ?? "1234";
  filter.datefrom = moment().format("YYYY-MM-DD");
  filter.dateto = moment().format("YYYY-MM-DD");
  rows.value = await getDashboard(filter);
  loading.value = false;
  pageLoading(loading.value);
});

watchEffect(async () => {
  if (filter.datefrom != "" && filter.dateto != "") {
    rows.value = await getDashboard(filter);
  }
});
</script>

<template>
  <PageContainer>
    <BaseTable :rows="rows" :loading="loading" :columns="dashboard_column">
      <template #top>
        <BaseButton
          push
          :flat="false"
          :dense="false"
          label="New"
          icon="add"
          @click="() => (dialog.show = true)"
        />
      </template>
      <template #filter>
        <BaseTableFilter>
          <TableFilter :filter="filter" :branch="branch" />
        </BaseTableFilter>
      </template>
      <template #action="{ row }">
        <BaseButton
          color="black"
          icon="visibility"
          tooltip="view"
          @click="handleView(row)"
        />
        <BaseButton
          color="black"
          icon="print"
          tooltip="print"
          @click="handlePrint(row)"
        />
        <BaseButton
          color="black"
          icon="cancel"
          tooltip="cancel"
          @click="handleCancel(row)"
        />
      </template>
    </BaseTable>
  </PageContainer>

  <RedirectDialog :dialog="dialog" @close="() => (dialog.show = false)" />
</template>

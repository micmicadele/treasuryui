<script setup>
import EditingUnavailableDialog from "src/components/EditingUnavailableDialog.vue";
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
import { SessionStorage, useQuasar } from "quasar";

const { branch, filter, rows, dialog } = useInitialData();
const $q = useQuasar();
const { getDashboard, printAL, cancelAL, getALData } = useALStore();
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
  await printAL(row);
  loading.value = false;
  pageLoading(loading.value);
};

const handleCancel = async (row) => {
  loading.value = true;
  pageLoading(loading.value);
  try {
    const response = await cancelAL({ ...row, empid: currentUser?.EmpId });

    rows.value = await getDashboard(filter);
    success(response?.data?.message ?? "Successfully cancelled.");
  } catch (e) {
    warning(e?.response?.data?.message ?? "Failed to cancel.");
  }
  loading.value = false;
  pageLoading(loading.value);
};

const selectedEditBranch = () => {
  const code = String(filter.brcode ?? "").trim();
  return code && code !== "1234" && code !== "undefined" ? code : undefined;
};

const editDisabledReason = (row) => {
  if (row.status == 2) return "Cannot edit cancelled AL.";
  if (row.status == 1 && String(currentUser?.brcode ?? "").trim() !== "001")
    return "Editing disabled — already posted";
  return "";
};

const handleView = async (row) => {
  if (loading.value) return;
  const reason = editDisabledReason(row);
  if (reason) return warning(reason);
  const selectedBranchCode = selectedEditBranch();
  const record = { ...row, brcode: String(row.brcode ?? "").trim(), selectedBranchCode };
  loading.value = true;
  try {
    await getALData(record);
    SessionStorage.set("al-edit-dashboard-filters", {
      brcode: filter.brcode,
      datefrom: filter.datefrom,
      dateto: filter.dateto,
    });
    await view_page(record);
  } catch (error) {
    $q.dialog({
      component: EditingUnavailableDialog,
      componentProps: {
        message: error.response?.data?.message || "Unable to load AL for editing.",
        buttonLabel: "Close",
      },
    });
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  loading.value = true;
  pageLoading(loading.value);
  filter.brcode = params.brcode && params.brcode !== "1234" ? params.brcode : null;
  filter.datefrom = moment().format("YYYY-MM-DD");
  filter.dateto = moment().format("YYYY-MM-DD");
  const savedFilters = SessionStorage.getItem("al-edit-dashboard-filters");
  if (savedFilters) {
    Object.assign(filter, savedFilters);
    SessionStorage.remove("al-edit-dashboard-filters");
  }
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
        <q-btn
          color="black"
          icon="edit"
          dense
          flat
          :disable="!!editDisabledReason(row)"
          @click="handleView(row)"
        >
          <q-tooltip>{{ editDisabledReason(row) || "Edit AL" }}</q-tooltip>
        </q-btn>
        <BaseButton
          color="black"
          icon="print"
          tooltip="Print"
          @click="handlePrint(row)"
        />
        <BaseButton
          color="black"
          icon="cancel"
          tooltip="Cancel"
          @click="handleCancel(row)"
        />
      </template>
    </BaseTable>
  </PageContainer>

  <RedirectDialog :dialog="dialog" @close="() => (dialog.show = false)" />
</template>

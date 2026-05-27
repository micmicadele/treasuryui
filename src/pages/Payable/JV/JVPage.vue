<script setup>
import { onMounted, ref, reactive, watchEffect } from "vue";

import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import BaseButton from "src/components/Base/BaseButton.vue";
import TableFilter from "../AL/components/TableFilter.vue";
import SelectDialog from "./components/SelectDialog.vue";

import { jv_dashboardcolumns } from "./constants/jv-index";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/jv-route-names";

import { useJVStore } from "src/stores/Payables/JV/jv-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useInitialData } from "../AL/composable/useInitialData";
import { useRoute } from "vue-router";
import moment from "moment";

const jvRows = ref([]);
const loading = ref(false);
const { params } = useRoute();

const { success, danger, pageLoading, truncateData, copyText } = useNotify();
const { branch, filter, rows } = useInitialData();
const { jv_edit_page, jv_add_page } = redirect();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const jvStore = useJVStore();
const { fetchAlljvData, cancelJV } = jvStore;

const dialog = reactive({
  show: false,
  title: "Select JV",
  selected: null,
  jvNo: "",
  action: null,
});

const branches = ref([]);

const handleNewJv = () => {
  dialog.jvNo = "";
  dialog.selected = null;
  dialog.show = true;
};

const handleSubmitJV = (payload) => {
  dialog.show = false;

  return jv_add_page({
    brcode: payload.branch,
    jvnum: payload.jvNo,
  });
};

const handleCancelJv = async (row) => {
  loading.value = true;
  pageLoading(loading.value);
  try {
    console.log(row);
    const response = await cancelJV({ ...row, empid: currentUser?.EmpId });

    rows.value = await getJvData(filter);
    success(response?.data?.message ?? "Successfully deleted.");
  } catch (e) {
    console.log(e);
    warning(e?.response?.data?.message ?? "Failed to cancel.");
  }
  loading.value = false;
  pageLoading(loading.value);
};

// const handleCancelJv = async (row) => {
//   loading.value = true;

//   pageLoading(true);

//   try {
//     const response = await cancelJV({
//       brcode: row.brcode,
//       jvnumber: row.jvnumber,
//     });

//     await getJvData();

//     success(response?.data?.message);
//   } catch (e) {
//     console.log(e);

//     danger(e?.response?.data?.message ?? "Failed to cancel.");
//   } finally {
//     loading.value = false;
//     pageLoading(false);
//   }
// };

const getJvData = async () => {
  pageLoading(true);

  try {
    const data = await fetchAlljvData();

    jvRows.value = data;
  } catch (error) {
    console.log(error);

    danger("Failed to fetch Journal Voucher data!");
  } finally {
    pageLoading(false);
  }
};

onMounted(async () => {
  pageLoading(loading.value);
  branch.value.push({ value: "1234", label: "All Branches" });
  filter.brcode = params.brcode ?? "1234";
  filter.datefrom = moment().format("YYYY-MM-DDD");
  filter.dateto = moment().format("YYYY-MM-DD");
  rows.value = await getJvData(filter);
  branches.value = await authStore.fetchBranchAccess();
  pageLoading(loading.value);
});

watchEffect(async () => {
  if (filter.datefrom != "" && filter.dateto != "") {
    rows.value = await getJvData(filter);
  }
});
</script>

<template>
  <PageContainer>
    <BaseTable :columns="jv_dashboardcolumns" :rows="jvRows">
      <template v-slot:top>
        <q-btn push label="New" icon="add" color="primary" @click="handleNewJv">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New JV
          </q-tooltip>
        </q-btn>
        <q-btn-group push class="q-mx-sm">
          <q-btn push label="POST JV" icon="send"></q-btn>
          <q-btn push label="UNPOST" icon="dynamic_feed"></q-btn>
        </q-btn-group>
      </template>

      <template #filter>
        <BaseTableFilter>
          <TableFilter :filter="filter" />
        </BaseTableFilter>
      </template>

      <template v-slot:body-cell-posted="props">
        <q-td :props="props" class="text-center">
          <q-chip
            dense
            size="12px"
            :color="Number(props.row.posted) === 1 ? 'green' : 'grey'"
            text-color="white"
            class="text-uppercase q-px-sm q-py-xs"
          >
            {{ Number(props.row.posted) === 1 ? "Posted" : "Pending" }}
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-particulars="props">
        <q-td :props="props">
          <q-btn
            v-if="props.row.particulars"
            dense
            round
            flat
            icon="content_copy"
            @click="copyText(props.row.particulars)"
          />

          {{
            props.row.particulars
              ? truncateData(props.row.particulars, 24)
              : "Not Indicated"
          }}

          <q-tooltip
            v-if="props.row.particulars"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.particulars }}
          </q-tooltip>
        </q-td>
      </template>

      <template #action="{ row }">
        <BaseButton
          color="black"
          icon="edit"
          tooltip="Edit"
          @click="jv_edit_page(row.jvnumber)"
        />

        <BaseButton
          color="black"
          icon="print"
          tooltip="Print"
          @click="() => success('Print functionality coming soon!')"
        />

        <BaseButton
          color="black"
          icon="cancel"
          tooltip="cancel"
          @click="handleCancelJv"
        />
      </template>
    </BaseTable>

    <SelectDialog
      :dialog="dialog"
      :options="branches"
      @submit-jv="handleSubmitJV"
    />
  </PageContainer>
</template>

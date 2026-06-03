<script setup>
import { onMounted, ref, reactive, watch } from "vue";

import PageContainer from "src/components/PageContainer.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import BaseButton from "src/components/Base/BaseButton.vue";
import TableFilter from "../AL/components/TableFilter.vue";
import ConfirmationDialog from "src/components/ConfirmationDialog.vue";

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
const tableFilter = ref("");
const { params } = useRoute();

const { success, danger, warning, pageLoading, truncateData, copyText } =
  useNotify();
const { branch, filter, rows } = useInitialData();
const { jv_edit_page, jv_add_page } = redirect();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const jvStore = useJVStore();
const { fetchAlljvData, cancelJV, postJV, unpostJV } = jvStore;

const dialog = reactive({
  show: false,
  title: "Select JV",
  selected: null,
  jvNo: "",
  action: null,
  title: "",
  icon: "",
});

const branches = ref([]);
const branchOptions = ref([]);

const filterFn = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    branchOptions.value = branch.value.filter((item) =>
      item.label.toLocaleLowerCase().includes(needle)
    );
  });
};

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

// post jv here
const openPostDialog = (row) => {
  dialog.show = true;
  dialog.selected = row;
  dialog.jvNo = row.jvnumber;

  dialog.title = `Are you sure you want to post JV# <b>${row.jvnumber}</b>?`;
  dialog.icon = "send";

  dialog.action = async () => {
    loading.value = true;
    pageLoading(true);

    try {
      const response = await postJV({
        brcode: row.brcode,
        jvnumber: row.jvnumber,
      });

      await getJvData();

      success(response?.data?.message ?? "JV posted successfully.");
    } catch (e) {
      console.log(e);

      danger(e?.response?.data?.message ?? "Failed to post JV.");
    } finally {
      loading.value = false;
      pageLoading(false);
    }
  };
};

//unpost jv here
const openUnpostDialog = (row) => {
  dialog.show = true;
  dialog.selected = row;
  dialog.jvNo = row.jvnumber;

  dialog.title = `Are you sure you want to unpost JV# <b>${row.jvnumber}</b>`;
  dialog.icon = "dynamic_feed";

  dialog.action = async () => {
    loading.value = true;
    pageLoading(true);

    try {
      const response = await unpostJV({
        brcode: row.brcode,
        jvnumber: row.jvnumber,
        cutoffdate: row.cutoffdate,
      });

      await getJvData();

      success(response?.data?.message ?? "JV unposted successfully.");
    } catch (e) {
      console.log(e);

      danger(e?.response?.data?.message ?? "Failed to unpost JV.");
    } finally {
      loading.value = false;
      pageLoading(false);
    }
  };
};

// cancel jv
const handleCancelJv = (row) => {
  dialog.show = true;
  dialog.selected = row;
  dialog.jvNo = row.jvnumber;

  dialog.title = `Are you sure you want to cancel JV# <b>${row.jvnumber}</b>?`;
  dialog.icon = "cancel";

  dialog.action = async () => {
    loading.value = true;
    pageLoading(true);

    try {
      const response = await cancelJV({
        brcode: row.brcode,
        jvnumber: row.jvnumber,
        empid: currentUser?.EmpId,
      });

      await getJvData();

      success(response?.data?.message ?? "JV cancelled successfully.");
    } catch (e) {
      console.log(e);

      danger(e?.response?.data?.message ?? "Failed to cancel JV.");
    } finally {
      loading.value = false;
      pageLoading(false);
    }
  };
};

// delete function soon, will ask it first
// const handleDeleteJv = async (row) => {
//   loading.value = true;
//   pageLoading(loading.value);
//   try {
//     console.log(row);
//     const response = await cancelJV({ ...row, empid: currentUser?.EmpId });

//     rows.value = await getJvData(filter);
//     success(response?.data?.message ?? "Successfully deleted.");
//   } catch (e) {
//     console.log(e);
//     warning(e?.response?.data?.message ?? "Failed to cancel.");
//   }
//   loading.value = false;
//   pageLoading(loading.value);
// };

const getJvData = async () => {
  try {
    console.log("currentUser", currentUser);
    console.log("EmpId", currentUser?.EmpId);

    const params = {
      empid: currentUser?.EmpId,
      brcode: filter.brcode === "1234" ? "" : filter.brcode,
      fromDate: filter.datefrom,
      toDate: filter.dateto,
    };

    console.log("Sending params:", params);

    const data = await fetchAlljvData(params);

    console.log("Returned data:", data);

    jvRows.value = data;

    return data;
  } catch (error) {
    console.log(error);
    return [];
  }
};

onMounted(async () => {
  pageLoading(loading.value);
  filter.brcode = params.brcode ?? null;
  filter.datefrom = moment().format("YYYY-MM-01");
  filter.dateto = moment().format("YYYY-MM-DD");
  branchOptions.value = branch.value;
  await getJvData();
  branches.value = await authStore.fetchBranchAccess();
  pageLoading(loading.value);
});

watch(
  () => [filter.brcode, filter.datefrom, filter.dateto],
  async ([, newFrom, newTo]) => {
    if (newFrom) {
      if (!newTo || moment(newTo).isBefore(moment(newFrom))) {
        filter.dateto = newFrom;
        return;
      }
    }

    if (newTo) {
      if (!newFrom || moment(newFrom).isAfter(moment(newTo))) {
        filter.datefrom = newTo;
        return;
      }
    }

    await getJvData();
  }
);

watch(
  branch,
  (newBranches) => {
    branchOptions.value = newBranches;
  },
  { deep: true }
);
</script>

<template>
  <PageContainer>
    <q-table
      :dense="$q.screen.lt.md"
      :columns="jv_dashboardcolumns"
      :rows="jvRows"
      :filter="tableFilter"
      :loading="loading"
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      row-key="jvnumber"
      no-data-label="No Records available."
    >
      <template v-slot:top>
        <q-btn push label="New" icon="add" color="primary" @click="handleNewJv">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New JV
          </q-tooltip>
        </q-btn>
      </template>

      <template #filter>
        <BaseTableFilter>
          <TableFilter :branch="branch" :filter="filter" />
        </BaseTableFilter>
      </template>
      <template v-slot:body-cell-posted="props">
        <q-td :props="props" class="text-center">
          <q-chip
            dense
            size="12px"
            :color="props.row.posted === 1 ? 'green' : 'grey'"
            text-color="white"
            class="text-uppercase q-px-sm q-py-xs"
          >
            {{ props.row.posted === 1 ? "Posted" : "Pending" }}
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
          :disable="row.posted == 1"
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
          icon="send"
          tooltip="Post JV"
          :disable="Number(row.posted) === 1"
          @click="openPostDialog(row)"
        />

        <BaseButton
          color="black"
          icon="dynamic_feed"
          tooltip="Unpost JV"
          @click="openUnpostDialog(row)"
        />

        <BaseButton
          color="black"
          icon="cancel"
          tooltip="Cancel JV"
          @click="handleCancelJv(row)"
        />
      </template>
    </q-table>

    <SelectDialog
      :dialog="dialog"
      :options="branches"
      @submit-jv="handleSubmitJV"
    />
  </PageContainer>
  <ConfirmationDialog :dialog="dialog" />
</template>

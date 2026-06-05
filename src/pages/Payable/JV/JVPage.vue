<script setup>
import { onMounted, ref, reactive, watchEffect, watch, computed } from "vue";

import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import BaseButton from "src/components/Base/BaseButton.vue";
import SelectDialog from "./components/SelectDialog.vue";
import TableFilter from "../AL/components/TableFilter.vue";
import ConfirmationDialog from "src/components/ConfirmationDialog.vue";

import { jv_dashboardcolumns } from "./constants/jv-index";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/jv-route-names";

import { useRoute } from "vue-router";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import moment from "moment/moment";

const currentDate = moment().format("YYYY-MM-01");
const endofMonthDate = moment().format("YYYY-MM-DD");
const jvRows = ref([]);
const loading = ref(false);

const { success, danger, pageLoading, truncateData, copyText } = useNotify();
const { jv_edit_page, jv_add_page } = redirect();

const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const jvStore = useJVStore();
const { fetchAlljvData, cancelJV, postJV, unpostJV } = jvStore;
const { fetchLibrary } = useLibrariesStore();

const filter = reactive({
  empid: currentUser?.EmpId,
  brcode: null,
  datefrom: currentDate,
  dateto: endofMonthDate,
});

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
const branchSearch = ref("");

const filteredBranchOptions = computed(() => {
  const needle = branchSearch.value.toLocaleLowerCase();

  if (!needle) return branchOptions.value;

  return branchOptions.value.filter(
    (item) =>
      item.branch_location.toLocaleLowerCase().includes(needle) ||
      item.branch_code.toLocaleLowerCase().includes(needle)
  );
});

const dialogBranchOptions = computed(() =>
  branchOptions.value.map((branch) => ({
    label: branch.branch_location,
    value: branch.branch_code,
  }))
);

const filterFn = (val, update) => {
  update(() => {
    branchSearch.value = val;
  });
};

const normalizeBrcode = (value) =>
  String(value?.branch_code ?? value?.brcode ?? value ?? "").trim();

const normalizeDate = (value) =>
  moment(value).isValid() ? moment(value).format("YYYY-MM-DD") : "";

const isWithinSelectedDateRange = (value, fromDate, toDate) => {
  const rowDate = normalizeDate(value);

  if (!rowDate || !fromDate || !toDate) return true;

  return moment(rowDate).isBetween(fromDate, toDate, "day", "[]");
};

const getDetails = async () => {
  try {
    const response = await fetchLibrary({}, "branches");
    const branches = response?.data ?? [];

    branchOptions.value = branches;
  } catch (error) {
    console.log(error);
    branchOptions.value = [];
  }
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

const openUnpostDialog = (row) => {
  dialog.show = true;
  dialog.selected = row;
  dialog.jvNo = row.jvnumber;

  dialog.title = `Are you sure you want to unpost JV# <b>${row.jvnumber}</b>?`;
  dialog.icon = "dynamic_feed";

  dialog.action = async () => {
    loading.value = true;
    pageLoading(true);
    try {
      const response = await unpostJV({
        brcode: row.brcode,
        jvnumber: row.jvnumber,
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
    dialog.show = false;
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
// });

const branchOptions = ref([]);
const branchSearch = ref("");

const filteredBranchOptions = computed(() => {
  const needle = branchSearch.value.toLocaleLowerCase();

  if (!needle) return branchOptions.value;

  return branchOptions.value.filter(
    (item) =>
      item.branch_location.toLocaleLowerCase().includes(needle) ||
      item.branch_code.toLocaleLowerCase().includes(needle)
  );
});

const dialogBranchOptions = computed(() =>
  branchOptions.value.map((branch) => ({
    label: branch.branch_location,
    value: branch.branch_code,
  }))
);

const filterFn = (val, update) => {
  update(() => {
    branchSearch.value = val;
  });
};

const normalizeBrcode = (value) =>
  String(value?.branch_code ?? value?.brcode ?? value ?? "").trim();

const normalizeDate = (value) =>
  moment(value).isValid() ? moment(value).format("YYYY-MM-DD") : "";

const isWithinSelectedDateRange = (value, fromDate, toDate) => {
  const rowDate = normalizeDate(value);

  if (!rowDate || !fromDate || !toDate) return true;

  return moment(rowDate).isBetween(fromDate, toDate, "day", "[]");
};

const getDetails = async () => {
  try {
    const response = await fetchLibrary({}, "branches");
    const branches = response?.data ?? [];

    branchOptions.value = branches;
  } catch (error) {
    console.log(error);
    branchOptions.value = [];
  }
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

const handleCancelJv = async (row) => {
  loading.value = true;
  pageLoading(loading.value);
  try {
    console.log(row);
    const response = await cancelJV({ ...row, empid: currentUser?.EmpId });

    await getJvData();
    success(response?.data?.message ?? "Successfully deleted.");
  } catch (e) {
    console.log(e);
    danger(e?.response?.data?.message ?? "Failed to cancel.");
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
  loading.value = true;
  pageLoading(true);

  try {
    const brcode = normalizeBrcode(filter.brcode);
    const fromDate = normalizeDate(filter.datefrom);
    const toDate = normalizeDate(filter.dateto);
    const data = await fetchAlljvData({
      brcode: brcode || null,
      empid: filter.empid,
      fromDate,
      toDate,
    });

    jvRows.value = data.filter((row) => {
      const matchesBranch = brcode
        ? normalizeBrcode(row.brcode) === brcode
        : true;
      const matchesDate = isWithinSelectedDateRange(
        row.jvdate,
        fromDate,
        toDate
      );

      return matchesBranch && matchesDate;
    });
  } catch (error) {
    console.log(error);

    danger("Failed to fetch Journal Voucher data!");
  } finally {
    loading.value = false;
    pageLoading(false);
  }
};

onMounted(async () => {
  await getDetails();
  await getJvData();
  pageLoading(false);
});

watchEffect(async () => {
  if (filter.datefrom && filter.dateto) {
    await getDetails();
    await getJvData();
  }
});

watch(
  () => [filter.datefrom, filter.dateto],
  ([newFrom, newTo]) => {
    if (newFrom) {
      if (!newTo) {
        filter.dateto = newFrom;
      } else if (moment(newTo).isBefore(moment(newFrom))) {
        filter.dateto = newFrom;
      }
    }

    if (newTo) {
      if (!newFrom) {
        filter.datefrom = newTo;
      } else if (moment(newFrom).isAfter(moment(newTo))) {
        filter.datefrom = newTo;
      }
    }
  }
);

watch(
  () => [filter.brcode, filter.datefrom, filter.dateto],
  async () => {
    if (!filter.datefrom || !filter.dateto) return;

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
    <BaseTable :columns="jv_dashboardcolumns" :rows="jvRows" :loading="loading">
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
          <q-card style="min-width: 250px">
            <q-card-section class="q-gutter-sm">
              <q-select
                dense
                outlined
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                clearable
                v-model="filter.brcode"
                :options="filteredBranchOptions"
                option-label="branch_location"
                @filter="filterFn"
                option-value="branch_code"
                emit-value
                map-options
                label="Select Branch"
                :null-value="null"
              />
              <q-input
                clearable
                dense
                outlined
                v-model="filter.datefrom"
                mask="####-##-##"
                label="JV Date From"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="filter.datefrom" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>

              <q-input
                clearable
                dense
                outlined
                v-model="filter.dateto"
                mask="####-##-##"
                label="JV Date To"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="filter.dateto" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-card-section>
          </q-card>
        </BaseTableFilter>
      </template>

      <template #posted="{ row }">
        <q-chip
          dense
          size="12px"
          :color="Number(row.posted) === 1 ? 'green' : 'orange'"
          text-color="white"
          class="text-uppercase q-px-sm q-py-xs"
        >
          {{ Number(row.posted) === 1 ? "Posted" : "Pending" }}
        </q-chip>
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
    </BaseTable>
  </PageContainer>
  <ConfirmationDialog :dialog="dialog" />
  <!-- <SelectDialog
    :dialog="dialog"
    :options="dialogBranchOptions"
    @submit-jv="handleSubmitJV"
  /> -->

  <SelectDialog
    :dialog="dialog"
    :options="dialogBranchOptions"
    @submit-jv="handleSubmitJV"
  />
</template>

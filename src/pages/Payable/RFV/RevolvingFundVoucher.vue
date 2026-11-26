<script setup>
import EditingUnavailableDialog from "src/components/EditingUnavailableDialog.vue";
import { api } from "src/boot/axios";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import PageContainer from "src/components/PageContainer.vue";
import { computed, onMounted, ref, watch, reactive } from "vue";
import { useReportStore } from "src/stores/Payables/rfv-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { useQuasar, date, SessionStorage } from "quasar";
import { columns } from "./constants/columns";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "./constants/route-name";
import SelectDialog from "./components/SelectDialog.vue";
import ChecksDialog from "./components/ChecksDialog.vue";
import SelectCheckDialog from "./components/SelectCheckDialog.vue";
import { useLink } from "vue-router";
import moment from "moment";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";

const $q = useQuasar();
const unpostingBusy = ref(false);
const requestedRfvs = ref(new Set());
const rfvKey = (row) => `${String(row.brcode).trim()}/${row.rfvnum}`;
const canRequestUnposting = (row) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const month = `${parts.find((p) => p.type === "year").value}-${
    parts.find((p) => p.type === "month").value
  }`;
  return (
    Number(row.posted) === 1 &&
    Number(row.cancelled || 0) === 0 &&
    String(row.rfvdate).slice(0, 7) === month
  );
};
const requestUnposting = (row) => {
  if (!canRequestUnposting(row) || unpostingBusy.value) return;
  $q.dialog({
    title: `Request unposting of RFV #${row.rfvnum}`,
    message:
      "Enter the reason for requesting unposting. An RFV approver will review this request.",
    prompt: {
      model: "",
      type: "textarea",
      rows: 2,
      dense: true,
      isValid: (value) => value.trim().length > 0 && value.length <= 2000,
    },
    cancel: true,
    persistent: true,
    ok: { label: "Submit request", color: "primary" },
  }).onOk(async (reason) => {
    unpostingBusy.value = true;
    try {
      const response = await api.post("/treasury/rfv/unposting-requests", {
        brcode: String(row.brcode).trim(),
        rfvnum: String(row.rfvnum),
        requested_by: String(authStore.getSessionStorage()?.EmpId ?? ""),
        reason: reason.trim(),
      });
      requestedRfvs.value.add(rfvKey(row));
      $q.notify({ type: "positive", message: response.data.message });
    } catch (error) {
      if (error.response?.status === 409) requestedRfvs.value.add(rfvKey(row));
      $q.notify({
        type: "negative",
        message:
          error.response?.data?.message ||
          "Unable to submit RFV unposting request.",
      });
    } finally {
      unpostingBusy.value = false;
    }
  });
};
const authStore = useAuthStore();
const canEditPosted =
  String(authStore.getSessionStorage()?.brcode ?? "").trim() === "001";
const brCode = ref(null);
const rfvNumber = ref("");
const alNumber = ref("");
const rrfNumber = ref("");
const reportStore = useReportStore();
const branches = ref([]);
const checkDetails = ref([]);
const today = moment().format("YYYY-MM-01");
const endofMonthDate = moment().format("YYYY-MM-DD");

const dumpBr = ref([]);
const brCodeError = ref(false);
const loading = ref(true);
const rows = ref([]);
const filter = ref("");
const isHOAccount = ref(false);
const loadingForm = ref(false);
const dateTo = ref(endofMonthDate);
const dateFrom = ref(today);
const vatable = ref(false);
let initialRows = [];
const routeTo = redirect();
const empid = ref("");
const is_new = ref(false);
const is_check = ref(false);
const is_select_check = ref(false);
const checks = ref([]);
const { fetchLibrary } = useLibrariesStore();
const dialog = reactive({
  show: false,
  title: "Select Branch",
  branch_selection: true,
  action: null,
  selected: null,
  uid: null,
});

const selectCheckDialog = reactive({
  show: false,
  title: "Select Branch",
  branch_selection: true,
  action: null,
  selected: null,
  uid: null,
});

const getBranches = async () => {
  const current_user = await authStore.getSessionStorage();

  empid.value = current_user.EmpId;
  const response = await reportStore.getBranches(current_user.EmpId);
  // branches.value = response;
  branches.value = dumpBr.value = await authStore.fetchBranchAccess();
  return response;
};
const handleCheck = async () => {
  is_select_check.value = true;
  is_check.value = false;
  selectCheckDialog.show = true;
  dialog.show = false;
  is_new.value = false;
};
const handleAction = async (type) => {
  is_new.value = true;
  is_check.value = false;
  dialog.show = true;

  dialog.action = () => {
    const br_details = branches.value.find(
      (br) => br.value === dialog.selected
    );

    switch (type) {
      case "post":
        if (br_details) {
          // routeTo.post_page(br_details);
          replenishRFV(br_details);
        } else {
          $q.notify({
            type: "negative",
            message: "Please select a branch before posting.",
          });
          return;
        }
        break;

      default:
        if (br_details) {
          addNew(br_details);
        } else {
          $q.notify({
            type: "negative",
            message: "Please select a branch before adding.",
          });
          return;
        }
        break;
    }

    dialog.show = false;
    is_new.value = false;
  };
};

const replenishRFV = async (br_details) => {
  const response = await reportStore.replenishRFV(br_details.value);

  if (response.message) {
    $q.notify({
      type: "negative",
      message: response.message,
    });
  } else {
    checkDialog(response, br_details.value, br_details.label);
    loading.value = true;
    try {
      rows.value = await reportStore.fetchAllData(
        empid.value,
        brCode.value,
        dateFrom.value,
        dateTo.value
      );
      initialRows = [...rows.value];
    } catch (err) {
      console.error("Error reloading data:", err);
    } finally {
      loading.value = false;
    }
  }
};

const addNew = (br_details) => {
  routeTo.add_page({
    branch_code: br_details.value,
    branch_location: br_details.label,
  });
};

const checkDialog = async (data, brcode) => {
  is_check.value = true;
  dialog.show = true;
  checks.value = data.checks;
  dialog.title = "UN-Printed Check";
  dialog.action = async () => {
    routeTo.replenish(brcode);
  };
};
const filterFn = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    branches.value = dumpBr.value.filter(
      (v) => v["label"].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const updateVat = async (rfvNumber, vatable) => {
  const response = await reportStore.updateVat(rfvNumber, vatable);
  return response;
};
const filteredRows = computed(() => {
  if (!filter.value) return rows.value;
  return rows.value.filter((row) =>
    String(row.rfvnum).toLowerCase().includes(filter.value.toLowerCase())
  );
});

const editRFV = async (row) => {
  if (loadingForm.value) return;
  loadingForm.value = true;
  const selectedBranchCode = brCode.value || undefined;
  try {
    await reportStore.fetchRowData({
      ...row,
      brcode: String(row.brcode ?? "").trim(),
      selectedBranchCode,
    });
    SessionStorage.set("rfv-edit-dashboard-filters", {
      brcode: brCode.value,
      dateFrom: dateFrom.value,
      dateTo: dateTo.value,
      search: filter.value,
    });
    await routeTo.edit_page({ ...row, selectedBranchCode });
  } catch (error) {
    $q.dialog({
      component: EditingUnavailableDialog,
      componentProps: {
        message:
          error.response?.data?.message || "Unable to load RFV for editing.",
        buttonLabel: "Close",
      },
    });
  } finally {
    loadingForm.value = false;
  }
};

const confirmAction = async (action, row) => {
  if (action === "edit") return editRFV(row);
  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure you want to ${action} this RFV?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(async () => {
    switch (action) {
      case "print":
        loadingForm.value = true; // start loading

        await reportStore.printRfv(row.rfvnum, row.brcode);
        await reportStore.print2307(row.rfvnum, row.brcode);
        loadingForm.value = false;
        break;
      case "print-rrf":
        loadingForm.value = true; // start loading
        console.log(row);
        await reportStore.printRRF({
          rrf_number: row.rrfnum,
          branch_code: row.brcode,
          type: "POST",
        });
        loadingForm.value = false;
        break;
      case "replenish":
        loadingForm.value = true;
    }
  });
};
watch(
  [brCode, dateFrom, dateTo],
  async ([newBrCode, newDateFrom, newDateTo]) => {
    if (!newBrCode && !newDateFrom && !newDateTo) {
      rows.value = [...initialRows];
      return;
    }

    loading.value = true;
    try {
      rows.value = await reportStore.fetchAllData(
        empid.value,
        newBrCode,
        newDateFrom,
        newDateTo
      );
    } catch (err) {
      console.error("Error fetching filtered data:", err);
      rows.value = [];
    } finally {
      loading.value = false;
    }
  }
);
watch(filter, async (newVal) => {
  if (
    newVal &&
    filter.value.length > 0 &&
    !brCode.value &&
    !dateFrom.value &&
    !dateTo.value
  ) {
    rows.value = await reportStore.searchRFV(empid.value, filter.value);
  }
  if (!filter.value && !brCode.value && !dateFrom.value && !dateTo.value) {
    rows.value = [...initialRows];
  }
});
watch(dateFrom, (newVal) => {
  if (newVal && !dateTo.value) {
    const endOfMonth = date.endOfDate(newVal, "month");
    dateTo.value = date.formatDate(endOfMonth, "YYYY-MM-DD");
  }
});
watch(dateTo, (newVal) => {
  if (newVal && !dateFrom.value) {
    dateFrom.value = newVal;
  }
});

watch(
  () => brCode.value,
  (newVal) => {
    dialog.selected = newVal || null;
  }
);

watch(
  () => dialog.selected,
  (newVal) => {
    if (selectCheckDialog.selected !== newVal) {
      selectCheckDialog.selected = newVal;
    }
    brCode.value = newVal || null;
  }
);

watch(
  () => selectCheckDialog.selected,
  (newVal) => {
    if (dialog.selected !== newVal) {
      dialog.selected = newVal;
    }
    brCode.value = newVal || null;
  }
);

watch(
  () => brCode.value,
  (newVal) => {
    if (dialog.selected !== newVal) {
      dialog.selected = newVal;
    }
    if (selectCheckDialog.selected !== newVal) {
      selectCheckDialog.selected = newVal;
    }
  }
);

onMounted(async () => {
  loadingForm.value = true;
  await getBranches();
  const savedFilters = SessionStorage.getItem("rfv-edit-dashboard-filters");
  if (savedFilters) {
    brCode.value = savedFilters.brcode;
    dateFrom.value = savedFilters.dateFrom;
    dateTo.value = savedFilters.dateTo;
    filter.value = savedFilters.search;
    SessionStorage.remove("rfv-edit-dashboard-filters");
  }
  initialRows = await reportStore.fetchAllData(
    empid.value,
    brCode.value,
    dateFrom.value,
    dateTo.value
  );
  rows.value = [...initialRows];
  loadingForm.value = false;
});
</script>

<template>
  <PageContainer>
    <q-table
      :dense="$q.screen.lt.md"
      :rows="filteredRows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loadingForm"
      :rows-per-page-options="[10, 20]"
      :no-data-label="
        loading
          ? 'Loading...'
          : 'Try using filter on the right side of `Search`'
      "
    >
      <template v-slot:top>
        <div class="row items-center full-width">
          <!-- Left: New Button -->
          <div v-if="!isHOAccount" class="row no-wrap items-center q-mr-md">
            <q-btn
              push
              label="New"
              icon="add"
              color="primary"
              @click="handleAction('new')"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Add New Revolving Fund Voucher
              </q-tooltip>
            </q-btn>
            <q-btn-group push class="q-mx-sm">
              <q-btn
                push
                label="Replenish RFV"
                icon="send"
                @click="handleAction('post')"
              />
              <q-btn
                push
                label="RFV Check"
                icon="list_alt"
                @click="handleCheck()"
              />
            </q-btn-group>
          </div>
          <!-- Right: Search + Filter -->
          <div
            class="row items-center q-gutter-sm no-wrap justify-end"
            style="flex: 1"
          >
            <!-- Search -->
            <q-input
              dense
              debounce="300"
              placeholder="Search"
              outlined
              v-model="filter"
              style="max-width: 250px"
              class="q-mr-sm"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input>

            <!-- Filter Button -->
            <BaseTableFilter>
              <q-card style="min-width: 250px">
                <q-card-section class="q-gutter-sm">
                  <q-select
                    dense
                    outlined
                    clearable
                    use-input
                    fill-input
                    hide-selected
                    @filter="filterFn"
                    v-model="brCode"
                    :options="branches"
                    option-label="label"
                    option-value="value"
                    emit-value
                    map-options
                    label="Select Branch"
                    :null-value="null"
                  />
                  <q-input
                    clearable
                    dense
                    outlined
                    v-model="dateFrom"
                    mask="####-##-##"
                    placeholder="Date From"
                  >
                    <template v-slot:append>
                      <q-icon name="event" class="cursor-pointer">
                        <q-popup-proxy
                          transition-show="scale"
                          transition-hide="scale"
                        >
                          <q-date v-model="dateFrom" mask="YYYY-MM-DD" />
                        </q-popup-proxy>
                      </q-icon>
                    </template>
                  </q-input>

                  <q-input
                    clearable
                    dense
                    outlined
                    v-model="dateTo"
                    mask="####-##-##"
                    placeholder="Date To"
                  >
                    <template v-slot:append>
                      <q-icon name="event" class="cursor-pointer">
                        <q-popup-proxy
                          transition-show="scale"
                          transition-hide="scale"
                        >
                          <q-date v-model="dateTo" mask="YYYY-MM-DD" />
                        </q-popup-proxy>
                      </q-icon>
                    </template>
                  </q-input>
                </q-card-section>
                <q-separator />
              </q-card>
            </BaseTableFilter>
          </div>
        </div>
      </template>
      <template v-slot:body-cell-posted="props">
        <q-td :props="props" class="text-center">
          <q-chip
            dense
            size="12px"
            :color="props.row.posted == 1 ? 'green' : 'grey'"
            text-color="white"
            class="text-uppercase q-px-sm q-py-xs"
          >
            {{ props.row.posted == 1 ? "Posted" : "Pending" }}
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-actions="props">
        <q-td align="left">
          <q-btn
            color="black"
            icon="edit"
            dense
            flat
            :disable="props.row.posted == 1 && !canEditPosted"
            @click="confirmAction('edit', props.row)"
          >
            <q-tooltip
              v-if="props.row.posted == 0 || canEditPosted"
              content-class="bg-grey-9 text-white"
              :offset="[5, 5]"
            >
              Edit RFV
            </q-tooltip>

            <q-tooltip
              v-else
              content-class="bg-grey-9 text-white"
              :offset="[5, 5]"
            >
              Editing disabled — already posted
            </q-tooltip>
          </q-btn>
          <q-btn-dropdown class="q-ml-xs" flat dense color="dark" icon="print">
            <q-list>
              <q-item
                clickable
                v-close-popup
                @click="confirmAction('print', props.row)"
              >
                <q-item-section avatar>
                  <q-avatar icon="print" color="primary" text-color="white" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Print RFV</q-item-label>
                </q-item-section>
              </q-item>

              <q-item
                clickable
                v-if="props.row.rrfnum"
                v-close-popup
                @click="confirmAction('print-rrf', props.row)"
              >
                <q-item-section avatar>
                  <q-avatar icon="print" color="primary" text-color="white" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Print RRF</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <q-btn
            v-if="canRequestUnposting(props.row)"
            flat
            dense
            color="orange-9"
            icon="settings_backup_restore"
            aria-label="Request RFV unposting"
            :disable="unpostingBusy || requestedRfvs.has(rfvKey(props.row))"
            @click="requestUnposting(props.row)"
          >
            <q-tooltip>{{
              requestedRfvs.has(rfvKey(props.row))
                ? "Unposting request pending"
                : "Request unposting"
            }}</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <LoadingComponent :isSubmitting="loadingForm" />
    <SelectDialog :dialog="dialog" :options="branches" v-if="is_new" />
    <ChecksDialog :dialog="dialog" :checks="checks" v-if="is_check" />
    <SelectCheckDialog
      :dialog="selectCheckDialog"
      :options="branches"
      v-if="is_select_check"
    />
  </PageContainer>
</template>

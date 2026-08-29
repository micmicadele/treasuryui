<script setup>
import moment from "moment";
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import ConfirmationDialog from "src/components/Dialog/ConfirmationDialog.vue";
import SelectDialog from "../DV/components/SelectDialog.vue";
import { createModalInstance } from "src/composables/dialogs/createModalInstance";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { useNotify } from "src/hooks/useNotify";
import { useSIDRMonitoringStore } from "src/stores/Payables/sidr-monitoring-store";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { sidrMonitoringColumns } from "./constants/columns";
import {
  normalizeSidrHandoffRows,
  saveSidrHandoff,
} from "./helpers/sidr-handoff";

const $q = useQuasar();
const router = useRouter();
const notify = useNotify();
const { fetchLibrary } = useLibrariesStore();
const sidrStore = useSIDRMonitoringStore();
const jvStore = useJVStore();
const { dialog: deleteDialog, showConfirmationDialog: showDeleteDialog } =
  createModalInstance();
const currentDate = moment().format("YYYY-MM-01");
const endofMonthDate = moment().format("YYYY-MM-DD");

const utility = reactive({
  filter: "",
  brcode: null,
  fromDate: currentDate,
  toDate: endofMonthDate,
  view: "all",
  loading: false,
});

const data = reactive({
  rows: [],
});

const selectedRows = ref([]);

const options = reactive({
  branch: { main: [], dump: [] },
});

const dialog = reactive({
  show: false,
  type: "",
  action: null,
  modelData: { brcode: "" },
});

const jvDialog = reactive({
  show: false,
  brcode: "",
  jvNo: "",
  rows: [],
  loading: false,
});

const jvNumberInput = ref(null);
const loadRowsRequestId = ref(0);

// Show the branch name beside the JV number field.
const jvBranchName = computed(() => {
  const branch = options.branch.dump.find(
    (item) =>
      String(item.branch_code ?? "").trim() === String(jvDialog.brcode ?? "").trim()
  );

  return branch?.branch_location || jvDialog.brcode;
});

// Add row numbers and row keys for the dashboard table.
const normalizeRows = (rows = []) =>
  rows.map((row, index) => ({
    index: index + 1,
    rowKey: `${String(row.brcode ?? "").trim()}-${String(row.transnum ?? "").trim()}`,
    ...row,
  }));

// Keep one copy of each branch in the filter list.
const normalizeBranches = (branches = []) => {
  const branchMap = new Map();

  branches.forEach((branch) => {
    const code = String(branch.branch_code ?? "").trim();

    if (code && !branchMap.has(code)) {
      branchMap.set(code, branch);
    }
  });

  return Array.from(branchMap.values());
};

// Gather the current filters before loading the list.
const getPayload = () => ({
  brcode: utility.brcode,
  fromDate: utility.fromDate,
  toDate: utility.toDate,
});

// Load the SIDR list and skip old results if the user changed filters quickly.
const loadRows = async (type = "all") => {
  const requestId = ++loadRowsRequestId.value;

  utility.view = type;
  utility.loading = true;
  selectedRows.value = [];

  try {
    const response = await sidrStore.fetchDashboard(getPayload());

    if (requestId !== loadRowsRequestId.value) {
      return;
    }

    data.rows = normalizeRows(Array.isArray(response) ? response : response?.data || []);
  } catch (error) {
    if (requestId !== loadRowsRequestId.value) {
      return;
    }

    data.rows = [];
    notify.showNotify(
      "negative",
      error?.response?.data?.message || "Failed to load SIDR entries."
    );
  } finally {
    if (requestId === loadRowsRequestId.value) {
      utility.loading = false;
    }
  }
};

// Ask for a branch, then open the SIDR add form.
const addEntry = () => {
  dialog.show = true;
  dialog.type = "new-sidr";
  dialog.action = (brcode) => {
    dialog.show = false;
    router.push({
      name: "treasury-route-sidr-monitoring-add",
      params: { brcode },
    });
  };
};

// Open the SIDR edit form for the selected row.
const editEntry = (entry) => {
  router.push({
    name: "treasury-route-sidr-monitoring-edit",
    params: {
      brcode: String(entry.brcode ?? "").trim(),
      transnum: String(entry.transnum ?? "").trim(),
    },
  });
};

// Delete the SIDR row and tell the API to save it in history.
const deleteEntry = (entry) => {
  showDeleteDialog({
    title: "Are you sure you want to delete this SIDR entry?",
    type: "delete",
    confirmLabel: "Yes",
    closeLabel: "Cancel",
    confirmAction: async () => {
      utility.loading = true;

      try {
        const response = await sidrStore.deleteEntry(
          {
            brcode: entry.brcode,
            transnum: entry.transnum,
          },
          sidrStore.createHistory("delete", {
            brcode: entry.brcode,
            transnum: entry.transnum,
            referencenum: entry.referencenum,
            referencedoc: entry.referencedoc,
          })
        );

        notify.showNotify("positive", response.message);
        loadRows(utility.view);
      } catch (error) {
        notify.showNotify(
          "negative",
          error?.response?.data?.message || "Unable to delete SIDR entry."
        );
        utility.loading = false;
      }
    },
  });
};

// Filter the branch choices while the user types.
const filterBranch = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    options.branch.main = options.branch.dump.filter(
      (branch) =>
        branch.branch_location.toLocaleLowerCase().indexOf(needle) > -1 ||
        branch.branch_code.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

// Selected rows must belong to the same supplier and document type.
const rowGroupKey = (row) =>
  `${String(row.tin ?? "").trim()}-${String(row.referencedoc ?? "").trim()}`;

// List the selected transaction numbers for the history record.
const getTransnums = (rows = []) =>
  rows.map((row) => String(row.transnum ?? "").trim()).filter(Boolean);

// Check if the selected SIDR rows can be used for JV or DV.
const validateSelectedRows = (target) => {
  if (!selectedRows.value.length) {
    notify.showNotify("warning", "Please select at least one SIDR entry.");
    return [];
  }

  const group = rowGroupKey(selectedRows.value[0]);
  const hasMixedGroup = selectedRows.value.some((row) => rowGroupKey(row) !== group);

  if (hasMixedGroup) {
    notify.showNotify(
      "warning",
      "Please select entries with the same supplier TIN and reference type."
    );
    return [];
  }

  if (
    target === "jv" &&
    selectedRows.value.some((row) => String(row.jvnumber ?? "").trim() !== "")
  ) {
    notify.showNotify("warning", "The selected SI/DR has an existing JV Number.");
    return [];
  }

  if (
    target === "dv" &&
    selectedRows.value.some((row) => String(row.dvnumber ?? "").trim() !== "")
  ) {
    notify.showNotify("warning", "The selected SI/DR has an existing DV Number.");
    return [];
  }

  return normalizeSidrHandoffRows(selectedRows.value);
};

// Put the cursor back on the JV number field after an error.
const focusJvNumber = () => {
  jvNumberInput.value?.focus?.();
};

// Show what went wrong and keep the JV box open.
const failJvNumber = (message) => {
  notify.showNotify("warning", message);
  focusJvNumber();

  return false;
};

// Ask first when the user enters a reserved JV series.
const confirmReservedSeries = () =>
  new Promise((resolve) => {
    $q.dialog({
      title: "Reserved JV Number",
      message:
        "Please be informed that you will be using a reserved JV number.\n\nNote: You will not be required by the system to enter input/wtax mandatory information.\n\nDo you wish to continue?",
      cancel: true,
      persistent: true,
    })
      .onOk(() => resolve(true))
      .onCancel(() => resolve(false))
      .onDismiss(() => resolve(false));
  });

// Check the JV number before sending the SIDR rows to JV.
const validateJvNumber = async (jvNo) => {
  const arrjvno = String(jvNo || "").split("-");

  if (!/^\d{4}-\d{2}-\d+$/.test(String(jvNo || "")) || arrjvno.length !== 3) {
    return failJvNumber(
      "JV No. is required and must be in the format YYYY-MM-SERIES!"
    );
  }

  const [year, month, series] = arrjvno;
  const yearNumber = parseInt(year, 10);
  const monthNumber = parseInt(month, 10);
  const seriesNumber = parseInt(series, 10);

  if (yearNumber < 2000 || yearNumber > 2100) {
    return failJvNumber(`Invalid JV number [YEAR]! ${year}`);
  }

  if (month.length !== 2 || monthNumber <= 0 || monthNumber > 12) {
    return failJvNumber("Invalid JV number [MONTH]!");
  }

  if (series.length < 2 || seriesNumber <= 0 || seriesNumber > 1000) {
    return failJvNumber("Invalid JV number [SERIES]!");
  }

  if ([6, 40, 99].includes(seriesNumber)) {
    const confirmed = await confirmReservedSeries();

    if (!confirmed) {
      jvDialog.jvNo = "";
      focusJvNumber();

      return false;
    }
  }

  return true;
};

// Prepare selected SIDR rows and ask where to make the JV.
const sendToJV = () => {
  const rows = validateSelectedRows("jv");

  if (!rows.length) {
    return;
  }

  jvDialog.brcode = rows[0].brcode;
  jvDialog.jvNo = "";
  jvDialog.rows = rows;
  jvDialog.show = true;
};

// Remember the selected SIDR rows, then open the JV form.
const continueToJV = async () => {
  const jvNo = String(jvDialog.jvNo || "").trim();

  if (jvDialog.loading) {
    return;
  }

  const valid = await validateJvNumber(jvNo);

  if (!valid) {
    return;
  }

  jvDialog.loading = true;

  try {
    const existsResult = await jvStore.checkJvExists({
      brcode: jvDialog.brcode,
      jvnumber: jvNo,
    });

    if (!existsResult.success) {
      failJvNumber(existsResult.message);
      return;
    }

    const cutoffResult = await jvStore.checkCutOffPosted({
      brcode: jvDialog.brcode,
      jvnumber: jvNo,
    });

    if (!cutoffResult.success) {
      failJvNumber(cutoffResult.message);
      return;
    }
  } finally {
    jvDialog.loading = false;
  }

  saveSidrHandoff(
    "jv",
    jvDialog.rows,
    sidrStore.createHistory("make-jv", {
      brcode: jvDialog.brcode,
      jvnumber: jvNo,
      transnums: getTransnums(jvDialog.rows),
    })
  );
  jvDialog.show = false;

  router.push({
    name: "treasury-route-jv-add",
    query: { brcode: jvDialog.brcode, jvnum: jvNo },
  });
};

// Remember the selected SIDR rows, then open the DV form.
const sendToDV = () => {
  const rows = validateSelectedRows("dv");

  if (!rows.length) {
    return;
  }

  saveSidrHandoff(
    "dv",
    rows,
    sidrStore.createHistory("make-dv", {
      brcode: rows[0].brcode,
      transnums: getTransnums(rows),
    })
  );
  router.push({
    name: "treasury-route-dv-add",
    params: { brcode: rows[0].brcode },
  });
};

watch(
  () => [utility.fromDate, utility.toDate],
  ([newFrom, newTo]) => {
    if (newFrom) {
      if (!newTo) {
        utility.toDate = newFrom;
      } else if (moment(newTo).isBefore(moment(newFrom))) {
        utility.toDate = newFrom;
      }
    }

    if (newTo) {
      if (!newFrom) {
        utility.fromDate = newTo;
      } else if (moment(newFrom).isAfter(moment(newTo))) {
        utility.fromDate = newTo;
      }
    }
  }
);

watch(
  () => [utility.brcode, utility.fromDate, utility.toDate],
  () => {
    loadRows(utility.view);
  }
);

onMounted(async () => {
  utility.loading = true;

  try {
    const response = await fetchLibrary({}, "branches");
    const branches = normalizeBranches(response.data);
    options.branch.main = branches;
    options.branch.dump = branches;
  } catch (error) {
    options.branch.main = options.branch.dump = [];
  }

  utility.loading = false;
  loadRows();
});
</script>

<template>
  <PageWrapper>
    <ConfirmationDialog :dialogData="deleteDialog" />
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.rows"
      :columns="sidrMonitoringColumns"
      row-key="rowKey"
      selection="multiple"
      v-model:selected="selectedRows"
      :filter="utility.filter"
      :loading="utility.loading"
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      :no-data-label="
        utility.loading
          ? 'Loading...'
          : 'Try using filter on the right side of `Search`'
      "
    >
      <template v-slot:top>
        <q-btn
          push
          label="New"
          icon="add"
          color="primary"
          @click="addEntry"
        />

        <q-btn-group push class="q-mx-sm">
          <q-btn push label="For JV" icon="receipt_long" @click="sendToJV" />
          <q-btn push label="For DV" icon="request_quote" @click="sendToDV" />
        </q-btn-group>

        <q-space />

        <q-input
          v-model="utility.filter"
          dense
          debounce="300"
          placeholder="Search"
          class="q-mr-sm"
          outlined
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>

        <BaseTableFilter>
          <q-card style="min-width: 250px">
            <q-card-section class="q-gutter-sm">
              <q-select
                dense
                outlined
                clearable
                fill-input
                hide-selected
                use-input
                v-model="utility.brcode"
                @filter="filterBranch"
                :options="options.branch.main"
                option-label="branch_location"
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
                v-model="utility.fromDate"
                mask="####-##-##"
                placeholder="Date From"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy transition-show="scale" transition-hide="scale">
                      <q-date v-model="utility.fromDate" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>

              <q-input
                clearable
                dense
                outlined
                v-model="utility.toDate"
                mask="####-##-##"
                placeholder="Date To"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy transition-show="scale" transition-hide="scale">
                      <q-date v-model="utility.toDate" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-card-section>
            <q-separator />
          </q-card>
        </BaseTableFilter>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td align="center">
          <q-btn
            color="black"
            icon="edit"
            dense
            flat
            @click="editEntry(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit SIDR Entry
            </q-tooltip>
          </q-btn>
          <q-btn
            color="negative"
            icon="delete"
            dense
            flat
            @click="deleteEntry(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete SIDR Entry
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>

      <template v-slot:no-data="{ message }">
        <div class="full-width row flex-center text-black q-gutter-sm">
          <span>{{ message }}</span>
        </div>
      </template>
    </q-table>

    <SelectDialog
      :dialog="dialog"
      :options="{
        data: options.branch.main,
        props: { optionLabel: 'branch_location', optionValue: 'branch_code' },
        key: 'brcode',
      }"
      v-if="dialog.type == 'new-sidr'"
    />

    <q-dialog v-model="jvDialog.show" persistent>
      <q-card style="min-width: 420px; max-width: 90vw">
        <q-card-section class="row items-center justify-center text-center">
          <div class="col">
            <span class="q-ml-sm text-h6">Enter JV Number</span>
          </div>
        </q-card-section>

        <q-separator />

        <div class="q-pa-md">
          <div class="row q-mt-sm q-mb-md">
            <q-input
              outlined
              class="col-12"
              label="Branch"
              :model-value="jvBranchName"
              readonly
            >
              <template v-slot:prepend>
                <q-icon name="inventory_2" />
              </template>
            </q-input>
          </div>

          <div class="row q-mt-sm">
            <q-input
              ref="jvNumberInput"
              id="sidr-jv-number"
              outlined
              autofocus
              class="col-12"
              label="JV No."
              v-model.trim="jvDialog.jvNo"
              :disable="jvDialog.loading"
              @keyup.enter="continueToJV"
            >
              <template v-slot:prepend>
                <q-icon name="numbers" />
              </template>
            </q-input>
          </div>

          <q-card-actions align="right" class="q-pt-md">
            <q-btn
              dense
              flat
              label="Cancel"
              color="red"
              :disable="jvDialog.loading"
              v-close-popup
            />

            <q-btn
              dense
              flat
              label="Okay"
              color="primary"
              :loading="jvDialog.loading"
              @click="continueToJV"
            />
          </q-card-actions>
        </div>
      </q-card>
    </q-dialog>

    <LoadingComponent :isSubmitting="utility.loading" />
  </PageWrapper>
</template>

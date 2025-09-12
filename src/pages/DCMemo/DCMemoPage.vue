<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import ConfirmationDialog from "src/components/ConfirmationDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch, computed } from "vue";
import { dc_columns, wout_action } from "./constants/columns";
import { redirect } from "./constants/route-names.js";
import { useNotify } from "src/hooks/useNotify";
import { useDCMemoStore } from "src/stores/dcmemo-store/dcmemo-store";

const selected_cols = ref(dc_columns);
const is_new = ref(false);
const selected = ref([]);
const dateFrom = ref(null);
const dateTo = ref(null);
const brCode = ref(null);
const authStore = useAuthStore();
const auth_user = authStore.getSessionStorage();
const notify = useNotify();
const dump_rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const dcmemoStore = useDCMemoStore();
const link = redirect();
const branches = ref([]);
const today = new Date();
const current_month = String(today.getMonth() + 1).padStart(2, "0");
const current_year = String(today.getFullYear());
const open_selection = ref(false);

const dialog = reactive({
  show: false,
  title: "Select Branch",
  branch_selection: true,
  action: null,
  selected: null,
  uid: null,
});

const handleNewDialog = (type) => {
  is_new.value = true;
  dialog.show = true;

  switch (type) {
    case "post":
      dialog.branch_selection = false;
      dialog.title = "Enter Branch and Temporary RPCF #";
      dialog.action = () =>
        confirmAction("post", dialog.selected.brcode, dialog.uid, null);
      break;
    default:
      dialog.branch_selection = true;
      dialog.title = "Select branch to create new DC Memo";
      dialog.action = () => addNew(dialog.selected.brcode);
      break;
  }
};

const addNew = (brcode) => {
  is_new.value = true;
  if (
    dialog.selected == null ||
    brcode == undefined ||
    brcode == null ||
    brcode == ""
  ) {
    notify.showNotify("warning", "Please select branch.");
    return;
  }

  link.add_page(brcode);
};

const handlePrePostSelection = async () => {
  open_selection.value = !open_selection.value;

  if (open_selection.value == false) {
    selected.value = [];
    rows.value = [...dump_rows.value];
    selected_cols.value = [...dc_columns];
    console.log(open_selection.value);
  } else {
    selected_cols.value = [...wout_action];
    console.log(open_selection.value);
  }
};

const confirmAction = async (type, brcode, id, row = null) => {
  dialog.show = true;
  is_new.value = false;

  switch (type) {
    case "cancel":
      dialog.icon = "cancel";
      dialog.title = "Do you want to cancel this Debit Memo?";
      dialog.action = () => cancelMemo(id);
      break;
    case "edit":
      dialog.icon = "edit";
      dialog.title = "Do you want to edit this Debit Memo?";
      dialog.action = () => link.edit_page(id);
      break;
    case "print-ledger":
      dialog.icon = "print";
      dialog.title = "Do you want to post this Ledger?";
      dialog.action = () => printLedger(id);
      break;
    case "print-memo":
      dialog.icon = "print";
      dialog.title = "Do you want to print this Debit Memo?";
      dialog.action = () => printMemo(id);
      break;
  }
};

const cancelMemo = async (brcode, id) => {
  notify.pageLoading(true, "Cancelling Memo...");

  const response = await dcmemoStore.dashboard_action(id, "cancel");

  if (response.status == 200) {
    notify.showNotify("positive", `${response.data.message}`);
    dump_rows.value = await dcmemoStore.fetchDatas(`memos`);
    rows.value = [...dump_rows.value];
  }
};

const printMemo = async (dmcm_no) => {
  notify.pageLoading(true, "Printing DC Memo...");

  const formPrint = {
    dmcm_no: dmcm_no?.trim?.() ?? dmcm_no,
  };

  try {
    const response = await dcmemoStore.printing("dcmemo", formPrint);
    const { responseURL } = response.request;

    window.open(
      `${responseURL}`,
      `dc-memo-printing`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    console.error("Error printing report:", error);
  }

  notify.pageLoading(false);
};

const printLedger = async (dmcm_no) => {
  notify.pageLoading(true, "Printing Ledger...");

  const formPrint = {
    dmcm_no: dmcm_no?.trim?.() ?? dmcm_no,
  };

  try {
    const response = await dcmemoStore.printing("print-3", formPrint);
    const { responseURL } = response.request;

    window.open(
      `${responseURL}`,
      `dc-memo-printing`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    console.error("Error printing report:", error);
  }

  notify.pageLoading(false);
};

const rows = computed(() => {
  let filtered = dump_rows.value;

  if (open_selection.value) {
    filtered = filtered.filter(
      (item) => item.posted === "0" && item.cancelled === "0"
    );
  }

  const selectedIds = selected.value.map((row) => row.dmcm_no);
  return filtered.slice().sort((a, b) => {
    const aSelected = selectedIds.includes(a.dmcm_no);
    const bSelected = selectedIds.includes(b.dmcm_no);

    if (aSelected && !bSelected) return -1;
    if (!aSelected && bSelected) return 1;
    return 0;
  });
});

watch(
  [brCode, dateFrom, dateTo],
  async ([newBrCode, newDateFrom, newDateTo]) => {
    if (!newBrCode && !newDateFrom && !newDateTo) {
      rows.value = [...dump_rows.value];
      return;
    }

    notify.pageLoading(true, "Fetching filtered data...");
    rows.value = [];

    try {
      rows.value = dump_rows.value.some((item) => {
        const matchesBrCode = newBrCode ? item.brcode === newBrCode : true;
        const matchesDateFrom = newDateFrom
          ? new Date(item.TransDate) >= new Date(newDateFrom)
          : true;
        const matchesDateTo = newDateTo
          ? new Date(item.TransDate) <= new Date(newDateTo)
          : true;

        return matchesBrCode && matchesDateFrom && matchesDateTo;
      });
    } catch (e) {
      console.error("Error fetching filtered data:", e);
      rows.value = [];
    }

    notify.pageLoading(false);
  }
);

onMounted(async () => {
  notify.pageLoading(true, "Loading...");

  dump_rows.value = [];
  branches.value = await authStore.fetchBranchAccess(auth_user.EmpId);

  dump_rows.value = await dcmemoStore.fetchDatas(`memos`);
  rows.value = [...dump_rows.value];

  notify.pageLoading(false);
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="selected_cols"
      row-key="dmcm_no"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      :no-data-label="loading ? 'Loading...' : 'No records found.'"
      :selection="open_selection == true ? 'multiple' : 'none'"
      v-model:selected="selected"
    >
      <template v-slot:top>
        <q-btn
          push
          label="New"
          icon="add"
          color="primary"
          @click="link.add_page()"
        />

        <q-space />
        <q-input
          borderless
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>

        <BaseTableFilter>
          <q-card style="min-width: 250px">
            <q-card-section class="q-gutter-sm">
              <!-- Branch Code -->
              <q-select
                dense
                outlined
                clearable
                v-model="brCode"
                :options="branches"
                option-label="label"
                option-value="value"
                emit-value
                map-options
                label="Select Branch"
                :null-value="null"
              />

              <!-- Date From -->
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

              <!-- Date To -->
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
      </template>

      <template v-slot:body-cell-status="props">
        <q-td>
          <ChipStatus :status="props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            class="q-mx-xs"
            v-if="props.row.status == 0"
            @click="confirmAction(`edit`, props.row.brcode, props.row.dmcm_no)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>

          <q-btn
            dense
            round
            flat
            icon="cancel"
            align="center"
            class="q-mx-xs"
            @click="
              confirmAction(`cancel`, props.row.brcode, props.row.dmcm_no)
            "
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel
            </q-tooltip>
          </q-btn>

          <q-btn-dropdown class="q-ml-xs" outline color="dark" icon="print">
            <!-- RRF -->
            <q-list>
              <q-item
                clickable
                v-close-popup
                @click="
                  confirmAction(
                    `print-memo`,
                    props.row.brcode,
                    props.row.dmcm_no
                  )
                "
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="adf_scanner"
                    color="primary"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Print Memo</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>

            <!-- DMCM -->
            <q-list>
              <q-item
                clickable
                v-close-popup
                @click="
                  confirmAction(
                    `print-ledger`,
                    props.row.brcode,
                    props.row.dmcm_no
                  )
                "
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="receipt_long"
                    color="primary"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Print Ledger</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </q-td>
      </template>

      <!-- no records -->
      <template v-slot:no-data="{ message }">
        <div class="full-width row flex-center text-black q-gutter-sm">
          <span> {{ message }} </span>
        </div>
      </template>
    </q-table>
  </PageWrapper>

  <ConfirmationDialog :dialog="dialog" :options="branches" v-if="!is_new" />
</template>

<script setup>
import { onMounted, ref, reactive, watchEffect, watch, computed } from "vue";

import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import BaseButton from "src/components/Base/BaseButton.vue";
import SelectDialog from "./components/SelectDialog.vue";
import TableFilter from "../AL/components/TableFilter.vue";
import ConfirmationDialog from "src/components/ConfirmationDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

import { jv_dashboardcolumns } from "./constants/jv-index";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/jv-route-names";

import { useRoute } from "vue-router";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import moment from "moment/moment";
import { useJvPrintRunner } from "./composables/useJvPrintRunner";

const currentDate = moment().format("YYYY-MM-01");
const endofMonthDate = moment().format("YYYY-MM-DD");
const jvRows = ref([]);
const loading = ref(false);
const { params } = useRoute();
const tableFilter = ref("");

const { success, danger, pageLoading, truncateData, copyText } = useNotify();
const { jv_edit_page, jv_add_page } = redirect();
const { printJvForms } = useJvPrintRunner({ danger });

const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const jvStore = useJVStore();
const {
  fetchAlljvData,
  postJV,
  createApprovalRequest,
} = jvStore;
const { fetchLibrary } = useLibrariesStore();

const filter = reactive({
  empid: currentUser?.EmpId,
  brcode: params.brcode || null,
  datefrom: currentDate,
  dateto: endofMonthDate,
});

const dialog = reactive({
  show: false,
  selected: null,
  jvNo: "",
  action: null,
  title: "",
  icon: "",
  type: "",
});

const approvalRequest = reactive({
  show: false,
  selected: null,
  action: "",
  reason: "",
  submitting: false,
});

const getApprovalActionLabel = (action) => action;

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

const filterFn = (val, update) => {
  update(() => {
    branchSearch.value = val;
  });
};

const normalizeBrcode = (value) =>
  String(value?.branch_code ?? value?.brcode ?? value ?? "").trim();

const isStatusOne = (value) => Number(value) === 1;
const isStatusZero = (value) => Number(value) === 0;
const isCancelledJv = (row) => isStatusOne(row.cancelled);
const isPostedJv = (row) => isStatusOne(row.posted);
const isPostedByHoJv = (row) =>
  isStatusZero(row.posted) &&
  isStatusZero(row.cancelled) &&
  isStatusZero(row.temporaryjv);
const isPendingJv = (row) =>
  isStatusZero(row.posted) &&
  isStatusZero(row.cancelled) &&
  isStatusOne(row.temporaryjv);

const getJvPostingStatus = (row) => {
  if (isCancelledJv(row)) return "Cancelled";
  if (isPostedJv(row)) return "Posted";
  if (isPostedByHoJv(row)) return "Posted by HO";
  if (isPendingJv(row)) return "Pending";

  return "";
};

const getJvPostingStatusColor = (row) => {
  if (isCancelledJv(row)) return "red";
  if (isPostedJv(row)) return "green";
  if (isPostedByHoJv(row)) return "blue-grey";
  if (isPendingJv(row)) return "orange";

  return "grey";
};

const canPostJv = (row) =>
  isPendingJv(row);
const canEditJv = (row) =>
  isStatusZero(row.posted) &&
  isStatusZero(row.cancelled);

const resolveSelectedBranchCode = (value) => {
  const normalized = normalizeBrcode(value);
  const selectedBranch = branchOptions.value.find(
    (branch) =>
      normalizeBrcode(branch.branch_code) === normalized ||
      String(branch.branch_location || "").trim() === normalized
  );

  return selectedBranch?.branch_code || normalized;
};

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

    branchOptions.value = branches.filter(
      (branch, index, self) =>
        self.findIndex(
          (item) => normalizeBrcode(item.branch_code) === normalizeBrcode(branch.branch_code)
        ) === index
    );
  } catch (error) {
    console.log(error);
    branchOptions.value = [];
  }
};

const dialogBranchOptions = computed(() =>
  branchOptions.value.map((branch) => ({
    label: branch.branch_location,
    value: branch.branch_code,
  }))
);

const handleNewJv = () => {
  dialog.jvNo = "";
  dialog.selected = null;
  dialog.title = "Select JV";
  dialog.icon = "";
  dialog.action = null;
  dialog.type = "select";
  dialog.show = true;
};

const handleSubmitJV = (payload) => {
  dialog.show = false;

  return jv_add_page({
    brcode: resolveSelectedBranchCode(payload.branch),
    jvnum: payload.jvNo,
    // branchLocation: payload.branchLocation,  ----will fix this later, just want to move forward with the flow first
  });
};

// post jv here
const openPostDialog = (row) => {
  if (!canPostJv(row)) {
    danger("Only pending JVs can be posted.");
    return;
  }

  dialog.show = true;
  dialog.type = "confirm";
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
        empid: currentUser?.EmpId,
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

const openApprovalRequestDialog = (row, action) => {
  approvalRequest.show = true;
  approvalRequest.selected = row;
  approvalRequest.action = action;
  approvalRequest.reason = "";
};

const closeApprovalRequestDialog = () => {
  approvalRequest.show = false;
  approvalRequest.selected = null;
  approvalRequest.action = "";
  approvalRequest.reason = "";
};

const submitApprovalRequest = async () => {
  const row = approvalRequest.selected;
  const reason = approvalRequest.reason.trim();

  if (!row) return;

  if (!reason) {
    danger("Reason for request is required.");
    return;
  }

  approvalRequest.submitting = true;
  loading.value = true;

  try {
    const requestedAction = approvalRequest.action;
    const requestedActionLabel = getApprovalActionLabel(requestedAction);
    const response = await createApprovalRequest({
      brcode: row.brcode,
      branch: row.branchLocation,
      jvnumber: row.jvnumber,
      requested_by: String(currentUser?.EmpId ?? ""),
      reason,
      requested_action: requestedAction,
    });

    await getJvData();
    closeApprovalRequestDialog();

    success(
      response?.data?.message ??
        `JV ${requestedActionLabel} request submitted for approval.`
    );
  } catch (e) {
    console.log(e);

    danger(
      e?.response?.data?.message ??
        e?.response?.data?.error ??
        "Failed to submit JV approval request."
    );
  } finally {
    approvalRequest.submitting = false;
    loading.value = false;
  }
};

const openPrintDialog = (row) => {
  dialog.show = true;
  dialog.type = "confirm";
  dialog.selected = row;
  dialog.jvNo = row.jvnumber;

  dialog.title = `Are you sure you want to print JV# <b>${row.jvnumber}</b>?`;
  dialog.icon = "print";

  dialog.action = async () => {
    dialog.show = false;

    await handlePrintJv(row);
  };
};

const handlePrintJv = async (row) => {
  loading.value = true;

  const formData = {
    jvnumber: row.jvnumber,
    brcode: normalizeBrcode(row.brcode),
    posted: isPostedJv(row) ? 1 : 0,
    cancelled: isCancelledJv(row) ? 1 : 0,
    temporaryjv: isStatusOne(row.temporaryjv) ? 1 : 0,
    isDraft: isPendingJv(row),
    empid: currentUser?.EmpId,
  };

  try {
    await printJvForms(formData);
  } catch (error) {
    console.log(error);
    danger("Failed to print JV");
  } finally {
    loading.value = false;
  }
};

const handleEditJV = (row) => {
  dialog.show = true;
  dialog.type = "confirm";
  dialog.selected = row;
  dialog.jvNo = row.jvnumber;

  dialog.title = `Are you sure you want to edit JV# <b>${row.jvnumber}</b>?`;
  dialog.icon = "edit";

  dialog.action = async () => {
    dialog.show = false;

    jv_edit_page(row.jvnumber, row.brcode);
  };
};

const getJvData = async () => {
  loading.value = true;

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
  }
};

onMounted(async () => {
  await getDetails();
  await getJvData();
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
          :color="getJvPostingStatusColor(row)"
          text-color="white"
          class="text-uppercase q-px-sm q-py-xs"
        >
          {{ getJvPostingStatus(row) }}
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
          :disable="!canEditJv(row)"
          @click="handleEditJV(row)"
        />

        <BaseButton
          color="black"
          icon="print"
          tooltip="Print"
          @click="openPrintDialog(row)"
        />

        <q-btn
          dense
          flat
          color="black"
          icon="send"
          :disable="!isPendingJv(row)"
          @click="openPostDialog(row)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Post JV
          </q-tooltip>
        </q-btn>

        <BaseButton
          color="black"
          icon="dynamic_feed"
          tooltip="Unpost JV"
          :disable="row.posted == 0"
          @click="openApprovalRequestDialog(row, 'Unpost')"
        />

        <BaseButton
          color="black"
          icon="cancel"
          tooltip="Delete JV"
          :disable="row.posted == 1"
          @click="openApprovalRequestDialog(row, 'Delete')"
        />

        <!-- Delete JV uses the cancellation flow for voiding JV transactions. -->
      </template>
    </BaseTable>
  </PageContainer>
  <ConfirmationDialog v-if="dialog.type === 'confirm'" :dialog="dialog" />
  <q-dialog v-model="approvalRequest.show" persistent>
    <q-card style="width: 520px; max-width: 92vw">
      <q-card-section class="row items-center">
        <q-avatar icon="approval" color="primary" text-color="white" />
        <div class="q-ml-sm">
          Request {{ getApprovalActionLabel(approvalRequest.action) }} for JV#
          <b>{{ approvalRequest.selected?.jvnumber }}</b>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none q-gutter-sm">
        <q-input
          :model-value="approvalRequest.selected?.branchLocation || ''"
          dense
          outlined
          readonly
          label="Branch"
        />
        <q-input
          :model-value="approvalRequest.selected?.jvnumber || ''"
          dense
          outlined
          readonly
          label="JV Number"
        />
        <q-input
          :model-value="currentUser?.wname || String(currentUser?.EmpId ?? '')"
          dense
          outlined
          readonly
          label="Requested By"
        />
        <q-input
          v-model="approvalRequest.reason"
          dense
          outlined
          autofocus
          autogrow
          type="textarea"
          label="Reason for Request"
          :rules="[(val) => !!String(val || '').trim() || 'Reason is required']"
        />
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="Close"
          color="red"
          :disable="approvalRequest.submitting"
          @click="closeApprovalRequestDialog"
        />
        <q-btn
          dense
          flat
          label="Submit Request"
          color="primary"
          :loading="approvalRequest.submitting"
          @click="submitApprovalRequest"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
  <LoadingComponent :isSubmitting="loading" />
  <SelectDialog
    v-if="dialog.type === 'select'"
    :dialog="dialog"
    :formdata="{}"
    :options="dialogBranchOptions"
    @submit-jv="handleSubmitJV"
  />
</template>

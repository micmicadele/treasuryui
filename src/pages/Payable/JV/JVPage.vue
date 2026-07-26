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
import { usePrintPopup } from "./composables/usePrintPopup";
import {
  JV_PRINT_POPUP_SIZE,
  PRINT_POPUP_OFFSET,
} from "src/constants/printDefaults";

const currentDate = moment().format("YYYY-MM-01");
const endofMonthDate = moment().format("YYYY-MM-DD");
const jvRows = ref([]);
const loading = ref(false);
const { params } = useRoute();
const tableFilter = ref("");

const { success, danger, pageLoading, truncateData, copyText } = useNotify();
const { jv_edit_page, jv_add_page } = redirect();
const {
  getBlobErrorMessage,
  openPrintWindow,
  showPrintError,
  showPrintWindow,
} = usePrintPopup({ danger });

const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const jvStore = useJVStore();
const {
  fetchAlljvData,
  cancelJV,
  postJV,
  unpostJV,
  deleteJV,
  printJV,
  printJvAr,
  printJvDetail,
  printJvDvTransfer,
  printJvDvTransferSummary,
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

const shouldPrintTransferSummary = (brcode) =>
  ["003", "011"].includes(normalizeBrcode(brcode));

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

    branchOptions.value = branches;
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

// unpost jv here
const openUnpostDialog = (row) => {
  dialog.show = true;
  dialog.type = "confirm";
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
        empid: currentUser?.EmpId,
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

// cancel jv here
const handleCancelJv = (row) => {
  dialog.show = true;
  dialog.type = "confirm";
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
  pageLoading(true);

  const formData = {
    jvnumber: row.jvnumber,
    brcode: normalizeBrcode(row.brcode),
    posted: Number(row.posted) === 1 ? 1 : 0,
    cancelled: Number(row.cancelled) === 1 ? 1 : 0,
    isDraft: Number(row.posted) !== 1,
    empid: currentUser?.EmpId,
  };

  const posx = Math.max(window.screenX + PRINT_POPUP_OFFSET, 0);
  const posy = Math.max(window.screenY + PRINT_POPUP_OFFSET, 0);
  const jvWindow = openPrintWindow(
    `JV_${formData.jvnumber}`,
    `${JV_PRINT_POPUP_SIZE},left=${posx},top=${posy}`
  );
  const jvDetailWindow = openPrintWindow(
    `JVDetail_${formData.jvnumber}`,
    `${JV_PRINT_POPUP_SIZE},left=0,top=0`
  );
  const jvTransferWindow = openPrintWindow(
    `JV_Transfer_${formData.jvnumber}`,
    `${JV_PRINT_POPUP_SIZE},left=0,top=${posy}`
  );
  const jvTransferSummaryWindow = shouldPrintTransferSummary(formData.brcode)
    ? openPrintWindow(
        `JV_Transfer_Summary_${formData.jvnumber}`,
        `${JV_PRINT_POPUP_SIZE},left=${posx},top=0`
      )
    : null;
  const jvArWindow = openPrintWindow(
    `JVUGP_${formData.jvnumber}`,
    `${JV_PRINT_POPUP_SIZE},left=100,top=${posy}`
  );

  try {
    const printJobs = [
      {
        title: `JV_${formData.jvnumber}`,
        print: printJV,
        popup: jvWindow,
        required: true,
        fallback: "Failed to print JV",
      },
      {
        title: `JVDetail_${formData.jvnumber}`,
        print: printJvDetail,
        popup: jvDetailWindow,
        required: false,
        fallback: "Failed to print JV Detail",
      },
      {
        title: `JV_transfer1_${formData.jvnumber}`,
        print: printJvDvTransfer,
        popup: jvTransferWindow,
        required: false,
        fallback: "Failed to print JV Transfer",
      },
      ...(shouldPrintTransferSummary(formData.brcode)
        ? [
            {
              title: `JV_transfer_summary_${formData.jvnumber}`,
              print: printJvDvTransferSummary,
              popup: jvTransferSummaryWindow,
              required: false,
              fallback: "Failed to print JV Transfer Summary",
            },
          ]
        : []),
      {
        title: `JVUGP_${formData.jvnumber}`,
        print: printJvAr,
        popup: jvArWindow,
        required: false,
        fallback: "Failed to print JV AR",
      },
    ];

    for (const job of printJobs) {
      try {
        const response = await job.print(formData);

        showPrintWindow(job.popup, job.title, response);
      } catch (error) {
        if (!job.required) {
          console.log(error);
          if (error?.response?.status === 404) {
            job.popup?.close?.();
            continue;
          }

          await showPrintError(job.popup, error, job.fallback);
          continue;
        }

        job.popup?.close?.();
        const message = await getBlobErrorMessage(error, job.fallback);

        danger(message);
      }
    }
  } catch (error) {
    console.log(error);
    const message = await getBlobErrorMessage(error, "Failed to print JV");

    danger(message);
  } finally {
    loading.value = false;
    pageLoading(false);
  }
};

// Delete JV
const handleDeleteJv = (row) => {
  dialog.show = true;
  dialog.type = "confirm";
  dialog.selected = row;
  dialog.jvNo = row.jvnumber;

  dialog.title = `Are you sure you want to delete JV# <b>${row.jvnumber}</b>?`;
  dialog.icon = "delete";

  dialog.action = async () => {
    loading.value = true;

    try {
      const response = await deleteJV({
        brcode: row.brcode,
        jvnumber: row.jvnumber,
        empid: currentUser?.EmpId,
      });

      await getJvData();

      success(response?.data?.message ?? "JV deleted successfully.");
    } catch (e) {
      console.log(e.response);

      danger(
        e?.response?.data?.message ??
          e?.response?.data?.error ??
          e?.message ??
          "Failed to delete JV."
      );
    } finally {
      loading.value = false;
      dialog.show = false;
    }
  };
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
          :color="
            Number(row.cancelled) === 1
              ? 'red'
              : Number(row.posted) === 1
              ? 'green'
              : 'orange'
          "
          text-color="white"
          class="text-uppercase q-px-sm q-py-xs"
        >
          {{
            Number(row.cancelled) === 1
              ? "Cancelled"
              : Number(row.posted) === 1
              ? "Posted"
              : "Pending"
          }}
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
          :disable="row.posted == 1 || Number(row.cancelled) === 1"
          @click="handleEditJV(row)"
        />

        <BaseButton
          color="black"
          icon="print"
          tooltip="Print"
          @click="openPrintDialog(row)"
        />

        <BaseButton
          color="black"
          icon="send"
          tooltip="Post JV"
          :disable="Number(row.posted) === 1 || Number(row.cancelled) === 1"
          @click="openPostDialog(row)"
        />

        <BaseButton
          color="black"
          icon="dynamic_feed"
          tooltip="Unpost JV"
          :disable="row.posted == 0"
          @click="openUnpostDialog(row)"
        />

        <BaseButton
          color="black"
          icon="cancel"
          tooltip="Cancel JV"
          :disable="row.posted == 1"
          @click="handleCancelJv(row)"
        />

        <BaseButton
          color="black"
          icon="delete"
          tooltip="Delete JV"
          :disable="row.posted == 1"
          @click="handleDeleteJv(row)"
        />
      </template>
    </BaseTable>
  </PageContainer>
  <ConfirmationDialog v-if="dialog.type === 'confirm'" :dialog="dialog" />
  <LoadingComponent :isSubmitting="loading" />
  <SelectDialog
    v-if="dialog.type === 'select'"
    :dialog="dialog"
    :formdata="{}"
    :options="dialogBranchOptions"
    @submit-jv="handleSubmitJV"
  />
</template>

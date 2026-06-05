<script setup>
import { computed, ref, watch } from "vue";
import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import {
  jvEntryTotals,
  money,
  normalizeJvEntries,
} from "../helpers/jv-entry";
import { buildTransferExpensePayload } from "../helpers/transfer-expense";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  brcode: {
    type: String,
    default: "",
  },
  bookdate: {
    type: String,
    default: "",
  },
  jvNo: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["apply", "loading", "update:modelValue"]);

const $q = useQuasar();
const notify = useNotify();
const jvStore = useJVStore();

const loading = ref(false);
const loadingPanel = ref(false);
const previewRows = ref([]);
const extractedRows = ref([]);
const extractedPayload = ref(null);
const previewTotals = ref({
  debit: 0,
  credit: 0,
});
const showPreview = ref(false);

const isOpen = computed({
  get: () => props.modelValue && (loadingPanel.value || showPreview.value),
  set: (value) => {
    if (!value) {
      loadingPanel.value = false;
      showPreview.value = false;
    }

    emit("update:modelValue", value);
  },
});

const mapPreviewRows = (rows) => normalizeJvEntries(rows || [], "transfer");

const summary = computed(() => ({
  total_debit: previewTotals.value.debit,
  total_credit: previewTotals.value.credit,
}));

const selectedBrcode = computed(() => String(props.brcode || "").trim());
const selectedBookdate = computed(() => String(props.bookdate || "").trim());
const transferBookdate = computed(() =>
  previousMonthDate(selectedBookdate.value)
);

const previousMonthDate = (value) => {
  const [month, day, year] = String(value || "").split("/");

  if (!month || !day || !year) return value;

  const currentMonth = Number(month);
  const currentDay = Number(day);
  const currentYear = Number(year);

  if (!currentMonth || !currentDay || !currentYear) return value;

  const target = new Date(currentYear, currentMonth - 2, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0
  ).getDate();
  const targetDay = Math.min(currentDay, lastDay);

  return `${String(target.getMonth() + 1).padStart(2, "0")}/${String(
    targetDay
  ).padStart(2, "0")}/${target.getFullYear()}`;
};

const columns = [
  {
    name: "accountCode",
    label: "Account Code",
    field: "accountCode",
    align: "left",
  },
  {
    name: "accountName",
    label: "Account Name",
    field: "accountName",
    align: "left",
  },
  { name: "debit", label: "Debit", field: "formattedDebit", align: "right" },
  { name: "credit", label: "Credit", field: "formattedCredit", align: "right" },
];

const resetPreview = () => {
  previewRows.value = [];
  extractedRows.value = [];
  extractedPayload.value = null;
  previewTotals.value = {
    debit: 0,
    credit: 0,
  };
};

const validateTransferForm = () => {
  if (!selectedBrcode.value) {
    notify.showNotify("warning", "Branch is required for Transfer Expense.");
    return false;
  }

  if (!selectedBookdate.value) {
    notify.showNotify("warning", "Book Entry Date is required.");
    return false;
  }

  return true;
};

const extractTransferExpense = async () => {
  if (!validateTransferForm()) return;

  // Extraction stays in temporary preview state. Existing JV arrays/state are
  // untouched until the user clicks APPLY JV.
  loadingPanel.value = true;
  showPreview.value = false;
  loading.value = true;
  emit("loading", true);

  try {
    const extracted = await jvStore.transferExpense({
      brcode: selectedBrcode.value,
      bookdate: transferBookdate.value,
    });

    extractedPayload.value = extracted;
    extractedRows.value = mapPreviewRows(extracted.data);

    const finalTransfer = buildTransferExpensePayload({
      expenses: extractedRows.value,
      branch: selectedBrcode.value,
      jvNo: props.jvNo,
    });

    previewRows.value = normalizeJvEntries(
      finalTransfer.entries,
      "transfer-preview"
    );
    previewTotals.value = jvEntryTotals(previewRows.value);
    showPreview.value = true;

    notify.showNotify(
      "positive",
      extracted.message || "Transfer expense extracted successfully."
    );
  } catch (error) {
    const message =
      error?.response?.data?.message || "Unable to extract Transfer Expense.";
    notify.showNotify("negative", message);
    emit("update:modelValue", false);
  } finally {
    loading.value = false;
    loadingPanel.value = false;
    emit("loading", false);
  }
};

const confirmExtractTransferExpense = () => {
  if (!validateTransferForm()) {
    isOpen.value = false;
    return;
  }

  // Frontend modernization: Quasar dialog replaces prompt/confirm while using
  // formData.bookEntryDate from the parent form, never $("#bookdate").val().
  $q.dialog({
    title: "Transfer Expense",
    message: "Extract transfer expense entries for the selected branch and book date?",
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      extractTransferExpense();
    })
    .onCancel(() => {
      showPreview.value = false;
      emit("update:modelValue", false);
    });
};

const applyToJv = () => {
  if (!extractedRows.value.length) {
    notify.showNotify("warning", "No transfer expense entries to apply.");
    return;
  }

  // Apply is the only point where the parent JV state is updated. This keeps
  // the extraction preview non-mutating and reviewable.
  emit("apply", {
    entries: extractedRows.value,
    particulars: extractedPayload.value?.meta?.particulars,
    bookdate: extractedPayload.value?.meta?.bookdate,
  });
  resetPreview();
  notify.showNotify("positive", "Transfer expense entries applied to JV.");
  isOpen.value = false;
};

watch(isOpen, (opened) => {
  if (!opened) {
    loadingPanel.value = false;
    showPreview.value = false;
  }
});

watch(
  () => props.modelValue,
  (opened) => {
    if (!opened) {
      loadingPanel.value = false;
      showPreview.value = false;
      return;
    }

    confirmExtractTransferExpense();
  }
);
</script>

<template>
  <q-dialog v-model="isOpen" persistent>
    <q-card class="transfer-dialog">
      <q-card-section class="row items-center q-pb-sm">
        <div class="text-h6">Transfer Expense</div>

        <q-space />

        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div v-if="loadingPanel" class="transfer-loading-panel">
          <q-inner-loading showing color="primary">
            <q-spinner size="42px" color="primary" />
            <div class="q-mt-md text-grey-8">Extracting transfer expense...</div>
          </q-inner-loading>
        </div>

        <q-table
          v-else
          flat
          bordered
          dense
          row-key="id"
          :rows="previewRows"
          :columns="columns"
          :rows-per-page-options="[0]"
          :pagination="{ rowsPerPage: 0 }"
          hide-bottom
          hide-pagination
          no-data-label="No transfer expense entries yet."
        >
          <template v-slot:bottom-row>
            <q-tr v-if="previewRows.length" class="transfer-total-row">
              <q-td colspan="2" class="text-right text-weight-bold">
                TOTAL:
              </q-td>
              <q-td class="text-right text-weight-bold">
                {{ money(summary.total_debit) }}
              </q-td>
              <q-td class="text-right text-weight-bold">
                {{ money(summary.total_credit) }}
              </q-td>
            </q-tr>
          </template>
        </q-table>
      </q-card-section>

      <q-separator />

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat color="grey-7" label="Cancel" v-close-popup />
        <q-btn
          color="positive"
          icon="playlist_add_check"
          label="Apply JV"
          :disable="loading || !previewRows.length"
          @click="applyToJv"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.transfer-dialog {
  width: min(980px, 96vw);
  max-width: 96vw;
}

.transfer-total-row {
  background: #f7f8fa;
}

.transfer-loading-panel {
  min-height: 180px;
  position: relative;
}

</style>

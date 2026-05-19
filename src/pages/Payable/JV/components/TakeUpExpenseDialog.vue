<script setup>
import { computed, ref, watch } from "vue";
import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import {
  money,
  normalizeTakeUpExpensePayload,
  takeUpExpenseJvNo,
  takeUpExpenseTotals,
} from "../helpers/take-up-expense";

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
const previewPayload = ref(null);
const showPreview = ref(false);

const previewRows = computed(() => previewPayload.value?.entries || []);
const sourceJvNo = computed(() => takeUpExpenseJvNo(props.bookdate));

const previewTotals = computed(() => {
  const summary = previewPayload.value?.summary;

  if (summary) {
    return {
      debit: Number(summary.total_debit ?? summary.debit ?? 0),
      credit: Number(summary.total_credit ?? summary.credit ?? 0),
    };
  }

  return takeUpExpenseTotals(previewRows.value);
});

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
  previewPayload.value = null;
};

const validateTakeUpExpenseForm = () => {
  if (props.brcode !== "011") {
    notify.showNotify("warning", "Take Up Expense is available for Baesa only.");
    return false;
  }

  if (!props.bookdate) {
    notify.showNotify("warning", "Book Entry Date is required.");
    return false;
  }

  if (!sourceJvNo.value) {
    notify.showNotify("warning", "JV Number could not be computed.");
    return false;
  }

  return true;
};

const extractTakeUpExpense = async () => {
  if (!validateTakeUpExpenseForm()) return;

  loadingPanel.value = true;
  showPreview.value = false;
  loading.value = true;
  emit("loading", true);

  try {
    const extracted = await jvStore.takeUpExpense({
      brcode: props.brcode,
      bookdate: props.bookdate,
      jvno: sourceJvNo.value,
      jvnumber: sourceJvNo.value,
      current_jv_no: props.jvNo,
    });

    previewPayload.value = normalizeTakeUpExpensePayload(extracted);
    showPreview.value = true;

    notify.showNotify("positive", previewPayload.value.message);
  } catch (error) {
    const message =
      error?.response?.data?.message || "Unable to extract Take Up Expense.";
    notify.showNotify("negative", message);
    emit("update:modelValue", false);
  } finally {
    loading.value = false;
    loadingPanel.value = false;
    emit("loading", false);
  }
};

const confirmExtractTakeUpExpense = () => {
  if (!validateTakeUpExpenseForm()) {
    isOpen.value = false;
    return;
  }

  $q.dialog({
    title: "Take Up Expense",
    message: "Extract Take Up Expense entries for Baesa and the selected book date?",
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      extractTakeUpExpense();
    })
    .onCancel(() => {
      showPreview.value = false;
      emit("update:modelValue", false);
    });
};

const applyToJv = () => {
  if (!previewRows.value.length) {
    notify.showNotify("warning", "No Take Up Expense entries to apply.");
    return;
  }

  emit("apply", previewPayload.value);
  resetPreview();
  notify.showNotify("positive", "Take Up Expense entries applied to JV.");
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

    resetPreview();
    confirmExtractTakeUpExpense();
  }
);
</script>

<template>
  <q-dialog v-model="isOpen" persistent>
    <q-card class="takeup-expense-dialog">
      <q-card-section class="row items-center q-pb-sm">
        <div class="text-h6">Take Up Expense</div>

        <q-space />

        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div v-if="loadingPanel" class="takeup-expense-loading-panel">
          <q-inner-loading showing color="primary">
            <q-spinner size="42px" color="primary" />
            <div class="q-mt-md text-grey-8">Extracting Take Up Expense...</div>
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
          hide-pagination
          no-data-label="No Take Up Expense entries yet."
        >
          <template v-slot:bottom-row>
            <q-tr v-if="previewRows.length" class="takeup-expense-total-row">
              <q-td colspan="2" class="text-right text-weight-bold">
                TOTAL:
              </q-td>
              <q-td class="text-right text-weight-bold">
                {{ money(previewTotals.debit) }}
              </q-td>
              <q-td class="text-right text-weight-bold">
                {{ money(previewTotals.credit) }}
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
.takeup-expense-dialog {
  width: min(980px, 96vw);
  max-width: 96vw;
}

.takeup-expense-total-row {
  background: #f7f8fa;
}

.takeup-expense-loading-panel {
  min-height: 180px;
  position: relative;
}
</style>

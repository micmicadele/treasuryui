<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { debitCreditBalanced } from "src/hooks/money";
import {
  buildTakeUpSharingApplication,
  buildTakeUpSharingDetails,
  isMainTakeUpSharingBranch,
  money,
  normalizeTakeUpSharingPayload,
  takeUpSharingTotals,
} from "../helpers/take-up-sharing";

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

const form = reactive({
  lipaJvNo: "",
});

const loading = ref(false);
const loadingPanel = ref(false);
const previewPayload = ref(null);
const showPreview = ref(false);
const usesCurrentJvNo = computed(() => isMainTakeUpSharingBranch(props.brcode));
const isBlockedBranch = computed(() =>
  ["004", "005"].includes(String(props.brcode || "").trim())
);

const sourceJvNo = computed(() =>
  usesCurrentJvNo.value ? props.jvNo : form.lipaJvNo
);

const previewRows = computed(() =>
  buildTakeUpSharingDetails(previewPayload.value)
);

const previewTotals = computed(() => {
  return takeUpSharingTotals(previewRows.value);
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

const validateTakeUpSharingForm = () => {
  if (!props.brcode) {
    notify.showNotify("warning", "Branch is required for Take Up Sharing.");
    return false;
  }

  if (!props.bookdate) {
    notify.showNotify("warning", "Book Entry Date is required.");
    return false;
  }

  if (isBlockedBranch.value) {
    notify.showNotify(
      "warning",
      "Take Up Sharing is not available for this branch."
    );
    return false;
  }

  if (!sourceJvNo.value) {
    notify.showNotify("warning", "JV Number is required.");
    return false;
  }

  return true;
};

const extractTakeUpSharing = async () => {
  if (!validateTakeUpSharingForm()) return;

  loadingPanel.value = true;
  showPreview.value = false;
  loading.value = true;
  emit("loading", true);

  try {
    const extracted = await jvStore.takeUpSharing({
      brcode: props.brcode,
      bookdate: props.bookdate,
      jvno: sourceJvNo.value,
      jvnumber: sourceJvNo.value,
      current_jv_no: props.jvNo,
    });

    previewPayload.value = normalizeTakeUpSharingPayload(extracted);
    showPreview.value = true;

    notify.showNotify("positive", previewPayload.value.message);
  } catch (error) {
    const message =
      error?.response?.data?.message || "Unable to extract Take Up Sharing.";
    notify.showNotify("negative", message);
    emit("update:modelValue", false);
  } finally {
    loading.value = false;
    loadingPanel.value = false;
    emit("loading", false);
  }
};

const confirmExtractTakeUpSharing = () => {
  if (isBlockedBranch.value) {
    validateTakeUpSharingForm();
    isOpen.value = false;
    return;
  }

  if (!props.brcode || !props.bookdate) {
    validateTakeUpSharingForm();
    isOpen.value = false;
    return;
  }

  if (!usesCurrentJvNo.value) {
    showPreview.value = true;
    return;
  }

  $q.dialog({
    title: "Take Up Sharing",
    message: "Extract Take Up Sharing entries for the selected branch and book date?",
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      extractTakeUpSharing();
    })
    .onCancel(() => {
      showPreview.value = false;
      emit("update:modelValue", false);
    });
};

const applyToJv = () => {
  if (!previewRows.value.length) {
    notify.showNotify("warning", "No Take Up Sharing entries to apply.");
    return;
  }

  const payload = buildTakeUpSharingApplication(previewPayload.value);
  if (!debitCreditBalanced(previewTotals.value) ||
      !debitCreditBalanced(takeUpSharingTotals(payload.entries))) {
    notify.showNotify("warning", "Total Debit and Credit must balance before applying JV.");
    return;
  }
  emit("apply", payload);
  resetPreview();
  notify.showNotify("positive", "Take Up Sharing entries applied to JV.");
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
    form.lipaJvNo = "";
    confirmExtractTakeUpSharing();
  }
);
</script>

<template>
  <q-dialog v-model="isOpen" persistent>
    <q-card class="takeup-dialog">
      <q-card-section class="row items-center q-pb-sm">
        <div class="text-h6">Take Up Sharing</div>

        <q-space />

        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div v-if="loadingPanel" class="takeup-loading-panel">
          <q-inner-loading showing color="primary">
            <q-spinner size="42px" color="primary" />
            <div class="q-mt-md text-grey-8">Extracting Take Up Sharing...</div>
          </q-inner-loading>
        </div>

        <template v-else>
          <div
            v-if="!usesCurrentJvNo && !previewRows.length"
            class="row q-col-gutter-sm items-start q-mb-md"
          >
            <q-input
              v-model.trim="form.lipaJvNo"
              outlined
              dense
              class="col"
              label="Lipa JV No."
              :rules="[(val) => !!val || 'Lipa JV No. is required']"
            />

            <div class="col-auto">
              <q-btn
                class="takeup-action-btn"
                color="accent"
                icon="groups"
                label="Extract"
                :loading="loading"
                @click="extractTakeUpSharing"
              />
            </div>
          </div>

          <q-table
            flat
            bordered
            dense
            row-key="id"
            :rows="previewRows"
            :columns="columns"
            :loading="loading"
            :rows-per-page-options="[0]"
            :pagination="{ rowsPerPage: 0 }"
            hide-pagination
            no-data-label="No Take Up Sharing entries yet."
          >
            <template v-slot:bottom-row>
              <q-tr v-if="previewRows.length" class="takeup-total-row">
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
        </template>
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
.takeup-dialog {
  width: min(980px, 96vw);
  max-width: 96vw;
}

.takeup-action-btn {
  min-height: 40px;
}

.takeup-total-row {
  background: #f7f8fa;
}

.takeup-loading-panel {
  min-height: 180px;
  position: relative;
}
</style>

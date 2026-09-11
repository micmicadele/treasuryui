<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useNotify } from "src/hooks/useNotify";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { money, normalizeJvEntries } from "../helpers/jv-entry";

const sourceBranchOptions = [
  { label: "[004] Batangas", value: "004" },
  { label: "[002] Binan", value: "002" },
  { label: "[010] Cabanatuan", value: "010" },
  { label: "[020] Cabuyao", value: "020" },
  { label: "[021] Cagayan De Oro", value: "021" },
  { label: "[019] Concepcion", value: "019" },
  { label: "[005] Dagupan", value: "005" },
  { label: "[011] Baesa", value: "011" },
  { label: "[009] Naga", value: "009" },
  { label: "[018] Sta. Rosa", value: "018" },
];

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  brcode: {
    type: String,
    default: "",
  },
  jvNumber: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["apply", "update:modelValue"]);

const notify = useNotify();
const jvStore = useJVStore();

const form = reactive({
  sourceBrcode: "",
  jvnos: "",
});

const loading = ref(false);
const extracted = ref(null);

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

const previewRows = computed(() => {
  return normalizeJvEntries(extracted.value?.data || [], "reverse");
});

const summary = computed(
  () =>
    extracted.value?.summary || {
      total_debit: 0,
      total_credit: 0,
    }
);

const needsSourceBranch = computed(() =>
  ["003", "001"].includes(String(props.brcode || "").trim())
);

const sourceBrcode = computed(() =>
  needsSourceBranch.value ? form.sourceBrcode : props.brcode
);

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
  extracted.value = null;
};

const resetReverseForm = () => {
  form.sourceBrcode = "";
  form.jvnos = "";
  resetPreview();
};

const extractReverseJv = async () => {
  if (!props.brcode || !sourceBrcode.value || !form.jvnos) {
    notify.showNotify(
      "warning",
      "Branch, source branch, and JV Number(s) are required."
    );
    return;
  }

  loading.value = true;

  try {
    extracted.value = await jvStore.reverseJv({
      mybrcode: props.brcode,
      brcode: sourceBrcode.value,
      myjvnum: props.jvNumber,
      jvnos: form.jvnos,
    });

    notify.showNotify(
      "positive",
      extracted.value.message || "JV reversal extracted successfully."
    );
  } catch (error) {
    const missingJvNos = error?.response?.data?.errors?.jvnos;
    const message = Array.isArray(missingJvNos)
      ? `Some JV numbers were not found: ${missingJvNos.join(", ")}`
      : error?.response?.data?.message || "Unable to extract Reverse JV.";

    notify.showNotify("negative", message);
  } finally {
    loading.value = false;
  }
};

const applyToJv = () => {
  if (!previewRows.value.length) {
    notify.showNotify("warning", "No reversed entries to apply.");
    return;
  }

  emit("apply", {
    entries: previewRows.value,
    details: normalizeJvEntries(
      extracted.value?.details || [],
      "reverse-detail"
    ),
    meta: extracted.value?.meta || {},
    particulars: extracted.value?.particulars || "",
    transferTakeup: extracted.value?.transferTakeup || "",
    jvnos: form.jvnos,
  });
  resetReverseForm();
  notify.showNotify("positive", "Reversed JV entries applied to JV.");
  isOpen.value = false;
};

watch(isOpen, (opened) => {
  if (opened) {
    resetPreview();
  }
});
</script>

<template>
  <q-dialog v-model="isOpen" persistent>
    <q-card class="reverse-dialog">
      <q-card-section class="row items-center q-pb-sm">
        <div class="text-h6">Reverse JV</div>

        <q-space />

        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div class="reverse-input-strip row q-col-gutter-md items-start">
          <div
            v-if="needsSourceBranch"
            class="reverse-field-wrap col-xs-12 col-md-4"
          >
            <div class="reverse-field-label">Source Branch</div>
            <q-select
              v-model="form.sourceBrcode"
              outlined
              dense
              emit-value
              map-options
              options-dense
              class="reverse-source-field"
              :options="sourceBranchOptions"
              :rules="[(val) => !!val || 'Source branch is required']"
              hide-bottom-space
            >
              <template #prepend>
                <q-icon name="apartment" />
              </template>
            </q-select>
          </div>

          <div
            :class="
              needsSourceBranch
                ? 'reverse-field-wrap col-xs-12 col-md-5'
                : 'reverse-field-wrap col'
            "
          >
            <div class="reverse-field-label">JV Number(s)</div>
            <q-input
              v-model.trim="form.jvnos"
              outlined
              dense
              class="reverse-jv-field"
              :rules="[(val) => !!val || 'JV Number is required']"
              hide-bottom-space
            >
              <template #prepend>
                <q-icon name="tag" />
              </template>
            </q-input>

            <div class="reverse-jv-note">
              <div class="row items-center no-wrap">
                <q-icon name="format_list_numbered" size="16px" class="q-mr-xs" />
                <span>Separate multiple JV numbers with commas</span>
              </div>
            </div>
          </div>

          <div class="reverse-button-wrap col-xs-12 col-md-auto">
            <q-btn
              class="reverse-action-btn"
              color="negative"
              icon="undo"
              label="Reverse"
              :loading="loading"
              @click="extractReverseJv"
            />
          </div>
        </div>

        <q-table
          class="q-mt-md"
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
          no-data-label="No reversed entries yet."
        >
          <template v-slot:bottom-row>
            <q-tr v-if="previewRows.length" class="reverse-total-row">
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
          :disable="!previewRows.length"
          @click="applyToJv"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.reverse-dialog {
  width: min(980px, 96vw);
  max-width: 96vw;
}

.reverse-action-btn {
  min-height: 40px;
  min-width: 132px;
  width: 100%;
}

.reverse-input-strip {
  align-items: flex-start;
  background: #f8fafc;
  border: 1px solid #e5e9f0;
  border-radius: 8px;
  padding: 12px;
}

.reverse-field-wrap {
  min-width: 220px;
}

.reverse-field-label {
  color: #475467;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0;
  line-height: 1;
  margin-bottom: 6px;
  text-transform: uppercase;
}

.reverse-source-field :deep(.q-field__control),
.reverse-jv-field :deep(.q-field__control) {
  background: #ffffff;
  min-height: 40px;
}

.reverse-source-field :deep(.q-field__prepend),
.reverse-jv-field :deep(.q-field__prepend) {
  color: #667085;
}

.reverse-button-wrap {
  padding-top: 17px;
}

.reverse-jv-note {
  align-items: center;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 6px;
  color: #475467;
  display: flex;
  flex-wrap: wrap;
  font-size: 12px;
  gap: 6px 10px;
  justify-content: flex-start;
  line-height: 1.3;
  margin-top: 6px;
  padding: 7px 9px;
}

.reverse-jv-note .q-icon {
  color: #2563eb;
}

@media (max-width: 1023px) {
  .reverse-button-wrap {
    padding-top: 0;
  }
}

.reverse-total-row {
  background: #f7f8fa;
}
</style>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useNotify } from "src/hooks/useNotify";
import { useJVStore } from "src/stores/Payables/JV/jv-store";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  brcode: {
    type: String,
    default: "",
  },
  dvNumber: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["apply", "update:modelValue"]);

const notify = useNotify();
const jvStore = useJVStore();

const form = reactive({
  rrfno: "",
  dvno: "",
});

const loading = ref(false);
const extracted = ref(null);

const previewRows = computed(() => {
  return (extracted.value?.data || []).map((row) => ({
    id: row.id,
    accountCode: row.account?.code || "",
    accountName: row.account?.name || "",
    debit: Number(row.amounts?.debit || 0),
    credit: Number(row.amounts?.credit || 0),
    formattedDebit: row.amounts?.formatted_debit || "",
    formattedCredit: row.amounts?.formatted_credit || "",
  }));
});

const summary = computed(
  () =>
    extracted.value?.summary || {
      total_debit: 0,
      total_credit: 0,
    }
);

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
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

const money = (value) =>
  Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

const resetPreview = () => {
  extracted.value = null;
};

const resetExtractForm = () => {
  form.rrfno = "";
  form.dvno = "";
  resetPreview();
};

const syncDefaults = () => {
  form.dvno = props.dvNumber || form.dvno;
};

const extractRrf = async () => {
  if (!props.brcode || !form.rrfno || !form.dvno) {
    notify.showNotify(
      "warning",
      "Branch, RRF Number, and DV Number are required."
    );
    return;
  }

  loading.value = true;

  try {
    extracted.value = await jvStore.extractRrf({
      brcode: props.brcode,
      rrfno: form.rrfno,
      dvno: form.dvno,
    });

    notify.showNotify(
      "positive",
      extracted.value.message || "RRF extracted successfully."
    );
  } catch (error) {
    const message = error?.response?.data?.message || "Unable to extract RRF.";
    notify.showNotify("negative", message);
  } finally {
    loading.value = false;
  }
};

const applyToJv = () => {
  if (!previewRows.value.length) {
    notify.showNotify("warning", "No extracted entries to apply.");
    return;
  }

  emit("apply", previewRows.value);
  resetExtractForm();
  notify.showNotify("positive", "Extracted RRF entries applied to JV.");
  isOpen.value = false;
};

watch(isOpen, (opened) => {
  if (opened) {
    syncDefaults();
    resetPreview();
  }
});
</script>

<template>
  <q-dialog v-model="isOpen" persistent>
    <q-card class="rrf-dialog">
      <q-card-section class="row items-center q-pb-sm">
        <div>
          <div class="text-h6">Extract from RRF</div>
        </div>

        <q-space />

        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div class="row q-col-gutter-md items-start">
          <q-input
            v-model.trim="form.rrfno"
            outlined
            dense
            class="col-xs-12 col-sm-6"
            label="RRF Number"
            :rules="[(val) => !!val || 'RRF Number is required']"
          />

          <div class="col-xs-12 col-sm-6">
            <div class="row q-col-gutter-sm items-start">
              <q-input
                v-model.trim="form.dvno"
                outlined
                dense
                class="col"
                label="DV Number"
                :rules="[(val) => !!val || 'DV Number is required']"
              />

              <div class="col-auto">
                <q-btn
                  class="rrf-extract-btn"
                  color="primary"
                  icon="search"
                  label="Extract"
                  :loading="loading"
                  @click="extractRrf"
                />
              </div>
            </div>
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
          no-data-label="No extracted records yet."
        >
          <template v-slot:bottom-row>
            <q-tr v-if="previewRows.length" class="rrf-total-row">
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
.rrf-dialog {
  width: min(980px, 96vw);
  max-width: 96vw;
}

.rrf-total-row {
  background: #f7f8fa;
}

.rrf-extract-btn {
  min-height: 40px;
}
</style>

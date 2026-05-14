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
  jvNumber: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["apply", "update:modelValue"]);

const notify = useNotify();
const jvStore = useJVStore();

const form = reactive({
  jvnos: "",
});

const loading = ref(false);
const extracted = ref(null);

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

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

const resetReverseForm = () => {
  form.jvnos = "";
  resetPreview();
};

const extractReverseJv = async () => {
  if (!props.brcode || !form.jvnos) {
    notify.showNotify("warning", "Branch and JV Number(s) are required.");
    return;
  }

  loading.value = true;

  try {
    extracted.value = await jvStore.reverseJv({
      mybrcode: props.brcode,
      brcode: props.brcode,
      myjvnum: props.jvNumber,
      jvnos: form.jvnos,
    });

    notify.showNotify(
      "positive",
      extracted.value.message || "JV reversal extracted successfully."
    );
  } catch (error) {
    const message =
      error?.response?.data?.message || "Unable to extract Reverse JV.";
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

  emit("apply", previewRows.value);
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
        <div class="row q-col-gutter-sm items-start">
          <q-input
            v-model.trim="form.jvnos"
            outlined
            dense
            class="col"
            label="JV Number(s)"
            hint="Use commas for multiple JV numbers"
            :rules="[(val) => !!val || 'JV Number is required']"
          />

          <div class="col-auto">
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
}

.reverse-total-row {
  background: #f7f8fa;
}
</style>

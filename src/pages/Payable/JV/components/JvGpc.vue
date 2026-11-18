<script setup>
import { ref, reactive, computed, onMounted, watch } from "vue";

import { useNotify } from "src/hooks/useNotify";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { entryJvGpc } from "../constants/jv-initial-values";
import { planTypeOptions } from "../composables/plan-type-options";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { debitCreditBalanced } from "src/hooks/money";

const notify = useNotify();
const { fetchLibrary } = useLibrariesStore();
const jvStore = useJVStore();
const authStore = useAuthStore();
const rows = ref([]);

const emit = defineEmits(["update:show", "save"]);
const { success, danger } = useNotify();
const acctcodes = ref([]);
const temp_acctcodes = ref([]);
const areas = ref([]);
const isLoadingAreas = ref(false);

const props = defineProps({
  dialog: {
    type: Object,
    default: () => ({
      show: false,
      jvNo: "",
      title: "",
      branch_selection: false,
      selected: null,
      uid: "",
      action: null,
    }),
  },

  formData: {
    type: Object,
    required: true,
  },

  options: {
    type: Array,
    default: () => [],
  },

  details: {
    type: Array,
    default: () => [],
  },
});

const temp_val = reactive({
  acctcode: "",
  acctname: "",
  debit: "",
  credit: "",
  plantype: "",
  contractnumber: "",
  contractyear: "",
  areaid: "",
});

const mapDetailRows = (details = []) =>
  details.map((entry, index) => ({
    id: entry.id || entry.uid || `${entry.acctcode || "ar"}-${index}`,
    acctcode: entry.acctcode || entry.accountCode || "",
    acctname: entry.acctname || entry.accountName || "",
    debit: Number(entry.debit || 0),
    credit: Number(entry.credit || 0),
    contractnumber: entry.contractnumber || "",
    contractyear: entry.contractyear || "",
    plantype: entry.plantype || "",
    areaid: entry.areaid || "",
    remarks: entry.remarks || null,
  }));

const syncRowsFromDetails = () => {
  rows.value = mapDetailRows(props.details);
};

const fetchRowsFromPayload = async () => {
  if (props.details?.length || !props.formData.branch || !props.formData.jvNo) {
    syncRowsFromDetails();
    return;
  }

  try {
    const response = await jvStore.fetchJvArDetails({
      brcode: props.formData.branch,
      jvnumber: props.formData.jvNo,
    });

    const details =
      response.entryArDetails ||
      response.jvdvarDetails ||
      response.contractDetails ||
      response.ugpDetails ||
      response.arDetails ||
      [];

    rows.value = mapDetailRows(details);
  } catch (error) {
    console.error(error);
    notify.danger(
      error?.response?.data?.message || "Failed to fetch JV GPC details."
    );
  }
};

const filterAccount = (val, update) => {
  update(() => {
    const needle = val.toLowerCase();

    acctcodes.value = temp_acctcodes.value.filter(
      (item) =>
        item.acctcode?.toLowerCase().includes(needle) ||
        item.acctname?.toLowerCase().includes(needle) ||
        item.custom_value?.toLowerCase().includes(needle)
    );
  });
};

let accountRequestId = 0;
const getAccountCodes = async () => {
  const requestId = ++accountRequestId;
  temp_acctcodes.value = [];
  acctcodes.value = [];
  clearForm();
  if (!props.formData.branch || !props.formData.bookEntryDate) return;
  const response = await fetchLibrary(
    { brcode: props.formData.branch, bookdate: props.formData.bookEntryDate },
    "jv-accounts"
  );

  if (requestId !== accountRequestId) return;
  temp_acctcodes.value = response.data || [];
  acctcodes.value = temp_acctcodes.value || [];
};

const getAreas = async () => {
  const brcode = String(authStore.getSessionStorage()?.brcode || "").trim();
  const bookcode =
    props.formData.branch || props.formData.brcode || props.formData.BrCode;

  if (!brcode || !bookcode) {
    areas.value = [];
    return;
  }

  isLoadingAreas.value = true;

  try {
    const response = await jvStore.getArea(brcode, bookcode);

    areas.value = response?.areanames || [];

  } catch (error) {
    console.error("Failed to fetch areas:", error);
    areas.value = [];
  } finally {
    isLoadingAreas.value = false;
  }
};

const handleAcctCodeOnChange = (val) => {
  if (!val) {
    temp_val.acctcode = "";
    temp_val.acctname = "";
    return;
  }

  const selected = acctcodes.value.find((item) => item.acctcode === val);

  if (!selected) return;

  temp_val.acctcode = selected.acctcode;
  temp_val.acctname = selected.acctname || "";

  temp_val.debit = "";
  temp_val.credit = "";
};

const handleAddEntry = () => {
  temp_val.debit = parseFloat(temp_val.debit) || 0;
  temp_val.credit = parseFloat(temp_val.credit) || 0;

  if (!temp_val.acctname) {
    notify.showNotify("warning", "Please provide a proper account code!");
    return;
  }

  if (Number(temp_val.debit || 0) <= 0 && Number(temp_val.credit || 0) <= 0) {
    notify.showNotify("warning", "Debit and Credit cannot both be zero.");
    return;
  }

  rows.value = [
    ...rows.value,
    {
      id: Date.now(),
      acctcode: temp_val.acctcode,
      acctname: temp_val.acctname,
      debit: parseFloat(temp_val.debit) || 0,
      credit: parseFloat(temp_val.credit) || 0,
      contractnumber: temp_val.contractnumber,
      contractyear: temp_val.contractyear,
      plantype: temp_val.plantype,
      areaid: temp_val.areaid,
    },
  ];

  clearForm();
};

const totals = computed(() => ({
  debit: rows.value.reduce((sum, row) => sum + Number(row.debit || 0), 0),

  credit: rows.value.reduce((sum, row) => sum + Number(row.credit || 0), 0),
}));

const totalsAreBalanced = () => debitCreditBalanced(totals.value);

const clearForm = () => {
  temp_val.acctcode = "";
  temp_val.acctname = "";
  temp_val.debit = "";
  temp_val.credit = "";
  // temp_val.contractnumber = "";
  // temp_val.contractyear = "";
  // temp_val.plantype = "";
  // temp_val.areaid = "";
};

const handleDeleteEntry = (row) => {
  rows.value = rows.value.filter((item) => item.id !== row.id);
};

const handleSave = async () => {
  try {
    if (!rows.value.length) {
      notify.warning("No entries to save.");
      return;
    }

    if (!totalsAreBalanced()) {
      notify.warning("Total debit must be equal to total credit!");
      return;
    }

    const payload = {
      jvnumber: props.formData.jvNo,
      brcode:
        props.formData.branch || props.formData.brcode || props.formData.BrCode,

      entryArDetails: rows.value.map((row) => ({
        acctcode: row.acctcode,
        acctname: row.acctname,
        debit: row.debit,
        credit: row.credit,
        contractnumber: row.contractnumber || "",
        contractyear: row.contractyear,
        plantype: row.plantype,
        areaid: row.areaid,
      })),
    };

    await jvStore.saveJvDvAr(payload);

    notify.success("JV GPC details saved successfully!");

    console.log("JV GPC SAVE", rows.value);

    emit("save", rows.value);
    emit("update:show", false);
  } catch (error) {
    console.error(error);

    notify.danger(
      error?.response?.data?.message || "Failed to save JV GPC details."
    );
  }
};

onMounted(async () => {
  await getAreas();
  syncRowsFromDetails();
});

watch(
  () => props.details,
  () => {
    syncRowsFromDetails();
  },
  { deep: true }
);

watch(
  () => props.dialog.show,
  async (show) => {
    if (show) {
      await fetchRowsFromPayload();
    }
  }
);

watch(
  () => props.formData.branch,
  async (newBranch) => {
    if (newBranch) {
      temp_val.areaid = "";
      await getAreas();
    } else {
      areas.value = [];
      temp_val.areaid = "";
    }
  }
);
watch(
  () => [props.formData.branch, props.formData.bookEntryDate],
  () => getAccountCodes().catch(() => {
    notify.showNotify("negative", "Unable to load JV accounts. Please try again.");
  }),
  { immediate: true }
);
</script>

<template>
  <q-dialog
    :model-value="dialog.show"
    @update:model-value="emit('update:show', $event)"
  >
    <q-card class="jvgpc-dialog">
      <q-card-section class="row items-center q-pb-sm">
        <div>
          <div class="text-h6">JV GPC Details</div>
        </div>

        <q-space />

        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-card-section>
        <q-input
          dense
          readonly
          class="q-mb-md"
          label="JV No."
          :model-value="props.formData.jvNo"
        >
          <template v-slot:prepend>
            <q-icon name="numbers" />
          </template>
        </q-input>

        <div class="jvgpc-fields">
          <q-select
            outlined
            dense
            use-input
            fill-input
            hide-selected
            input-debounce="0"
            @filter="filterAccount"
            clearable
            placeholder="0"
            behavior="menu"
            options-cover
            :title="temp_val.acctcode"
            v-model="temp_val.acctcode"
            :options="acctcodes"
            option-label="custom_value"
            option-value="acctcode"
            emit-value
            map-options
            label="Account Code"
            @update:model-value="handleAcctCodeOnChange"
          />

          <q-input
            outlined
            dense
            readonly
            :title="temp_val.acctname"
            label="Account Name"
            v-model="temp_val.acctname"
          />

          <q-input
            outlined
            dense
            type="number"
            :title="String(temp_val.debit)"
            label="Debit"
            placeholder="0"
            v-model="temp_val.debit"
          />

          <q-input
            outlined
            dense
            type="number"
            :title="String(temp_val.credit)"
            label="Credit"
            placeholder="0"
            v-model="temp_val.credit"
          />

          <q-input
            outlined
            dense
            :title="String(temp_val.contractnumber || '')"
            label="Contract No."
            v-model="temp_val.contractnumber"
          />

          <q-input
            outlined
            dense
            :title="String(temp_val.contractyear || '')"
            label="Contract Year"
            v-model="temp_val.contractyear"
          />

          <q-select
            outlined
            dense
            :title="temp_val.plantype"
            label="Plan Type"
            v-model="temp_val.plantype"
            :options="planTypeOptions"
          />

          <div class="jvgpc-last-field">
            <q-select
              outlined
              dense
              clearable
              :title="temp_val.areaid"
              label="Area"
              v-model="temp_val.areaid"
              :options="areas"
              :loading="isLoadingAreas"
            />

            <q-btn
              dense
              push
              color="accent"
              icon="add"
              label="Add"
              no-caps
              no-wrap
              class="jvgpc-add"
              @click="handleAddEntry"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Add Item
              </q-tooltip>
            </q-btn>
          </div>
        </div>

        <q-table
          dense
          :rows="rows"
          :columns="entryJvGpc"
          row-key="id"
          class="jvgpc-table q-mt-md q-mb-xl"
          flat
          bordered
          hide-bottom
          :rows-per-page-options="[0]"
          :pagination="{ rowsPerPage: 0 }"
          no-data-label="No Records available."
        >
          <template v-slot:body-cell-debit="props">
            <q-td :props="props" class="text-right">
              {{
                Number(props.row.debit || 0).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })
              }}
            </q-td>
          </template>

          <template v-slot:body-cell-credit="props">
            <q-td :props="props" class="text-right">
              {{
                Number(props.row.credit || 0).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })
              }}
            </q-td>
          </template>
          <template v-slot:body-cell-action="props">
            <q-td :props="props" align="center">
              <q-btn
                color="red"
                icon="remove_circle"
                dense
                flat
                @click="handleDeleteEntry(props.row)"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  Remove Account
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template v-slot:bottom-row>
            <q-tr>
              <q-td colspan="2" class="text-bold text-right"> TOTAL: </q-td>

              <q-td class="text-right text-bold">
                {{
                  Number(totals.debit).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })
                }}
              </q-td>

              <q-td class="text-right text-bold">
                {{
                  Number(totals.credit).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })
                }}
              </q-td>

              <q-td colspan="5" />
            </q-tr>
          </template>
        </q-table>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat color="grey-7" label="Cancel" v-close-popup />

        <q-btn
          color="positive"
          icon="playlist_add_check"
          label="Save"
          @click="handleSave"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.jvgpc-dialog {
  width: min(1700px, 96vw);
  max-width: 96vw;
}

.jvgpc-fields {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  align-items: start;
}

.jvgpc-fields > *,
.jvgpc-fields :deep(.q-field__control-container),
.jvgpc-fields :deep(.q-field__native) {
  min-width: 0;
}

.jvgpc-fields :deep(.q-field__native) {
  flex-wrap: nowrap;
  overflow: hidden;
}

.jvgpc-fields :deep(.q-field__native > span),
.jvgpc-fields :deep(input) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.jvgpc-last-field {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 76px;
  gap: 8px;
  align-items: start;
}

.jvgpc-last-field > * {
  min-width: 0;
}

.jvgpc-add {
  width: 76px;
  height: 40px;
  padding: 0 8px;
}

.jvgpc-table {
  max-width: 100%;
}

.jvgpc-table :deep(table) {
  table-layout: fixed;
  width: 100%;
  min-width: 1100px;
}

.jvgpc-table :deep(th:nth-child(2)) {
  width: 20%;
}

.jvgpc-table :deep(th:last-child) {
  width: 64px;
}

.jvgpc-table :deep(td) {
  white-space: normal;
  overflow-wrap: anywhere;
}

@media (max-width: 1023px) {
  .jvgpc-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 599px) {
  .jvgpc-fields {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

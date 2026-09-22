<script setup>
import { ref, reactive, computed, onMounted, watch } from "vue";

import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { entryOtherDetails } from "../constants/jv-initial-values";
import { purchaseTypeOptions } from "../composables/purchase-type-options";
import CardContainer from "src/components/CardContainer.vue";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { debitCreditBalanced } from "src/hooks/money";

const $q = useQuasar();
const notify = useNotify();
const { fetchLibrary } = useLibrariesStore();
const jvStore = useJVStore();

const emit = defineEmits(["update:show", "save"]);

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

const acctcodes = ref([]);
const temp_acctcodes = ref([]);
const temp_suppliers = ref([]);
const suppliers = ref([]);
const atcCodes = ref([]);

const temp_val = reactive({
  acctcode: "",
  acctname: "",
  supplier: "",
  tin: "",
  purchaseType: "",
  atcCode: "",
  gross: "",
  debit: "",
  credit: "",
});

const rows = ref([]);

const mapDetailRows = (details = []) =>
  details.map((entry, index) => ({
    id: entry.id || entry.uid || `${entry.acctcode || "detail"}-${index}`,
    acctcode: entry.acctcode || entry.accountCode || "",
    acctname: entry.acctname || entry.accountName || "",
    taxPayer: entry.taxPayer || entry.taxpayer || entry.supplier || "",
    tin: entry.tin || "",
    purchaseType:
      entry.purchaseType || entry.details || entry.purchase_type || "",
    atcCode: entry.atcCode || entry.atc_code || "",
    gross: Number(entry.gross || 0),
    debit: Number(entry.debit || 0),
    credit: Number(entry.credit || 0),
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
    const response = await jvStore.fetchJvBodyDetails({
      brcode: props.formData.branch,
      jvnumber: props.formData.jvNo,
    });

    const details =
      response.entryAccountDetails ||
      response.bodyDetail ||
      response.jvbodyDetails ||
      response.details ||
      response.account ||
      [];

    rows.value = mapDetailRows(details);
  } catch (error) {
    console.error(error);
    notify.showNotify(
      "negative",
      error?.response?.data?.message || "Failed to fetch JV Detail."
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

const getSuppliers = async () => {
  try {
    const response = await jvStore.searchTaxPayers("a");

    suppliers.value = response.tax_payers || [];
    temp_suppliers.value = [...suppliers.value];
  } catch (error) {
    console.error(error);
  }
};

const filterSupplier = async (val, update) => {
  update(async () => {
    if (!val) {
      suppliers.value = [...temp_suppliers.value];
      return;
    }

    const needle = val.toLowerCase();

    suppliers.value = temp_suppliers.value.filter(
      (item) =>
        item.RegName?.toLowerCase().includes(needle) ||
        item.TIN?.toLowerCase().includes(needle)
    );

    if (!suppliers.value.length) {
      try {
        const response = await jvStore.searchTaxPayers(val);

        suppliers.value = response.tax_payers || [];
      } catch (error) {
        console.error(error);
      }
    }
  });
};

const getAccountCodes = async () => {
  const response = await fetchLibrary(
    { brcode: props.formData.branch },
    "accounts"
  );

  temp_acctcodes.value = response.data || [];
  acctcodes.value = temp_acctcodes.value || [];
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
  temp_val.gross = parseFloat(temp_val.gross) || 0;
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
      taxPayer: String(temp_val.supplier || ""),
      tin: String(temp_val.tin || ""),
      purchaseType: String(temp_val.purchaseType || ""),
      atcCode: String(temp_val.atcCode || ""),
      gross: parseFloat(temp_val.gross) || 0,
      debit: parseFloat(temp_val.debit) || 0,
      credit: parseFloat(temp_val.credit) || 0,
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
  // temp_val.supplier = "";
  // temp_val.tin = "";
  // temp_val.purchaseType = "";
  temp_val.atcCode = "";
  temp_val.gross = "";
  temp_val.debit = "";
  temp_val.credit = "";
};

const handleSupplierChange = (val) => {
  const supplier = suppliers.value.find((item) => item.RegName === val);

  if (!supplier) {
    temp_val.tin = "";
    temp_val.atcCode = "";
    atcCodes.value = [];
    return;
  }

  temp_val.tin = supplier.TIN || "";

  atcCodes.value = (supplier.atc_code || []).map((code) => ({
    label: code,
    value: code,
  }));

  temp_val.atcCode = "";
};

const handleDeleteEntry = (row) => {
  rows.value = rows.value.filter((item) => item.id !== row.id);
};

const handleSave = async () => {
  try {
    if (!rows.value.length) {
      notify.showNotify("warning", "Please add at least one detail entry.");
      return;
    }

    if (!totalsAreBalanced()) {
      notify.warning("Total debit must be equal to total credit!");
      return;
    }

    const payload = {
      brcode: props.formData.branch,
      jvnumber: props.formData.jvNo,

      entryAccountDetails: rows.value.map((row) => ({
        acctcode: row.acctcode,
        acctname: row.acctname,

        taxpayer: row.taxPayer,
        tin: row.tin || "",

        gross: row.gross || 0,
        debit: row.debit || 0,
        credit: row.credit || 0,

        details: row.purchaseType || null,
        remarks: row.remarks || null,
        atc_code: row.atcCode || null,
      })),
    };

    const response = await jvStore.saveJvDetail(payload);

    notify.showNotify(
      "positive",
      response.message || "JV Detail successfully saved."
    );

    emit("save", rows.value);

    emit("update:show", false);
  } catch (error) {
    notify.showNotify(
      "negative",
      error?.response?.data?.message || "Failed to save JV Detail."
    );
  }
};
onMounted(async () => {
  await getAccountCodes();
  await getSuppliers();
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
</script>

<template>
  <q-dialog
    :model-value="dialog.show"
    @update:model-value="emit('update:show', $event)"
  >
    <q-card class="otherdetails-dialog">
      <q-card-section class="row items-center q-pb-sm">
        <div>
          <div class="text-h6">JV Details</div>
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
        <div class="row q-gutter-sm items-center no-wrap">
          <q-select
            outlined
            dense
            use-input
            fill-input
            hide-selected
            input-debounce="0"
            @filter="filterAccount"
            clearable
            behavior="menu"
            options-cover
            class="col-xs-12 col-md-2"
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
            class="col-xs-12 col-md-2"
            label="Account Name"
            v-model="temp_val.acctname"
          />
          <q-select
            outlined
            dense
            clearable
            input-debounce="300"
            behavior="menu"
            options-cover
            class="col-xs-12 col-md-2 fixed-select"
            label="Supplier"
            v-model="temp_val.supplier"
            :options="suppliers"
            option-label="RegName"
            option-value="RegName"
            emit-value
            map-options
            @popup-show="getSuppliers"
            @filter="filterSupplier"
            @update:model-value="handleSupplierChange"
          />

          <q-select
            outlined
            dense
            clearable
            class="col-xs-12 col-md-1 fixed-select"
            label="Purchase Type"
            v-model="temp_val.purchaseType"
            :options="purchaseTypeOptions"
          />

          <q-select
            outlined
            dense
            class="col-xs-12 col-md-1 fixed-select"
            label="ATC Code"
            v-model="temp_val.atcCode"
            :options="atcCodes"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />

          <q-input
            outlined
            dense
            type="number"
            class="col-xs-12 col-md-1"
            label="Gross"
            placeholder="0"
            v-model="temp_val.gross"
          />

          <q-input
            outlined
            dense
            type="number"
            class="col-xs-12 col-md-1"
            label="Debit"
            placeholder="0"
            v-model="temp_val.debit"
          />

          <q-input
            outlined
            dense
            type="number"
            class="col-xs-12 col-md-1"
            label="Credit"
            placeholder="0"
            v-model="temp_val.credit"
          />

          <q-btn
            dense
            push
            color="accent"
            icon="add"
            class="col-auto"
            @click="handleAddEntry"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Add Item
            </q-tooltip>
          </q-btn>
        </div>

        <q-table
          dense
          :rows="rows"
          :columns="entryOtherDetails"
          row-key="id"
          class="q-mt-md q-mb-xl"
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
          <template v-slot:body-cell-gross="props">
            <q-td :props="props" class="text-right">
              {{
                Number(props.row.gross || 0).toLocaleString(undefined, {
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
              <q-td colspan="6" class="text-bold text-right"> TOTAL: </q-td>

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

              <q-td />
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
.otherdetails-dialog {
  width: min(1700px, 96vw);
  max-width: 96vw;
}

.fixed-select {
  min-width: 0 !important;
}

.fixed-select :deep(.q-field__control) {
  min-width: 0 !important;
  width: 100% !important;
}

.fixed-select :deep(.q-field__native),
.fixed-select :deep(.q-field__input) {
  min-width: 0 !important;
  max-width: 100% !important;
  width: 100% !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}
</style>

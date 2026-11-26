<script setup>
import { ref, reactive, computed, onMounted, watch } from "vue";

import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { entryOtherDetails } from "../constants/jv-initial-values";
import { purchaseTypeOptions } from "../composables/purchase-type-options";
import CardContainer from "src/components/CardContainer.vue";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import { debitCreditBalanced } from "src/hooks/money";

const $q = useQuasar();
const notify = useNotify();
const { fetchLibrary } = useLibrariesStore();
const jvStore = useJVStore();
const { fetchData } = useDVStore();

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
// Match DV tax calculation; changing taxpayer still clears ATC below.
watch(
  () => temp_val.gross,
  (newVal) => {
    if (temp_val.acctcode == "100 500-01") {
      if (temp_val.atcCode == "") {
        return;
      }

      var lef = temp_val.atcCode.substring(0, 1);
      if (lef.toUpperCase() == "W") {
        notify.danger("You may have selected the wrong tax code!");
        return;
      }
    }

    if (newVal > 0 && temp_val.atcCode != "") {
      //compute tax
      autoComputeTax(temp_val.atcCode);
    }
  }
);

const autoComputeTax = async (atc) => {
  if (temp_val.acctcode == "200 500-03" || temp_val.acctcode == "200 500-04") {
    var gross = parseFloat(temp_val.gross);
    var rate = 0;

    //fetch rate
    try {
      const res = await fetchData(
        { atc_code: atc, tin: temp_val.tin },
        "tax-compute"
      );

      const { rate: atcRate } = res?.data;
      rate = atcRate || 0;
    } catch (e) {
      notify.danger("No tax rate found for the selected ATC.");
      rate = 0;
    }

    temp_val.credit = "";
    temp_val.credit = (gross * (parseFloat(rate) / 100)).toFixed(2);
    return;
  }

  if (temp_val.acctcode == "100 500-01") {
    var gross = parseFloat(temp_val.gross);
    var percent = gross / 1.12;

    temp_val.debit = "";
    temp_val.debit = (gross - percent).toFixed(2);
    return;
  }
};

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

let supplierSearchId = 0;

const getSuppliers = async () => {
  try {
    const response = await jvStore.searchTaxPayers("a");
    temp_suppliers.value = response.tax_payers || [];
    if (supplierSearchId === 0) {
      suppliers.value = [...temp_suppliers.value];
    }
  } catch (error) {
    console.error(error);
  }
};

const filterSupplier = async (val, update, abort) => {
  const searchId = ++supplierSearchId;
  const search = val.trim();

  if (!search) {
    update(() => {
      suppliers.value = [...temp_suppliers.value];
    });
    return;
  }

  try {
    const response = await jvStore.searchTaxPayers(encodeURIComponent(search));
    if (searchId !== supplierSearchId) return;

    update(() => {
      suppliers.value = response.tax_payers || [];
    });
  } catch (error) {
    if (searchId !== supplierSearchId) return;
    console.error(error);
    abort();
  }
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
    label: code.label || code.value || code,
    value: code.value || code,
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
        <div class="jv-detail-fields">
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
          <q-select
            outlined
            dense
            clearable
            fill-input
            use-input
            input-debounce="300"
            :title="temp_val.supplier"
            label="Supplier"
            v-model="temp_val.supplier"
            :options="suppliers"
            option-label="RegName"
            option-value="RegName"
            emit-value
            map-options
            @filter="filterSupplier"
            @update:model-value="handleSupplierChange"
          />

          <q-select
            outlined
            dense
            clearable
            :title="temp_val.purchaseType"
            label="Purchase Type"
            v-model="temp_val.purchaseType"
            :options="purchaseTypeOptions"
          />

          <q-input
            outlined
            dense
            clearable
            :title="temp_val.atcCode"
            label="Tax"
            list="jv_detail_atc_codes"
            v-model="temp_val.atcCode"
          />
          <datalist id="jv_detail_atc_codes">
            <option
              v-for="item in atcCodes"
              :key="item.value || item"
              :value="item.value || item"
            >
              {{ item.label || item }}
            </option>
          </datalist>

          <q-input
            outlined
            dense
            type="number"
            :title="String(temp_val.gross)"
            label="Gross"
            placeholder="0"
            v-model="temp_val.gross"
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

          <div class="jv-detail-last-field">
            <q-input
              outlined
              dense
              type="number"
              :title="String(temp_val.credit)"
              label="Credit"
              placeholder="0"
              v-model="temp_val.credit"
            />

            <q-btn
              dense
              push
              color="accent"
              icon="add"
              label="Add"
              no-caps
              no-wrap
              class="jv-detail-add"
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
          :columns="entryOtherDetails"
          row-key="id"
          class="jv-detail-table q-mt-md q-mb-xl"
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

.jv-detail-fields {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  align-items: start;
}

.jv-detail-fields > * {
  min-width: 0;
}

.jv-detail-fields :deep(.q-field__control-container),
.jv-detail-fields :deep(.q-field__native) {
  min-width: 0;
}

.jv-detail-fields :deep(.q-field__native) {
  flex-wrap: nowrap;
  overflow: hidden;
}

.jv-detail-fields :deep(.q-field__native > span),
.jv-detail-fields :deep(input) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.jv-detail-last-field {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 76px;
  gap: 8px;
  align-items: start;
}

.jv-detail-last-field > * {
  min-width: 0;
}

.jv-detail-add {
  width: 76px;
  height: 40px;
  padding: 0 8px;
}

.jv-detail-table {
  max-width: 100%;
}

.jv-detail-table :deep(table) {
  table-layout: fixed;
  width: 100%;
  min-width: 1100px;
}

.jv-detail-table :deep(th:nth-child(2)),
.jv-detail-table :deep(th:nth-child(3)) {
  width: 18%;
}

.jv-detail-table :deep(th:last-child) {
  width: 64px;
}

.jv-detail-table :deep(td) {
  white-space: normal;
  overflow-wrap: anywhere;
}

@media (max-width: 1023px) {
  .jv-detail-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 599px) {
  .jv-detail-fields {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";

import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { entryOtherDetails } from "../constants/jv-initial-values";
import { purchaseTypeOptions } from "../composables/purchase-type-options";

const $q = useQuasar();
const notify = useNotify();
const libStore = useLibraryStore();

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
});

const acctcodes = ref([]);
const temp_acctcodes = ref([]);
const temp_suppliers = ref([]);
const suppliers = ref([]);

const temp_val = reactive({
  acctcode: "",
  acctname: "",
  supplier: "",
  purchaseType: "",
  atcCode: "",
  gross: "",
  debit: "",
  credit: "",
});

const rows = ref([]);

const getSuppliers = async () => {
  temp_suppliers.value = await libStore.getTaxPayers();
  console.log(temp_suppliers.value);

  suppliers.value = temp_suppliers.value || [];
};

const getAccountCodes = async () => {
  temp_acctcodes.value = await libStore.getCOA();

  console.log(temp_acctcodes.value);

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
  temp_val.acctname = selected.acctname || selected.AccountName || "";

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

  if (!temp_val.debit && !temp_val.credit) {
    notify.showNotify("warning", "Debit or Credit?");
    return;
  }

  if (temp_val.debit > 0 && temp_val.credit > 0) {
    notify.showNotify("warning", "Debit or Credit?");
    return;
  }

  rows.value = [
    ...rows.value,
    {
      accountCode: temp_val.acctcode,
      accountName: temp_val.acctname,
      taxPayer: String(temp_val.supplier || ""),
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

const clearForm = () => {
  temp_val.acctcode = "";
  temp_val.acctname = "";
  temp_val.supplier = "";
  temp_val.purchaseType = "";
  temp_val.atcCode = "";
  temp_val.gross = "";
  temp_val.debit = "";
  temp_val.credit = "";
};

const handleDeleteEntry = (row) => {
  rows.value = rows.value.filter(
    (item) =>
      !(
        item.accountCode === row.accountCode &&
        item.accountName === row.accountName &&
        item.debit === row.debit &&
        item.credit === row.credit
      )
  );
};

const handleSave = () => {
  emit(
    "save",
    rows.value.map((row) => ({
      accountCode: row.accountCode,
      accountName: row.accountName,
      debit: row.debit,
      credit: row.credit,
    }))
  );

  emit("update:show", false);
};

onMounted(async () => {
  await getAccountCodes();
  await getSuppliers();
});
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
        <div class="row q-col-gutter-md items-start">
          <q-input
            dense
            readonly
            class="col-xs-12 col-sm-12"
            label="JV No."
            :model-value="props.formData.jvNo"
          >
            <template v-slot:prepend>
              <q-icon name="numbers" />
            </template>
          </q-input>
          <q-select
            outlined
            dense
            use-input
            fill-input
            hide-selected
            input-debounce="0"
            clearable
            behavior="menu"
            options-cover
            class="col-xs-12 col-md-2"
            v-model="temp_val.acctcode"
            :options="acctcodes"
            option-label="AccountName"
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
            use-input
            fill-input
            hide-selected
            input-debounce="0"
            clearable
            behavior="menu"
            options-cover
            class="col-xs-12 col-md-2"
            label="Supplier"
            v-model="temp_val.supplier"
            :options="suppliers"
            option-label="RegName"
            option-value="RegName"
            emit-value
            map-options
          />

          <q-select
            outlined
            dense
            class="col-xs-12 col-md-1"
            label="Purchase Type"
            v-model="temp_val.purchaseType"
            :options="purchaseTypeOptions"
          />

          <q-input
            outlined
            dense
            class="col-md-1"
            label="ATC Code"
            v-model="temp_val.atcCode"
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
            :readonly="!!temp_val.credit"
          />

          <q-input
            outlined
            dense
            type="number"
            class="col-xs-12 col-md-1"
            label="Credit"
            placeholder="0"
            v-model="temp_val.credit"
            :readonly="!!temp_val.debit"
          />
          <div class="col-xs-12 col-md-auto flex flex-center">
            <q-btn
              dense
              push
              color="accent"
              icon="add"
              class="q-mt-sm"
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
          row-key="accountCode"
          class="q-mt-md q-mb-xl"
          flat
          bordered
          hide-bottom
          :rows-per-page-options="[0]"
          :pagination="{ rowsPerPage: 0 }"
          no-data-label="No Records available."
        >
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
  width: min(1500px, 96vw);
  max-width: 96vw;
}
</style>

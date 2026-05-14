<script setup>
import { ref, reactive, onMounted, computed, toRefs } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import { useNotify } from "src/hooks/useNotify";
import { useLibraryStore } from "src/stores/library-store/library-store";

const notify = useNotify();
const libStore = useLibraryStore();

const props = defineProps({
  formData: {
    type: Object,
    required: true,
  },
});

const { formData } = toRefs(props);
const acctcodes = ref([]);
const temp_acctcodes = ref([]);

const temp_val = reactive({
  acctcode: "",
  acctname: "",
  debit: "",
  credit: "",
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
  {
    name: "debit",
    label: "Debit",
    field: "debit",
    align: "right",
  },
  {
    name: "credit",
    label: "Credit",
    field: "credit",
    align: "right",
  },
  {
    name: "action",
    label: "Action",
    field: "action",
    align: "center",
  },
];

const rows = computed({
  get: () => formData.value.entries,
  set: (value) => {
    formData.value.entries = value;
  },
});

const getAccountCodes = async () => {
  temp_acctcodes.value = await libStore.getCOA();
  acctcodes.value = temp_acctcodes.value;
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
      id: `manual-${Date.now()}`,
      accountCode: temp_val.acctcode,
      accountName: temp_val.acctname,
      debit: temp_val.debit,
      credit: temp_val.credit,
    },
  ];

  clearForm();
};

const handleDeleteEntry = (row) => {
  const index = rows.value.findIndex((item) => item.id === row.id);

  if (index > -1) {
    rows.value = rows.value.filter((item) => item.id !== row.id);
  }
};

const totals = computed(() => ({
  debit: rows.value.reduce((sum, row) => sum + Number(row.debit || 0), 0),

  credit: rows.value.reduce((sum, row) => sum + Number(row.credit || 0), 0),
}));

const clearForm = () => {
  temp_val.acctcode = "";
  temp_val.acctname = "";
  temp_val.debit = "";
  temp_val.credit = "";
};

onMounted(async () => {
  await getAccountCodes();
});
</script>

<template>
  <CardContainer>
    <div class="row q-mb-md">
      <div class="col">
        <q-btn
          flat
          dense
          color="primary"
          label="Click here to input complete details"
        />
      </div>

      <div class="col">
        <q-btn
          flat
          dense
          color="primary"
          label="Click here for contract AND UGP related input"
        />
      </div>
    </div>

    <div class="row justify-center q-gutter-md">
      <q-select
        outlined
        use-input
        fill-input
        hide-selected
        input-debounce="0"
        clearable
        class="col-xs-12 col-md-3"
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
        readonly
        class="col-xs-12 col-md-3"
        label="Account Name"
        v-model="temp_val.acctname"
      />

      <q-input
        outlined
        type="number"
        class="col-xs-12 col-md-2"
        label="Debit"
        placeholder="0"
        v-model="temp_val.debit"
        :readonly="!!temp_val.credit"
      />

      <q-input
        outlined
        type="number"
        class="col-xs-12 col-md-2"
        label="Credit"
        placeholder="0"
        v-model="temp_val.credit"
        :readonly="!!temp_val.debit"
      />

      <q-btn
        dense
        push
        color="accent"
        icon="add"
        class="col-xs-12 col-md-1"
        @click="handleAddEntry"
      >
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          Add Item
        </q-tooltip>
      </q-btn>
    </div>

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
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
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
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

          <q-td />
        </q-tr>
      </template>
    </q-table>
  </CardContainer>
</template>

<script setup>
import { ref, reactive, watch, computed, toRefs } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import { useNotify } from "src/hooks/useNotify";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { entryColumns } from "../constants/jv-initial-values";
import OtherJvDetails from "./OtherJvDetails.vue";
import JvGpc from "./JvGpc.vue";
import { useQuasar } from "quasar";

const notify = useNotify();
const { fetchLibrary } = useLibrariesStore();
const $q = useQuasar();

const props = defineProps({
  formData: {
    type: Object,
    required: true,
  },
});

const otherJvDialog = reactive({
  show: false,
  title: "JV Details",
});

const handleOpenOtherJvDetails = () => {
  otherJvDialog.show = true;
};

const jvGpc = reactive({
  show: false,
  title: "JV GPC",
});

const handleOpenJvGpc = () => {
  jvGpc.show = true;
};

const { formData } = toRefs(props);
const acctcodes = ref([]);
const temp_acctcodes = ref([]);

const temp_val = reactive({
  acctcode: "",
  acctname: "",
  debit: "",
  credit: "",
});

const rows = computed({
  get: () => formData.value.entries,
  set: (value) => {
    formData.value.entries = value;
  },
});

let accountRequestId = 0;
const getAccountCodes = async () => {
  const requestId = ++accountRequestId;
  temp_acctcodes.value = [];
  acctcodes.value = [];
  clearForm();
  if (!formData.value.branch || !formData.value.bookEntryDate) return;
  const response = await fetchLibrary(
    { brcode: formData.value.branch, bookdate: formData.value.bookEntryDate },
    "jv-accounts"
  );

  if (requestId !== accountRequestId) return;
  temp_acctcodes.value = response.data || [];
  acctcodes.value = temp_acctcodes.value;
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
      debit: Number(temp_val.debit || 0),
      credit: Number(temp_val.credit || 0),
    },
  ];

  clearForm();
};

const handleDeleteEntry = (row) => {
  const index = rows.value.indexOf(row);

  if (index > -1) {
    rows.value.splice(index, 1);
  }
};

const confirmDeleteEntry = (row) => {
  $q.dialog({
    title: "Confirm Action",
    message: "Are you sure you want to delete this account entry?",
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    handleDeleteEntry(row);
  });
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

const handleSaveOtherDetails = (entries) => {
  formData.value.entryAccountDetails = [...entries];

  if (formData.value.transferTakeup === "takeup") return;

  if (rows.value.length) {
    $q.dialog({
      title: "Confirm Detail Entries",
      message: "Do you want to proceed with this action?",
      cancel: true,
      persistent: true,
    }).onOk(() => {
      rows.value = [...entries];

      notify.showNotify("positive", "Replaced successfully.");
    });

    return;
  }

  rows.value = [...entries];
};

const handleSaveJvGpcDetails = (entries) => {
  formData.value.entryArDetails = [...entries];

  console.log("JV GPC SAVE", rows.value);
  if (rows.value.length) {
    $q.dialog({
      message: "Existing entries will be replaced by JV AR entries. Continue?",
      cancel: true,
      persistent: true,
    }).onOk(() => {
      rows.value = [...entries];

      notify.showNotify("positive", "Replaced successfully.");
    });

    return;
  }

  rows.value = [...entries];
};


watch(
  () => [formData.value.branch, formData.value.bookEntryDate],
  () => getAccountCodes().catch(() => {
    notify.showNotify("negative", "Unable to load JV accounts. Please try again.");
  }),
  { immediate: true }
);
</script>

<template>
  <CardContainer>
    <div class="row q-mb-md">
      <div class="col">
        <q-btn
          flat
          dense
          color="primary"
          icon="input"
          label="Click here to input complete details"
          @click="handleOpenOtherJvDetails"
        />
      </div>

      <div class="col">
        <q-btn
          flat
          dense
          color="primary"
          icon="input"
          label="Click here for contract AND UGP related input"
          @click="handleOpenJvGpc"
        />
      </div>
    </div>

    <div class="row justify q-gutter-md">
      <q-select
        outlined
        use-input
        fill-input
        hide-selected
        input-debounce="0"
        clearable
        @filter="filterAccount"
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
        readonly
        class="col-xs-12 col-md-4"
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
      />

      <q-input
        outlined
        type="number"
        class="col-xs-12 col-md-2"
        label="Credit"
        placeholder="0"
        v-model="temp_val.credit"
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
      :columns="entryColumns"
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
      <template v-slot:body-cell-action="props">
        <q-td :props="props" align="center">
          <q-btn
            color="red"
            icon="remove_circle"
            dense
            flat
            @click="confirmDeleteEntry(props.row)"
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
    <OtherJvDetails
      :dialog="otherJvDialog"
      :form-data="formData"
      :details="formData.entryAccountDetails"
      @update:show="otherJvDialog.show = $event"
      @save="handleSaveOtherDetails"
    />
    <JvGpc
      :dialog="jvGpc"
      :form-data="formData"
      :details="formData.entryArDetails"
      @update:show="jvGpc.show = $event"
      @save="handleSaveJvGpcDetails"
    />
  </CardContainer>
</template>

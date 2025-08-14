<script setup>
import { onMounted, ref, reactive, toRefs } from "vue";

import SelectFilter from "src/components/QForms/SelectFilter.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import DatePicker from "src/components/QForms/DatePicker.vue";
import { ptype } from "./constants/options";
import { acct_columns, pcv_columns } from "./constants/columns";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { tempval } from "./constants/intialval";

const libStore = useLibraryStore();
const emps = ref([]);
const rows = ref([]);
const acctcodes = ref([]);
const dump_acctcodes = ref([]);
const loading = ref(false);

const props = defineProps({
  data: Object,
  action: Function,
});
const { data, action } = toRefs(props);

const showConfirmation = () => (confirmationData.show = true);

const confirmationData = reactive({
  show: false,
  action: action,
  icon: "account_balance",
  title: "Save new bank?",
});

const optionTaxPayers = reactive({
  label: "Supplier / Other",
  options: [],
  optionClone: [],
  optionLabel: "regname",
  optionValue: "tin",
  key: "paidto",
  model: data,
});

const optionPurchaseType = reactive({
  label: "Purchase Type",
  options: ptype,
  optionClone: ptype,
  optionLabel: "label",
  optionValue: "value",
  key: "ptype",
  model: data,
});

const optionAcctCode = reactive({
  label: "Account Code",
  options: acctcodes,
  optionClone: acctcodes,
  optionLabel: "acctcode",
  optionValue: "acctcode",
  key: "acctcode",
  model: tempval,
});

// signatories
const optionPrep = reactive({
  label: "Prepared By",
  options: emps,
  optionClone: emps,
  optionLabel: "wname",
  optionValue: "EmpID",
  key: "preparedby",
  model: data,
});

const optionChk = reactive({
  label: "Checked By",
  options: emps,
  optionClone: emps,
  optionLabel: "wname",
  optionValue: "EmpID",
  key: "checkedby",
  model: data,
});

const optionAud = reactive({
  label: "Audited By",
  options: emps,
  optionClone: emps,
  optionLabel: "wname",
  optionValue: "EmpID",
  key: "auditedby",
  model: data,
});

const optionApp = reactive({
  label: "Approved By",
  options: emps,
  optionClone: emps,
  optionLabel: "wname",
  optionValue: "EmpID",
  key: "approvedby",
  model: data,
});

const handleAcctCodeOnChange = () => {};

const handleBranchOnChange = () => {};

const handleTaxList = () => {};

onMounted(async () => {
  emps.value = await libStore.getEmployees();
  dump_acctcodes.value = await libStore.getCOA();
  acctcodes.value = dump_acctcodes.value;
});
</script>
<template>
  <CardContainer title="Basic Information">
    <div class="row">
      <InputForm
        design="col-xs-12 col-md-6 q-px-sm"
        label="PCV Number"
        :model="data"
        id="pcvnumber"
        :required="true"
        icon="tag"
      />
      <InputForm
        design="col-xs-12 col-md-6 q-px-sm"
        label="CFP Number"
        :model="data"
        id="cfpnum"
        :required="true"
        icon="tag"
      />
      <InputForm
        design="col-xs-12 col-md-6 q-px-sm"
        label="Branch"
        :model="data"
        id="brcode"
        :required="true"
        icon="location_on"
      />

      <DatePicker
        design="col-xs-12 col-md-6 q-px-sm"
        :model="data"
        id="pcvdate"
        label="Date"
        icon="date_range"
      />
    </div>

    <div class="row">
      <p class="col-sm-12 col-md-12 q-ml-md q-pt-md text-bold">Pay To</p>

      <InputForm
        design="col-xs-12 col-md-6 q-pa-sm "
        label="Name"
        :model="data"
        id="payto"
        :required="false"
        icon="person"
      />
      <InputForm
        design="col-xs-12 col-md-4 q-pa-sm "
        label="Tin"
        :model="data"
        id="paytin"
        :required="false"
        icon="badge"
      />

      <div class="col-xs-12 col-md-2 q-pa-sm" align="center">
        <q-btn
          align="right"
          class="q-pa-md"
          color="accent"
          icon="list_alt"
          label="Tax List"
          @click="handleTaxList"
        />
      </div>

      <q-input
        filled
        class="col-xs-12 col-md-8 q-px-sm q-pt-lg"
        type="textarea"
        label="Particulars"
        v-model="data.particular"
        bg-color="green-1"
        rows="3"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm  q-pt-lg"
        label="Amount"
        :model="data"
        placeholder="0"
        id="pcvamount"
        :required="false"
        icon="local_atm"
      />
    </div>
  </CardContainer>

  <CardContainer>
    <div class="row">
      <InputForm
        design="col-xs-12 col-md-3 q-px-sm q-pt-md q-py-md"
        label="Account Code"
        :model="data"
        id="acctcode"
        :required="false"
        icon="data_object"
      />
      <SelectFilter
        design="col-xs-12 col-md-3 q-px-sm q-pt-md q-py-md"
        :optionProps="optionAcctCode"
        :action="handleAcctCodeOnChange"
        icon="data_object"
        :single="false"
        :required="false"
        :loading="loading"
      />
      <SelectFilter
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-py-md"
        :optionProps="optionTaxPayers"
        :action="handleBranchOnChange"
        icon="inventory_2"
        :single="false"
        :required="false"
        :loading="loading"
      />
      <InputForm
        design="col-xs-12 col-md-3 q-px-sm q-pt-md q-py-md"
        label="Account Name"
        :model="data"
        id="acctcode"
        :required="false"
        icon="account_circle"
      />
      <SelectFilter
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-pt-md q-py-md"
        :optionProps="optionPurchaseType"
        :action="handleBranchOnChange"
        icon="border_all"
        :single="false"
        :loading="loading"
      />
      <InputForm
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-pt-md q-py-md"
        label="Tax"
        :model="data"
        id="tax_desc"
        :required="false"
        icon="receipt"
      />
      <InputForm
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-pt-md q-py-md"
        label="Gross"
        :model="data"
        id="gross"
        :required="false"
        icon="local_atm"
      />
      <InputForm
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-pt-md q-py-md"
        label="Debit"
        :model="data"
        id="debit"
        :required="false"
        icon="local_atm"
      />
      <InputForm
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-pt-md q-py-md"
        label="Credit"
        :model="data"
        id="credit"
        :required="false"
        icon="local_atm"
      />
    </div>

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="acct_columns"
      :loading="loading"
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      no-data-label="No Records available."
      hide-bottom
      class="q-mt-md q-mb-xl"
    >
    </q-table>

    <p class="col-sm-12 col-md-12 q-ml-md q-pt-md text-bold">Signatories</p>
    <div class="row">
      <SelectFilter
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-py-md"
        :optionProps="optionPrep"
        :action="handleBranchOnChange"
        icon="person_pin"
        :single="false"
        :required="false"
        :readonly="true"
        :loading="loading"
      />

      <SelectFilter
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-py-md"
        :optionProps="optionChk"
        :action="handleBranchOnChange"
        icon="person_pin"
        :single="false"
        :required="false"
        :loading="loading"
      />

      <SelectFilter
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-py-md"
        :optionProps="optionAud"
        :action="handleBranchOnChange"
        icon="person_pin"
        :single="false"
        :required="false"
        :loading="loading"
      />

      <SelectFilter
        design="col-xs-12 col-md-3 q-px-sm text-h1 q-py-md"
        :optionProps="optionApp"
        :action="handleBranchOnChange"
        icon="person_pin"
        :single="false"
        :required="false"
        :loading="loading"
      />
    </div>

    <div align="right" class="col-xs-12 col-md-12 q-px-sm q-pt-xl">
      <q-btn
        color="accent"
        icon="save"
        label="save"
        @click="showConfirmation"
      />
    </div>
  </CardContainer>

  <DialogForm :dialogData="confirmationData" />
</template>

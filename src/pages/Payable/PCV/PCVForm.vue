<script setup>
import { onMounted, ref, reactive, toRefs } from "vue";

import SelectFilter from "src/components/QForms/SelectFilter.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import { ptype } from "./constants/options";

const filteredList = ref([]);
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

const handleBranchOnChange = () => {};

const handleTaxList = () => {};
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
      <InputForm
        design="col-xs-12 col-md-6 q-px-sm"
        label="Date"
        :model="data"
        id="pcvdate"
        :required="true"
        icon="date_range"
      />

      <p class="col-sm-12 col-md-12 q-ml-md q-pt-md">Payee</p>

      <InputForm
        design="col-xs-12 col-md-6 q-px-sm"
        label="Name"
        :model="data"
        id="payto"
        :required="false"
        icon="person"
      />
      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Tin"
        :model="data"
        id="paytin"
        :required="false"
        icon="badge"
      />

      <div class="col-xs-12 col-md-2 q-px-sm" align="center">
        <q-btn
          align="right"
          class="q-pa-md"
          color="accent"
          icon="list_alt"
          label="Tax List"
          @click="handleTaxList"
        />
      </div>

      <InputForm
        design="col-xs-12 col-md-8 q-px-sm q-pt-lg"
        label="Particular"
        :model="data"
        id="particular"
        :required="false"
        :type="`textarea`"
        icon="description"
        autogrow
      />
      <InputForm
        design="col-xs-12 col-md-4 q-pt-lg"
        label="Amount"
        :model="data"
        id="pcvamount"
        :required="false"
        icon="local_atm"
      />

      <InputForm
        design="col-xs-12 col-md-2 q-px-sm q-pt-md q-pt-lg"
        label="Account Code"
        :model="data"
        id="acctcode"
        :required="false"
        icon="account_circle"
      />
      <SelectFilter
        design="col-xs-12 col-md-2 q-px-sm text-h1 q-pt-lg"
        :optionProps="optionTaxPayers"
        :action="handleBranchOnChange"
        icon="inventory_2"
        :single="false"
        :required="false"
        :loading="loading"
      />
      <InputForm
        design="col-xs-12 col-md-2 q-px-sm q-pt-md q-pt-lg"
        label="Account Name"
        :model="data"
        id="acctcode"
        :required="false"
        icon="account_circle"
      />
      <SelectFilter
        design="col-xs-12 col-md-4 q-px-sm text-h1 q-pt-md q-pt-lg"
        :optionProps="optionPurchaseType"
        :action="handleBranchOnChange"
        icon="border_all"
        :single="false"
        :loading="loading"
      />
      <InputForm
        design="col-xs-12 col-md-2 q-px-sm q-pt-md q-pt-lg"
        label="Tax"
        :model="data"
        id="tax_desc"
        :required="false"
        icon="receipt"
      />
      <q-table> </q-table>

      <div align="right" class="col-xs-12 col-md-12 q-px-sm q-pt-xl">
        <q-btn
          color="accent"
          icon="save"
          label="save"
          @click="showConfirmation"
        />
      </div>
    </div>
  </CardContainer>

  <DialogForm :dialogData="confirmationData" />
</template>

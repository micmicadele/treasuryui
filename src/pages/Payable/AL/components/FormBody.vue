<script setup>
import BaseTable from "src/components/Base/BaseTable.vue";
import CardContainer from "src/components/CardContainer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { useInitialData } from "../composable/useInitialData";
import { useALStore } from "src/stores/Payables/al-store";
import { reactive, ref, toRefs, watchEffect } from "vue";
import { table_column } from "../constants/columns";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
const { item, optionTaxPayers, taxpayers } = useInitialData();

const coa = ref([]);
const { getCOA } = useALStore();

const changeCOA = () => {
  const find = coa.value.find((obj) => obj.cde == item.acctcode);
  item.acctname = find?.nme;
};

watchEffect(async () => {
  if (formdata.value.brcode) {
    coa.value = await getCOA(formdata.value.brcode);
  }
});
</script>

<template>
  <CardContainer>
    <div class="row">
      <q-select
        outlined
        clearable
        v-model="item.acctcode"
        :options="coa"
        option-label="cde"
        option-value="cde"
        class="col-xs-12 col-md-6 q-px-xs q-my-sm"
        emit-value
        map-options
        label="Account Code"
        :null-value="null"
        @update:model-value="changeCOA"
      />
      <InputForm
        icon=""
        :model="item"
        id="acctname"
        label="Account Name"
        :readonly="true"
        design="col-xs-12 col-md-6 q-px-xs q-my-sm"
      />

      <q-select
        outlined
        clearable
        v-model="item.paidto"
        :options="taxpayers"
        option-label="label"
        option-value="value"
        class="col-xs-12 col-md-6 q-px-xs q-my-sm"
        emit-value
        map-options
        label="Account Code"
        :null-value="null"
      />
      <!-- <SelectFilter
        :optionProps="optionTaxPayers"
        design="col-xs-12 col-md-6 q-px-xs q-my-sm"
      /> -->
      <InputForm
        icon=""
        :model="item"
        id="particulars"
        label="Particulars"
        design="col-xs-12 col-md-12 q-px-xs q-my-sm"
      />
      <InputForm
        icon=""
        :model="item"
        id="gross"
        label="Gross"
        design="col-xs-12 col-md-3 q-px-xs q-my-sm"
      />
      <InputForm
        icon=""
        :model="item"
        id="debit"
        label="Debit"
        design="col-xs-12 col-md-3 q-px-xs q-my-sm"
      />
      <InputForm
        icon=""
        :model="item"
        id="credit"
        label="Credit"
        design="col-xs-12 col-md-3 q-px-xs q-my-sm"
      />
    </div>
  </CardContainer>
  <CardContainer>
    <BaseTable
      :rows="item.accounts"
      :columns="table_column"
      :hasFilter="false"
    ></BaseTable>
  </CardContainer>
</template>

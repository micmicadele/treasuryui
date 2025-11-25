<script setup>
import { toRefs } from "vue";

const props = defineProps({
  details: {
    type: Object,
    required: true,
  },
  initValues: {
    required: true,
  },
});

const { details, initValues } = toRefs(props);
</script>
<template>
  <div class="row">
    <q-select
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Select Branch"
      outlined
      :clearable="true"
      :use-input="true"
      :input-debounce="300"
      option-value="value"
      option-label="label"
      emit-value
      map-options
      hide-selected
      readonly
      fill-input
      :options="initValues.branches.main"
      v-model="details.BrCode"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="OR Number"
      outlined
      readonly
      v-model="details.OrNumber"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="OR Date"
      outlined
      readonly
      v-model="details.OrDate"
    />
  </div>
  <div class="row">
    <q-select
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Select Reference Doc"
      outlined
      emit-value
      map-options
      fill-input
      :options="[
        { label: 'OTHERS', value: 7 },
        { label: 'CONTRACT', value: 4 },
      ]"
      readonly
      v-model="details.RefDoc"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Reference Number"
      debounce="800"
      outlined
      v-model="details.RefNumber"
    />

    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Client Name"
      readonly
      outlined
      v-model="details.RecFromName"
    />
  </div>

  <div class="row">
    <q-input
      class="col-xs-12 col-md-2 q-pa-sm"
      label="Cash"
      outlined
      v-model="details.Amount"
    />
    <q-input
      class="col-xs-12 col-md-2 q-pa-sm"
      label="Card"
      outlined
      v-model="details.CARDAMOUNT"
    />

    <q-input
      class="col-xs-12 col-md-2 q-pa-sm"
      label="Check"
      type="number"
      v-model="details.ChkAmount"
      outlined
    />

    <q-input
      class="col-xs-12 col-md-3 q-pa-sm"
      label="Bank Name"
      v-model="details.BankName"
      outlined
    />

    <q-input
      class="col-xs-12 col-md-1 q-pa-sm"
      label="Check Date"
      outlined
      v-model="details.CheckDate"
    >
    </q-input>
    <q-input
      class="col-xs-12 col-md-1 q-pa-sm"
      label="Check Number"
      outlined
      v-model="details.CheckNumber"
    />

    <q-input
      class="col-xs-12 col-md-1 q-pa-sm"
      label="VAT"
      outlined
      step="0.01"
      v-model="details.VAT"
      type="number"
    />
  </div>
</template>

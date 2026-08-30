<script setup>
import { ref, toRefs, watch } from "vue";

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

watch(
  () => [details.value.oramount, details.value.chkamount],
  (newVal) => {
    const orAmount = parseFloat(details.value.oramount) || 0;
    const chkAmount = parseFloat(details.value.chkamount) || 0;
    const totalAmount = orAmount + chkAmount;

    if (details.value.vatable == 1) {
      let tax = totalAmount / 1.12;
      details.value.vat = (totalAmount - tax).toFixed(2);
    }
  }
);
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
      readonly
      map-options
      hide-selected
      fill-input
      :options="initValues.branches.main"
      v-model="details.brcode"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="OR Number"
      outlined
      readonly
      v-model="details.ornumber"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="OR Date"
      outlined
      readonly
      v-model="details.ordate"
    />
  </div>
  <div class="row">
    <q-input
      class="col-xs-12 col-md-6 q-pa-sm"
      label="OP Number"
      debounce="800"
      outlined
      v-model="details.opnumber"
    />

    <q-input
      class="col-xs-12 col-md-6 q-pa-sm"
      label="Payor"
      readonly
      outlined
      v-model="details.payor"
    />
  </div>

  <div class="row">
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Cash"
      outlined
      v-model="details.oramount"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Check"
      type="number"
      v-model="details.chkamount"
      outlined
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="VAT"
      outlined
      readonly
      v-model="details.vat"
    />
  </div>
</template>

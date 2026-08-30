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
    <!-- <q-select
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
    /> -->
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Reference Document"
      debounce="800"
      outlined
      v-model="details.reftype"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Reference Number"
      debounce="800"
      outlined
      v-model="details.opnumber"
    />

    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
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
      v-model="details.cashamount"
    />
    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Card"
      outlined
      v-model="details.ccamount"
    />

    <q-input
      class="col-xs-12 col-md-4 q-pa-sm"
      label="Check"
      type="number"
      v-model="details.chkamount"
      outlined
    />
  </div>
</template>

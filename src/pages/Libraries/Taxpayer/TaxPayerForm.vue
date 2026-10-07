<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
});

const { data, action } = toRefs(props);
</script>
<template>
  <CardContainer title="Taxpayer Information">
    <div class="row">
      <q-input
        class="col-xs-12 col-md-4 q-pa-sm"
        outlined
        label="TIN NUMBER"
      ></q-input>
      <q-input
        class="col-xs-12 col-md-2 q-pa-sm"
        outlined
        label="TIN NUMBER"
      ></q-input>
      <q-input
        class="col-xs-12 col-md-3 q-pa-sm"
        outlined
        label="TYPE"
      ></q-input>
      <q-input
        class="col-xs-12 col-md-3 q-pa-sm"
        outlined
        label="VAT"
      ></q-input>
    </div>
    <div class="row">
      <q-input
        class="col-xs-12 col-md-3 q-pa-sm"
        outlined
        label="Last Name"
      ></q-input>
      <q-input
        class="col-xs-12 col-md-3 q-pa-sm"
        outlined
        label="First Name"
      ></q-input>
      <q-input
        class="col-xs-12 col-md-3 q-pa-sm"
        outlined
        label="Middle Name"
      ></q-input>
      <q-input
        class="col-xs-12 col-md-3 q-pa-sm"
        outlined
        label="Suffix"
      ></q-input>
    </div>

    <div class="row">
      <q-input
        class="col-12 q-pa-sm"
        outlined
        type="textarea"
        label="Registered Name"
      ></q-input>
      <q-input
        class="col-xs-12 col-md-6 q-pa-sm"
        outlined
        label="Payee Name"
      ></q-input>
    </div>
    <div align="right">
      <q-btn
        push
        class="q-pa-sm"
        type="submit"
        icon="save"
        color="primary"
        label="Save"
      >
      </q-btn>
    </div>
  </CardContainer>
</template>

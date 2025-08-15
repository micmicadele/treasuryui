<script setup>
import { toRefs, reactive, onMounted } from "vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  dialog: Object,
  data: Object,
  options: Object,
});
const { dialog, data, options } = toRefs(props);

const temp = reactive({
  Tin: null,
  RegName: null,
});

const optionTin = reactive({
  label: "Tin Number",
  options: options,
  optionClone: options,
  optionLabel: "RegName",
  optionValue: "RegName",
  key: "Tin",
  model: temp,
});

const optionTaxPayers = reactive({
  label: "Tax Payer Name",
  options: options,
  optionClone: options,
  optionLabel: "RegName",
  optionValue: "RegName",
  key: "RegName",
  model: temp,
});
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <q-card-section class="row items-center justify-center text-center">
        <span class="q-ml-sm text-h6">{{ dialog.title }}</span>
      </q-card-section>

      <div class="row">
        <p class="text-bold col-sm-12 col-md-12">Find by:</p>
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm q-pt-md q-py-md"
          :optionProps="optionTin"
          icon="tag"
          :single="false"
          :required="false"
        />
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm q-pt-md q-py-md"
          :optionProps="optionTaxPayers"
          icon="account_circle"
          :single="false"
          :required="false"
        />
      </div>

      <div class="row q-mt-md">
        <p class="text-bold col-sm-12 col-md-12">Details</p>
        <InputForm
          design="col-xs-12 col-md-6 q-px-sm"
          label="Tax Payer"
          :model="data"
          id="taxpayer_name"
          :required="true"
          icon="person"
          readonly
        />
        <InputForm
          design="col-xs-12 col-md-6 q-px-sm"
          label="TIN"
          :model="data"
          id="tin"
          :required="true"
          icon="badge"
          readonly
        />
        <q-card-actions class="col-12" align="right">
          <q-btn
            dense
            flat
            label="Cancel"
            color="red"
            v-close-popup
            @click="() => (dialog.show = !dialog.show)"
          />
          <q-btn
            :disable="dialog.rsnumber == ''"
            dense
            flat
            label="Okay"
            color="primary"
            @click="dialog.action"
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>

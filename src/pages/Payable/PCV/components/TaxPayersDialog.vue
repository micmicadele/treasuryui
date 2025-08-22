<script setup>
import { toRefs, reactive, onMounted, ref } from "vue";
import FilterTaxPayer from "./FilterTaxPayer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  dialog: Object,
  data: Object,
});
const { dialog, data } = toRefs(props);

const optionTin = reactive({
  label: "Tin Number",
  filter_by: "tin",
  optionLabel: "TIN",
  optionValue: "custom_value",
  key: "TIN",
  model: data,
});

const optionTaxPayers = reactive({
  label: "Tax Payer Name",
  filter_by: "name",
  optionLabel: "RegName",
  optionValue: "custom_value",
  key: "RegName",
  model: data,
});

const handleTaxPayerSelection = (selected) => {
  console.log(selected);
  if (selected && typeof selected === "object") {
    // Example: assign TIN and RegName from the selected taxpayer
    data.value.TIN = selected.TIN || "";
    data.value.RegName = selected.RegName || "";
  } else {
    // Handle case where selection is cleared
    data.value.TIN = "";
    data.value.RegName = "";
  }
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer style="width: 1200px; max-width: 90vw; min-height: 350px">
      <q-card-section class="row items-center justify-center text-center">
        <span class="q-ml-sm text-h6">{{ dialog.title }}</span>
      </q-card-section>

      <div class="row">
        <p class="text-bold col-sm-12 col-md-12">Find by:</p>
        <FilterTaxPayer
          design="col-xs-12 col-md-6 q-px-sm q-pt-md q-py-md"
          :optionProps="optionTin"
          icon="tag"
          :readonly="!!data.RegName"
          :single="false"
          clearable
          :required="false"
          @action="handleTaxPayerSelection"
        />
        <FilterTaxPayer
          design="col-xs-12 col-md-6 q-px-sm q-pt-md q-py-md"
          :optionProps="optionTaxPayers"
          :readonly="!!data.TIN"
          icon="account_circle"
          clearable
          :single="false"
          :required="false"
          @action="handleTaxPayerSelection"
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

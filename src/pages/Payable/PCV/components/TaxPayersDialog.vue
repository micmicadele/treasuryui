<script setup>
import { toRefs, reactive, watch, ref } from "vue";
import FilterTaxPayer from "./FilterTaxPayer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  dialog: Object,
  data: Object,
});
const { dialog, data } = toRefs(props);

const temp_data = reactive({
  TIN: "",
  RegName: "",
  taxpayer_name: "",
  tin: "",
});

const optionTin = reactive({
  label: "Tin Number",
  filter_by: "tin",
  optionLabel: "TIN",
  optionValue: "custom_value",
  key: "TIN",
  model: temp_data,
});

const optionTaxPayers = reactive({
  label: "Tax Payer Name",
  filter_by: "name",
  optionLabel: "RegName",
  optionValue: "custom_value",
  key: "RegName",
  model: temp_data,
});

watch(
  () => [temp_data.TIN, temp_data.RegName],
  ([newTIN, newRegName]) => {
    var details = [];

    if (newTIN == "" && newRegName == "") {
      return;
    }

    if (newTIN) {
      details = newTIN.custom_value.split("|");
    } else if (newRegName) {
      details = newRegName.custom_value.split("|");
    }

    data.value.paytin = details[1];

    temp_data.taxpayer_name = details[0];

    if (details[0]) {
      temp_data.taxpayer_name = details[0].replace(/\[.*?\]/, "");
      data.value.payto = details[0].replace(/\[.*?\]/, "");
    }
    temp_data.tin = details[1];
  }
);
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
        />
        <FilterTaxPayer
          design="col-xs-12 col-md-6 q-px-sm q-pt-md q-py-md"
          :optionProps="optionTaxPayers"
          :readonly="!!data.TIN"
          icon="account_circle"
          clearable
          :single="false"
          :required="false"
        />
      </div>

      <div class="row q-mt-md">
        <p class="text-bold col-sm-12 col-md-12">Details</p>
        <InputForm
          design="col-xs-12 col-md-6 q-px-sm"
          label="Tax Payer"
          :model="temp_data"
          id="taxpayer_name"
          :required="true"
          icon="person"
          readonly
        />
        <InputForm
          design="col-xs-12 col-md-6 q-px-sm"
          label="TIN"
          :model="temp_data"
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
            dense
            flat
            label="Select"
            color="primary"
            @click="
              () => {
                if (temp_data.tin || temp_data.taxpayer_name)
                  //clear the fields then close
                  dialog.show = !dialog.show;
                temp_data.TIN = '';
                temp_data.RegName = '';
                temp_data.tin = '';
                temp_data.taxpayer_name = '';
              }
            "
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>

<script setup>
import CardContainer from "src/components/CardContainer.vue";
import SelectFilter from "src/components/Selectors/SelectFilter.vue";
import { reactive, toRefs, ref } from "vue";
import { typeOptions, monthOptions, yearOptions } from "src/hooks/options.js";
import { fsSourcesDropdown } from "./constants/options.js";

const props = defineProps({
  data: Object,
  extract: Function,
  finalize: Function,
  print: Function,
  isLoading: Boolean,
  accounting_record: String,
});
const { data, extract, finalize, print, isLoading } = toRefs(props);

const state = reactive({
  subreport: true,
  month: false,
});

const createOptionProps = (
  customLabel,
  optionClone,
  optionLabel,
  optionValue,
  key,
  model
) =>
  reactive({ customLabel, optionClone, optionLabel, optionValue, key, model });

const typeProps = createOptionProps(
  "Investor Type",
  typeOptions,
  "label",
  "value",
  "is_investor",
  data
);

const subReportProps = createOptionProps(
  "Accounting Record",
  fsSourcesDropdown,
  "label",
  "value",
  "accounting_record",
  data
);

const monthProps = createOptionProps(
  "Month",
  monthOptions,
  "label",
  "value",
  "month",
  data
);

const yearProps = createOptionProps(
  "Year",
  yearOptions,
  "label",
  "label",
  "year",
  data
);
</script>
<template>
  <CardContainer>
    <p class="text-subtitle2">Extraction Form</p>
    <div class="row">
      <SelectFilter
        dense
        design="col-sm-12 col-md-2 q-py-md q-px-md q-pb-md"
        :optionProps="typeProps"
        :isRule="false"
      />
      <SelectFilter
        dense
        design="col-sm-12 col-md-2 q-py-md q-px-md q-pb-md"
        :optionProps="monthProps"
        :isRule="false"
        :readonly="state.month"
      />
      <SelectFilter
        dense
        design="col-sm-12 col-md-2 q-py-md q-px-md q-pb-md"
        :optionProps="yearProps"
        :isRule="false"
      />
      <!-- <SelectFilter
        dense
        design="col-sm-12 col-md-2 q-py-md q-px-md q-pb-md"
        :optionProps="subReportProps"
        :isRule="false"
      /> -->
      <q-btn
        class="col q-mx-sm q-my-md col"
        color="accent"
        text-color="black"
        label="Extract"
        icon="drive_folder_upload"
        :loading="isLoading"
        @click="extract()"
      />
      <!-- @click="
          accounting_record === 'trial-balance'
            ? finalize()
            : accounting_record === 'financial-statement'
            ? print()
            : extract()
        " -->

      <q-btn
        class="col-sm-12 col-md-3 q-px-sm q-my-md"
        color="accent"
        text-color="black"
        :label="data.Posted == 1 ? `Posted` : `Post`"
        :icon="data.Posted == 1 ? `done_all` : `send`"
        @click="finalize"
        :loading="isLoading"
        :disable="
          accounting_record == `spread-of-dividends` ||
          data.row_datas.length == 0 ||
          data.Posted == 1
            ? true
            : false
        "
      />
    </div>
  </CardContainer>
</template>

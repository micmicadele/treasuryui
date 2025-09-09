<script setup>
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import DateRange from "src/components/QForms/DateRange.vue";
import { reactive, ref, toRefs } from "vue";
import { useInitialData } from "../composables/useInitilData";

const props = defineProps({
  formdata: Object,
  years: Array,
  branches: Array,
});

const { formdata, years, branches } = toRefs(props);
const { stats } = useInitialData();

const optionYearsProps = reactive({
  label: "Year",
  options: years.value,
  optionClone: years,
  optionLabel: "year",
  optionValue: "year",
  key: "year",
  model: formdata.value,
});

const optionBranchesProps = reactive({
  label: "Branch",
  options: branches.value,
  optionClone: branches,
  optionLabel: "BrLoc",
  optionValue: "BrCode",
  key: "brcode",
  model: formdata.value,
});

const optionStatusProps = reactive({
  label: "Status",
  options: stats.value,
  optionClone: stats,
  optionLabel: "status",
  optionValue: "val",
  key: "status",
  model: formdata.value,
});

const selectProps = ref([
  optionBranchesProps,
  // optionYearsProps,
  optionStatusProps,
]);
</script>

<template>
  <q-card style="min-width: 250px">
    <q-card-section class="q-gutter-sm">
      <q-select
        v-for="(select, index) in selectProps"
        :key="index"
        dense
        outlined
        clearable
        v-model="select.model[select.key]"
        :options="select.options"
        :option-label="select.optionLabel"
        :option-value="select.optionValue"
        emit-value
        map-options
        :label="select.label"
        :null-value="null"
      />
      <DateRange :dates="formdata" />
    </q-card-section>
  </q-card>
</template>

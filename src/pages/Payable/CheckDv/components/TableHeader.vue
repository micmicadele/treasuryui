<script setup>
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { reactive, ref, toRefs } from "vue";

const props = defineProps({
  formdata: Object,
  years: Array,
  branches: Array,
});

const { formdata, years, branches } = toRefs(props);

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

const selectProps = ref([optionBranchesProps, optionYearsProps]);
</script>

<template>
  <div class="row">
    <SelectFilter
      v-for="(select, index) in selectProps"
      :key="index"
      dense
      icon=""
      design="col-6 q-px-sm"
      :optionProps="select"
    />
  </div>
</template>

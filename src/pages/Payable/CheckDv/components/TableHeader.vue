<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { reactive, ref, toRefs } from "vue";
import { useAction } from "../composables/useAction";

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

const { handleForRelease } = useAction();
</script>

<template>
  <SelectFilter
    v-for="(select, index) in selectProps"
    :key="index"
    dense
    fontSize="text-h6"
    icon=""
    design="q-px-sm"
    :optionProps="select"
  />
  <BaseButton
    :flat="false"
    :round="false"
    :dense="false"
    style="width: 100%"
    icon="article"
    label="Print For Release"
    @click="handleForRelease"
  />
</template>

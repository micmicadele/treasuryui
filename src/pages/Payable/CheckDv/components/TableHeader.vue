<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import TransmitDialog from "../components/TransmitDialog.vue";
import { reactive, ref, toRefs } from "vue";
import { useAction } from "../composables/useAction";
import { useInitialData } from "../composables/useInitilData";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";

const props = defineProps({
  formdata: Object,
  years: Array,
  branches: Array,
});

const { formdata, years, branches } = toRefs(props);
const { checklist, stats } = useInitialData();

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
  optionYearsProps,
  optionStatusProps,
]);

const { handleForRelease } = useAction();
const { getTransmital } = useCheckDVStore();

const handleClearTransit = () => {
  checklist.value = [];
};

const handleGetTransit = async () => {
  checklist.value = await getTransmital();
};
</script>

<template>
  <SelectFilter
    v-for="(select, index) in selectProps"
    :key="index"
    dense
    outlined
    fontSize="caption-1"
    icon=""
    design="q-px-sm"
    :optionProps="select"
  />
  <div style="width: 100%" class="row q-px-xs">
    <BaseButton
      :flat="false"
      :round="false"
      :dense="true"
      design="col-6 q-px-xs"
      label="For Release"
      @click="handleForRelease"
    />
    <BaseButton
      :flat="false"
      :round="false"
      :dense="true"
      design="col-6 q-px-xs"
      color="green-8"
      label="Transit DV"
      @click="handleGetTransit"
    />
  </div>

  <TransmitDialog :row="checklist" @close="handleClearTransit" />
</template>

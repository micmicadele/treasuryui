<script setup>
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import BaseSelectFilter from "../Base/BaseSelectFilter.vue";
import { reactive, onMounted, ref } from "vue";
const { getBanks } = useBankProfilingStore();
const props = defineProps({
  branch: {
    type: Object,
    required: true,
  },
  design: {
    type: String,
    default: "col-xs-12 col-md-6 q-px-sm q-pb-md",
  },
});

const banks = ref([]);
const fetching = ref(true);

const optionUserProps = reactive({
  label: "Selected Bank",
  options: banks,
  optionLabel: "bankname",
  model: props.branch,
  key: "bankinitial",
});

onMounted(async () => {
  banks.value = [
    {
      bankid: null,
      bankinitial: "",
      bankname: "All Banks",
    },
    ...(await getBanks()),
  ];

  banks.value.sort((a, b) => a.bankname.localeCompare(b.bankname));

  fetching.value = false;
});
</script>
<template>
  <BaseSelectFilter
    :design="design"
    :optionProps="optionUserProps"
    :loading="fetching"
    :disabled="fetching"
  />
  <!-- :clearable="true" :required="true" :multiple="true" -->
</template>

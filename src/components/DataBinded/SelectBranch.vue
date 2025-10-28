<script setup>
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import BaseSelectFilter from "../Base/BaseSelectFilter.vue";
import { reactive, onMounted, ref } from "vue";
const { getBranch } = useBankProfilingStore();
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

const branches = ref([]);
const fetching = ref(true);

const optionUserProps = reactive({
  label: "Selected Branch",
  options: branches,
  optionLabel: "BrLoc",
  optionValue: "BrCode",
  model: props.branch,
  key: "brcode",
});

onMounted(async () => {
  branches.value = await getBranch();
  fetching.value = false;
});
</script>
<template>
  <BaseSelectFilter
    :design="design"
    :optionProps="optionUserProps"
    :emit-value="true"
    :loading="fetching"
    :disabled="fetching"
  />
  <!-- :clearable="true" :required="true" :multiple="true" -->
</template>

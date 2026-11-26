<script setup>
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import BaseSelectFilter from "../Base/BaseSelectFilter.vue";
import { reactive, onMounted, ref } from "vue";
import useAuthStore from "src/stores/auth-user/auth-store.js";
const { getBranch } = useBankProfilingStore();
const { fetchBranchAccess } = useAuthStore();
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
const userBranchAccess = ref([]);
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
  const [branchList, branchAccess] = await Promise.all([
    getBranch(),
    fetchBranchAccess(),
  ]);

  userBranchAccess.value = branchAccess;

  const accessibleBranchCodes = new Set(
    userBranchAccess.value.map(({ value }) => String(value).trim()),
  );

  const filteredBranches = branchList.filter(({ BrCode }) =>
    accessibleBranchCodes.has(String(BrCode).trim()),
  );

  // Add "All Branches" option at the beginning
  branches.value = [
    {
      BrCode: "ALL",
      BrLoc: "All Branches",
    },
    ...filteredBranches,
  ];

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

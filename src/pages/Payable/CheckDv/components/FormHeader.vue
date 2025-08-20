<script setup>
import CardContainer from "src/components/CardContainer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { onMounted, reactive, ref, toRefs, watchEffect } from "vue";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
const banks = ref([]);
const branches = ref([]);
const { getBranches } = useLibraryStore();
const { getBank } = useCheckDVStore();

const optionBranchesProps = reactive({
  label: "Branch",
  options: branches.value,
  optionClone: branches,
  optionLabel: "BrLoc",
  optionValue: "BrCode",
  key: "brcode",
  model: formdata.value,
});

const optionBankProps = reactive({
  label: "Bank",
  options: banks.value,
  optionClone: banks,
  optionLabel: "bank",
  optionValue: "bank",
  key: "bank",
  model: formdata.value,
});

const optionProps = ref([optionBranchesProps, optionBankProps]);

onMounted(async () => {
  branches.value = await getBranches();
});

watchEffect(async () => {
  if (formdata.value.brcode) banks.value = await getBank(formdata.value.brcode);
});
</script>

<template>
  <CardContainer title="FORM HEADER">
    <div class="row">
      <SelectFilter
        v-for="(option, index) in optionProps"
        :key="index"
        dense
        fontSize="caption-1"
        icon="apartment"
        design="col-xs-12 col-md-4 q-px-sm"
        :option-props="option"
      />
      <InputForm
        dense
        design="col-xs-12 col-md-3 q-px-sm"
        icon="tag"
        fontSize="caption-1"
        :label="formdata.various ? 'DV Number' : 'Check Number'"
        :id="formdata.various ? 'dvnumber' : 'checknumber'"
        :model="formdata"
      />
      <q-checkbox
        class="col q-px-sm q-mb-sm"
        input-class="caption-1"
        v-model="formdata.various"
        label="Various"
      />
    </div>
  </CardContainer>
</template>

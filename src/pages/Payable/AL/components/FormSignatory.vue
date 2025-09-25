<script setup>
import { reactive, toRefs } from "vue";
import { useInitialData } from "../composable/useInitialData";
import SignatoryFilter from "../../PCV/components/SignatoryFilter.vue";

const props = defineProps({
  formdata: Object,
  employee: Array,
});

const { employees } = useInitialData();
const { formdata } = toRefs(props);

const optionPreparedBy = reactive({
  label: "Prepared By",
  option: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "wnam",
  model: formdata.value,
  key: "preparedby",
});

const optionCheckedBy = reactive({
  label: "Checked By",
  option: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "wname",
  model: formdata.value,
  key: "checkedby",
});

const optionApprovedBy = reactive({
  label: "Approved By",
  option: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "wname",
  model: formdata.value,
  key: "approvedby",
});
</script>

<template>
  <div class="row">
    <SignatoryFilter
      design="col-xs-12 col-md-4 q-px-sm q-py-md"
      :optionProps="optionPreparedBy"
      icon=""
      :required="false"
      clearable
      :hint="formdata.preparedpos"
    />
    <SignatoryFilter
      design="col-xs-12 col-md-4 q-px-sm q-py-md"
      :optionProps="optionCheckedBy"
      icon=""
      :required="false"
      clearable
      :hint="formdata.checkedpos"
    />

    <SignatoryFilter
      design="col-xs-12 col-md-4 q-px-sm q-py-md"
      :optionProps="optionApprovedBy"
      icon=""
      :required="false"
      clearable
      :hint="formdata.approvedpos"
    />
  </div>
</template>

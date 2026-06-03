<script setup>
import { onMounted, reactive, ref, toRefs } from "vue";
import { useLibraryStore } from "src/stores/library-store/library-store";
import SignatoryFilter from "../../PCV/components/SignatoryFilter.vue";

const props = defineProps({
  formdata: {
    type: Object,
    default: () => ({
      preparedby: "",
      checkedby: "",
      approvedby: "",
      preparedpos: "",
      checkedpos: "",
      approvedpos: "",
    }),
  },
  employee: Array,
  action: Function,
});

const { formdata } = toRefs(props);

const employees = ref([]);

const { getEmployees } = useLibraryStore();

const optionPreparedBy = reactive({
  label: "Prepared By",
  options: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "wname",
  model: formdata.value,
  key: "preparedby",
});

const optionCheckedBy = reactive({
  label: "Checked By",
  options: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "wname",
  model: formdata.value,
  key: "checkedby",
});

const optionApprovedBy = reactive({
  label: "Approved By",
  options: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "wname",
  model: formdata.value,
  key: "approvedby",
});

onMounted(async () => {
  employees.value = await getEmployees();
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

<script setup>
import { useLibraryStore } from "src/stores/library-store/library-store";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import CardContainer from "src/components/CardContainer.vue";
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import { onMounted, reactive, ref, toRefs } from "vue";
import { menu_column } from "./constants/column";

const props = defineProps({
  formdata: Object,
  menus: Array,
  readonly: { type: Boolean, default: false },
});

const emits = defineEmits(["save"]);

const { formdata, menus } = toRefs(props);

const Employee = ref([]);
const Roles = ref([]);

const optionEmployeeProps = reactive({
  label: "Employee",
  options: Employee.value,
  optionClone: Employee,
  optionLabel: "wname",
  optionValue: "EmpID",
  key: "EmpID",
  model: formdata.value,
});

const optionRoleProps = reactive({
  label: "Role",
  options: Roles.value,
  optionClone: Roles,
  optionLabel: "role",
  optionValue: "role",
  key: "System",
  model: formdata.value,
});

const optionProps = ref([optionEmployeeProps, optionRoleProps]);

const { getEmployees } = useLibraryStore();
const handleSave = async () => {
  emits("save");
};

onMounted(async () => {
  const roles = ["admin", "finance", "treasury"];
  Employee.value = await getEmployees();
  Roles.value = roles.map((role) => {
    return { role: role.toUpperCase() };
  });
});
</script>

<template>
  <CardContainer title="User Information">
    <div class="row">
      <SelectFilter
        v-for="(option, index) in optionProps"
        :key="index"
        design="col-xs-12 col-md-5 q-px-sm"
        :optionProps="option"
        icon="people"
        :readonly="readonly"
      />
      <BaseButton
        design="col q-mb-md"
        icon="save"
        :dense="false"
        :flat="false"
        label="save"
        @click="handleSave"
      />
    </div>
  </CardContainer>
  <BaseTable
    v-model:selected="formdata.menus"
    row-key="ChildCode"
    selection="multiple"
    :rows="menus"
    :columns="menu_column"
    :hideBottom="true"
  />
</template>

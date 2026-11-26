<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import RadioTable from "src/components/Base/RadioTable.vue";
import CardContainer from "src/components/CardContainer.vue";
import ConfirmationDialog from "src/components/Dialog/ConfirmationDialog.vue";
import PageContainer from "src/components/PageContainer.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { createModalInstance } from "src/composables/dialogs/createModalInstance";
import { useNotify } from "src/hooks/useNotify";
import { useApproversStore } from "src/stores/approvers-store/approvers-store";
import { onMounted, reactive, ref } from "vue";

const { getModules, getEmployees, getApprovers, storeApprover } =
  useApproversStore();
const { danger, pageLoading, success } = useNotify();
const { dialog, showConfirmationDialog } = createModalInstance();

const moduleApprover = reactive({
  module_id: null,
});

const selectedApprovers = reactive({
  data: [],
});

const modules = ref([]);
const employees = ref([]);
const currentApprovers = ref([]);
const columns = ref([]);
const loading = ref(true);
const rowKey = ref("EmpId");
const tab = ref("Current");

const getModuleId = (module) => module?.id ?? module;

const employeeColumns = [
  {
    name: "EmpId",
    required: true,
    label: "Employee ID",
    align: "left",
    field: "EmpId",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "name",
    required: true,
    label: "Employee",
    align: "left",
    field: "name",
    format: (val) => `${val}`,
    sortable: true,
  },
];

const optionModuleProps = reactive({
  label: "Select Module",
  options: [],
  optionClone: modules,
  optionLabel: "module_name",
  optionValue: "module_id",
  key: "module_id",
  model: moduleApprover,
});

const setSelectedData = async () => {
  selectedApprovers.data = [];
  currentApprovers.value = [];

  const moduleId = getModuleId(moduleApprover.module_id);

  if (!moduleId) {
    return;
  }

  loading.value = true;
  try {
    const response = await getApprovers();
    const existingApproverIds = response
      .filter((approver) => String(approver.module_id) === String(moduleId))
      .map((approver) => String(approver.user_id));

    currentApprovers.value = employees.value.filter((employee) =>
      existingApproverIds.includes(String(employee.EmpId))
    );
    selectedApprovers.data = [...currentApprovers.value];

    success("Approvers fetched successfully.");
  } catch (error) {
    selectedApprovers.data = [];
    danger(error.response?.data?.message || "Error fetching approvers.");
  } finally {
    loading.value = false;
  }
};

const handleModuleChange = async (value) => {
  moduleApprover.module_id = value;
  await setSelectedData();
};

onMounted(async () => {
  pageLoading(true);
  loading.value = true;

  try {
    employees.value = await getEmployees();
    modules.value = (await getModules()).filter(module => !['RFV Unposting Requests', 'JV Unpost/Delete Requests'].includes(module.module_name));

    optionModuleProps.options = [...modules.value];
    columns.value = employeeColumns;
  } catch (error) {
    danger(error.response?.data?.message || "Error loading approvers setup.");
  } finally {
    pageLoading(false);
    loading.value = false;
  }
});

const saveApprovers = async () => {
  if (!moduleApprover.module_id) {
    danger("Please select a module.");
    return;
  }

  if (selectedApprovers.data.length === 0) {
    danger("Please select at least one (1) approver.");
    return;
  }

  try {
    const formData = {
      module_id: getModuleId(moduleApprover.module_id),
      user_id: selectedApprovers.data.map((employee) => employee.EmpId),
    };

    const response = await storeApprover(formData);
    success(response?.message || "Approvers saved successfully.");
    await setSelectedData();
  } catch (error) {
    danger(error.response?.data?.message || "Error saving approvers.");
  }
};

const handleSave = () => {
  showConfirmationDialog({
    title: "Are you sure you want to save the changes?",
    confirmAction: async () => {
      await saveApprovers();
    },
  });
};
</script>

<template>
  <PageContainer>
    <ConfirmationDialog :dialogData="dialog" />
    <CardContainer>
      <div class="row">
        <SelectFilter
          :optionProps="optionModuleProps"
          icon=""
          design="col-md-10 col-xs-12"
          :action="handleModuleChange"
        />
        <div class="col-md-2 col-xs-12 q-pa-md">
          <BaseButton
            label="Save"
            @click="handleSave"
            :dense="false"
            :flat="false"
            icon="save"
          />
        </div>
      </div>
    </CardContainer>
    <CardContainer v-if="moduleApprover.module_id">
      <div class="q-pb-md">
        <q-tabs v-model="tab" dense align="justify" class="text-black">
          <q-tab icon="verified_user" name="Current" label="Current Approvers" />
          <q-tab icon="groups" name="Employees" label="Employee List" />
        </q-tabs>
      </div>

      <RadioTable
        v-if="tab === 'Current'"
        :rows="currentApprovers"
        :columns="columns"
        :loading="loading"
        :selected="selectedApprovers"
        :row-key="rowKey"
      >
        <template #top>
          <q-space />
        </template>
      </RadioTable>

      <RadioTable
        v-else
        :rows="employees"
        :columns="columns"
        :loading="loading"
        :selected="selectedApprovers"
        :row-key="rowKey"
      >
        <template #top>
          <q-space />
        </template>
      </RadioTable>
    </CardContainer>
  </PageContainer>
</template>

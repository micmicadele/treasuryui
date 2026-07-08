<script setup>
import CardContainer from "src/components/CardContainer.vue";
import PageContainer from "src/components/PageContainer.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { computed, reactive, ref, onMounted, watch } from "vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import BaseButton from "src/components/Base/BaseButton.vue";
import RadioTable from "src/components/Base/RadioTable.vue";
import { menu_columns, branch_columns } from "./constants/columns";
import { useNotify } from "src/hooks/useNotify";
import UACTabs from "./components/UACTabs.vue";
import { createModalInstance } from "src/composables/dialogs/createModalInstance";
import ConfirmationDialog from "src/components/Dialog/ConfirmationDialog.vue";

const {
  getSessionStorage,
  fetchBranchAccess,
  getMenu,
  getUserMenu,
  saveMenu,
  getUAC,
} = useAuthStore();
const { getEmployees } = useLibraryStore();
const { getBranches } = useLibraryStore();

const currentUser = getSessionStorage();
const { danger, pageLoading, success } = useNotify();
const { dialog, showConfirmationDialog } = createModalInstance();

const userAccess = reactive({
  emp_id: null,
});
const selectedMenu = reactive({
  data: [],
});
const selectedBranch = reactive({
  data: [],
});

const employees = ref([]);
const branches = ref([]);
const menus = ref([]);
const rows = ref([]);
const columns = ref([]);
const loading = ref(true);
const rowKey = ref("code");
const tab = ref("Menu");
const accessType = ref("3");

const accessTypeOptions = [
  { label: "Super Admin", value: "1" },
  { label: "Admin", value: "2" },
  { label: "User", value: "3" },
];

const activeSelected = computed(() =>
  tab.value === "Menu" ? selectedMenu : selectedBranch
);

const normalizeMenu = (menu) => ({
  ...menu,
  code: menu.code ?? menu.child_code,
});

const setSelectedData = async () => {
  loading.value = true;
  const selectedUser = userAccess.emp_id;

  try {
    const response = await getUAC(selectedUser);
    const menuCodes = response.map((menu) => String(menu.code));

    selectedMenu.data = menus.value.filter((menu) =>
      menuCodes.includes(String(menu.code ?? menu.child_code))
    );
    selectedBranch.data = await fetchBranchAccess(selectedUser);

    const mappedBranchData = selectedBranch.data.map((branch) => {
      return {
        BrLoc: String(branch.label),
        BrCode: String(branch.value),
      };
    });
    selectedBranch.data = [...mappedBranchData];
    success("User access data fetched successfully.");
  } catch (error) {
    selectedMenu.data = [];
    selectedBranch.data = [];
    danger(error.response?.data?.message || "Error fetching user access data.");
  }

  if (tab.value === "Menu") {
    rows.value = [...menus.value];
    columns.value = menu_columns;
    rowKey.value = "code";
  } else {
    rows.value = [...branches.value];
    columns.value = branch_columns;
    rowKey.value = "BrCode";
  }
  loading.value = false;
};

onMounted(async () => {
  pageLoading(true);
  employees.value = await getEmployees();
  branches.value = await getBranches();

  //set the default rows and columns to menu access
  rows.value = (await getMenu()).map(normalizeMenu);
  columns.value = menu_columns;
  menus.value = [...rows.value];

  //set the current user access
  userAccess.emp_id = String(currentUser.EmpId);

  //map the branch code to string for consistency
  await setSelectedData();
  pageLoading(false);
  loading.value = false;
});

watch(
  () => tab.value,
  (newVal) => {
    if (newVal === "Menu") {
      rows.value = [...menus.value];
      columns.value = menu_columns;
      rowKey.value = "code";
    } else {
      rows.value = [...branches.value];
      columns.value = branch_columns;
      rowKey.value = "BrCode";
    }
  }
);

const handleEmployeeChange = async (value) => {
  userAccess.emp_id = String(value);
  await setSelectedData();
};

const saveUserData = async () => {
  try {
    const formData = {
      Employee: userAccess.emp_id,
      codes:
        selectedMenu.data.length > 0
          ? selectedMenu.data
              .map((menu) => menu.code ?? menu.child_code)
              .join(",")
          : [],
      branches: selectedBranch.data.map((branch) => branch.BrCode),
      user_access: accessType.value,
      program: "treasury",
      company: "EGMPC",
      modified_by: currentUser.EmpId,
    };
    console.log("Form Data to Save:", formData);
    const response = await saveMenu(formData);
    if (response.status === 200) {
      success(response.data?.message || "Menu access saved successfully.");
    }
  } catch (error) {
    danger(error.response?.data?.message || "Error saving menu access.");
  }
};

const optionAgentProps = reactive({
  label: "Select Employee",
  options: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "EmpID",
  key: "emp_id",
  model: userAccess,
});

const handleSave = () => {
  showConfirmationDialog({
    title: "Are you sure you want to save the changes?",

    confirmAction: async () => {
      await saveUserData();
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
          :optionProps="optionAgentProps"
          icon=""
          design="col-md-10 col-xs-12"
          :emitValue="true"
          :action="handleEmployeeChange"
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
    <CardContainer>
      <UACTabs v-model:tab="tab" />

      <div class="q-px-md q-py-sm">
        <div class="text-subtitle1 text-weight-medium q-mb-xs">Access Type</div>
        <q-option-group
          v-model="accessType"
          :options="accessTypeOptions"
          color="primary"
          inline
        />
      </div>

      <RadioTable
        :rows="rows"
        :columns="columns"
        :loading="loading"
        :selected="activeSelected"
        :row-key="rowKey"
      >
        <template #top>
          <q-space />
        </template>
      </RadioTable>
    </CardContainer>
  </PageContainer>
</template>

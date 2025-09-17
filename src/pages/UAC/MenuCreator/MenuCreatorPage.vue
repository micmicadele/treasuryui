<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import routes from "src/router/routes";
import {
  menu_columns,
  branch_columns,
} from "src/pages/UAC/MenuCreator/constants/columns";
import useAuthStore from "src/stores/auth-user/auth-store";
import EmployeeSelector from "src/components/Selector/EmployeeSelector.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import CardContainer from "src/components/CardContainer.vue";
import { useLibraryStore } from "src/stores/library-store/library-store";

const menu_access = ref([]);
const br_access = ref([]);

const selected_menu = ref([]);
const selected_br = ref([]);
const $q = useQuasar();
const authStore = useAuthStore();
const libraryStore = useLibraryStore();
const isSubmitting = ref(false);
const tab = ref("Menu");
const currentUser = authStore.getSessionStorage();

const userStore = {
  role: "treasury",
};

const menus = ref();

const initialValue = {
  codes: "",
  Employee: "",
  branches: [],
  user_access: 0,
  modified_by: currentUser?.EmpId,
};

const data = reactive(initialValue);

const getDetails = async () => {
  isSubmitting.value = true;
  const response = await libraryStore.getBranches();

  br_access.value = response;
  isSubmitting.value = false;
};

const saveMenu = async () => {
  isSubmitting.value = true;

  let arr = selected_menu.value.map((value) => value.menu_code);

  data.codes = arr.join(",");

  if (data.codes == "") {
    $q.notify({
      type: "negative",
      message: "Please select an item.",
    });
    return;
  }

  if (data.Employee == undefined && data?.Employee == null) {
    $q.notify({
      type: "negative",
      message: "Please select an employee.",
    });
    return;
  }

  data.branches = selected_br.value.map((value) => value.BrCode);
  try {
    const response = await authStore.saveMenu({
      ...data,
      program: "treasury",
      company: "EGMPC",
    });

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  isSubmitting.value = false;
};

const getUAC = async (empid) => {
  return await authStore.getUAC(empid);
};

watch(
  () => data.Employee,
  async (newVal, oldVal) => {
    if (newVal !== undefined && newVal !== "") {
      isSubmitting.value = true;
      selected_menu.value = [];
      const arr = await getUAC(newVal);
      const branch = await authStore.getBranchAccess(newVal);

      branch.forEach((existing) => {
        const matchingItem = br_access.value.find(
          (all) => all.BrCode == existing.branch_code
        );

        if (matchingItem) {
          selected_br.value.push(matchingItem);
        }
      });

      arr.forEach((existing) => {
        const matchingItem = menu_access.value.find(
          (all) => all.menu_code == existing.code
        );

        if (matchingItem) {
          selected_menu.value.push(matchingItem);
        }
      });
      isSubmitting.value = false;
    }
  }
);

const populateMenus = () => {
  isSubmitting.value = true;
  const role = userStore?.role;

  let targetMenu = routes[0].children.filter(
    (route) => route.meta?.role.indexOf(role) > -1 || route.meta?.role === "all"
  );

  menus.value = targetMenu;

  const filteredMenus = menus.value.filter(
    (item) =>
      item.meta.NavCode !== undefined &&
      item.meta.NavCode !== null &&
      item.meta.show == true
  );

  menu_access.value = filteredMenus.map((item, index) => ({
    no: index + 1,
    menu_title: item.meta.title,
    menu_code: item.meta.NavCode,
  }));

  isSubmitting.value = false;
};

onMounted(async () => {
  await populateMenus();
  await getDetails();
  data.Employee = data.modified_by = +currentUser?.EmpId;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <EmployeeSelector
          :data="data"
          :css="'col-xs-12 col-md-6 q-pa-md'"
          :label="'Select Employee'"
        />

        <div class="col-xs-12 col-md-1" align="right">
          <q-btn
            :disable="selected_menu.length == 0"
            class="q-ma-md q-pa-md"
            icon="save"
            color="primary"
            @click="saveMenu"
            >SAVE<q-tooltip v-if="selected_menu?.length == 0">{{
              "Please select atleast one (1) item."
            }}</q-tooltip></q-btn
          >
        </div>
      </div>
      <div class="q-px-md">
        <q-tabs v-model="tab" dense align="justify" class="text-black">
          <q-tab
            :ripple="{ color: 'amber' }"
            icon="menu"
            name="Menu"
            label="Menu Access"
          />
          <q-tab
            :ripple="{ color: 'amber' }"
            icon="location_on"
            name="Branch"
            label="Branch Access"
          />
        </q-tabs>
      </div>
    </CardContainer>
    <!-- Menu -->
    <q-table
      v-if="tab == 'Menu'"
      :dense="$q.screen.lt.md"
      :rows="menu_access"
      selection="multiple"
      v-model:selected="selected_menu"
      :columns="menu_columns"
      row-key="menu_code"
      :loading="isSubmitting"
      :hide-pagination="true"
      :rows-per-page-options="[0]"
      no-data-label="No Items Available."
    >
    </q-table>
    <!-- Branch -->
    <q-table
      v-if="tab == 'Branch'"
      :dense="$q.screen.lt.md"
      :rows="br_access"
      selection="multiple"
      v-model:selected="selected_br"
      :columns="branch_columns"
      row-key="BrCode"
      :loading="isSubmitting"
      :hide-pagination="true"
      :rows-per-page-options="[0]"
      no-data-label="No Items Available."
    >
    </q-table>
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>

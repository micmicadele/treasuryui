<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { menu_columns, branch_columns } from "./constants/columns";
import EmployeeSelectorVue from "src/components/Selectors/EmployeeSelector.vue";
import routes from "src/router/routes";
import { useAuthStore } from "src/stores/auth/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const $q = useQuasar();
const authStore = useAuthStore();
const utilityStore = useUtilityStore();

const util = reactive({
  menu_row: [],
  selected_menu: [],
  branch_row: [],
  selected_branch: [],
  filter: "",
  loading: true,
  tab: "menu",
});

const menus = ref(null);
const filtered_menu = ref(null);

const userStore = {
  role: "treasury",
};

const initialValue = {
  codes: "",
  Employee: "",
  Branches: null,
  PayFreq: null,
  user_access: 0,
};

const data = reactive(initialValue);

const getDetails = async () => {
  const response = await utilityStore.getAllBranches("all");
  util.branch_row = response;
  return;
};

const saveMenu = async () => {
  util.loading = true;
  let arr = util.selected_menu.map((value) => value.menu_code);
  data.codes = arr.join(",");

  data.Branches = data.Branches?.length > 0 ? data.Branches.join(",") : null;

  if (data.codes == "") {
    $q.notify({
      type: "negative",
      message: `Please select an item.`,
    });
    return;
  }

  if (data.Employee == undefined && data.Employee == "") {
    $q.notify({
      type: "negative",
      message: `Please select an employee.`,
    });
    return;
  }

  try {
    const response = await authStore.saveMenu(data);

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

  util.loading = false;
};

const getUAC = async (empid) => {
  return await authStore.getUAC(empid);
};

watch(
  () => data.Employee,
  async (newVal, oldVal) => {
    if (newVal !== undefined && newVal !== "") {
      util.loading = true;
      util.selected_menu = [];
      const arr = await getUAC(newVal);

      const { codes, branches, pay_freq, access_level } = arr;

      codes.forEach((existing) => {
        const matchingItem = rows.value.find(
          (all) => all.menu_code == existing.code
        );
        if (matchingItem) {
          util.selected_menu.push(matchingItem);
        }
      });

      data.Branches = branches;
      data.PayFreq = pay_freq;
      data.user_access = +access_level;
      util.loading = false;
    }
  }
);

const populateMenus = () => {
  let targetMenu = routes.filter(
    (route) => route.name?.indexOf(userStore.role) > -1
  );

  menus.value = targetMenu.filter(
    (item) => item.children !== undefined
  )[0]?.children;

  filtered_menu.value = menus.value.filter(
    (item) => item.meta.MenuCode !== undefined && item.meta.MenuCode !== null
  );

  util.menu_row = filtered_menu.value.map((item, index) => ({
    no: index + 1,
    menu_title: item.meta.title,
    menu_code: item.meta.MenuCode,
  }));

  util.loading = false;
};

onMounted(async () => {
  await populateMenus();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <div class="row q-gutter-md">
      <EmployeeSelectorVue
        :data="data"
        :css="'col-xs-12 col-md-6'"
        :customLabel="'Employee'"
        type="uac"
      />

      <q-btn
        :disable="util.selected_menu.length === 0"
        dense
        class="col-xs-12 col-md-2"
        icon="save"
        label="Save"
        color="primary"
        @click="saveMenu"
      />

      <div class="col-12 q-pa-md">
        <q-tabs v-model="util.tab" narrow-indicator dense class="text-primary">
          <q-tab :ripple="{ color: 'primary' }" name="menu" label="Menu" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="branch"
            label="Branch Access"
          />
        </q-tabs>
      </div>
    </div>
    <q-table
      v-if="util.tab === 'menu'"
      :dense="$q.screen.lt.md"
      :rows="util.menu_row"
      selection="multiple"
      v-model:selected="util.selected_menu"
      :columns="menu_columns"
      row-key="menu_code"
      :hide-pagination="true"
      :rows-per-page-options="[0]"
      no-data-label="No Items Available."
    >
      <template v-slot:top>
        <div class="col-12 q-px-md">
          <fieldset class="custom-fieldset">
            <legend class="custom-legend">Access Level</legend>
            <q-radio
              keep-color
              v-model="data.user_access"
              :val="0"
              label="General Access"
              color="teal"
              ><q-tooltip>For Regular Employees</q-tooltip></q-radio
            >
            <q-radio
              keep-color
              v-model="data.user_access"
              :val="2"
              label="Intermediate Access"
              color="orange"
              ><q-tooltip
                >Can access some reports, but with limited controls.</q-tooltip
              ></q-radio
            >
            <q-radio
              keep-color
              v-model="data.user_access"
              :val="1"
              label="Full Access"
              color="red"
              ><q-tooltip
                >Full Human Resources Access and Control</q-tooltip
              ></q-radio
            >
          </fieldset>
        </div>
      </template>
    </q-table>

    <q-table
      v-if="util.tab === 'branch'"
      :dense="$q.screen.lt.md"
      :rows="util.branch_row"
      selection="multiple"
      v-model:selected="util.selected_branch"
      :columns="branch_columns"
      row-key="brcode"
      :hide-pagination="true"
      :rows-per-page-options="[0]"
      no-data-label="No Items Available."
    />

    <LoadingComponent :isSubmitting="util.loading" />
  </PageWrapper>
</template>

<script setup>
import { onMounted, ref } from "vue";
import routes from "src/router/routes";
import { useRouter } from "vue-router";
import useAuthStore from "src/stores/auth-user/auth-store";

const props = defineProps({
  data: Object,
});

const router = useRouter();
const options = ref([]);
const rows = ref([]);
const authStore = useAuthStore();
const selected = ref([]);
const model = ref("");
const user = ref(null);

const getSessionStorage = () => authStore.getSessionStorage();

const menus = ref(null);
const filtered_menu = ref(null);

const userStore = {
  role: "treasury",
};

const populateMenus = async () => {
  let targetMenu = routes[0].children.filter(
    (route) =>
      typeof route.meta?.role === "string" &&
      route.meta?.role.indexOf(userStore.role) > -1
  );
  menus.value = targetMenu.filter((item) => item.children !== undefined);

  filtered_menu.value = menus.value.filter(
    (item) =>
      item.meta.NavCode !== undefined &&
      item.meta.NavCode !== null &&
      item.meta.show == true
  );

  rows.value = filtered_menu.value.map((item, index) => ({
    no: index + 1,
    menu_code: item.meta.NavCode,
    menu_title: item.meta.title,
    menu_route: item.name,
  }));
};

const getUAC = async () => {
  await populateMenus();

  const arr = await authStore.getUAC(user.value.EmpId);

  arr.forEach((existing) => {
    const matchingItem = rows.value.find(
      (all) => all.menu_code == existing.code
    );
    if (matchingItem) {
      selected.value.push(matchingItem);
      options.value.push(matchingItem);
    }
  });
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = selected.value.filter(
      (v) => v.menu_title.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const action = () => {
  router.push({ name: model.value });
};

onMounted(async () => {
  user.value = await getSessionStorage();
  await getUAC();
});
</script>
<template>
  <q-select
    use-input
    color="black"
    rounded
    bg-color="white"
    outlined
    class="q-pa-sm col-3"
    :options="options"
    v-model="model"
    hide-selected
    fill-input
    label="Find"
    @filter="filterFn"
    @update:model-value="action()"
    option-label="menu_title"
    option-value="menu_route"
    emit-value
    map-options
  >
    <template v-slot:prepend>
      <q-icon name="search" />
    </template>
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-black"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>

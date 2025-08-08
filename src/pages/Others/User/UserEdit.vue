<script setup>
import PageContainer from "src/components/PageContainer.vue";
import UserForm from "./UserForm.vue";
import { onMounted, reactive, ref } from "vue";
import { redirect } from "./constants/menu-routes";
import { useNotify } from "src/hooks/useNotify";
import { useMenuStore } from "src/stores/auth-user/menu-store";
import { useForm } from "./composable/useForm";

const formdata = reactive({
  menus: [],
});
const menus = ref([]);
const { dashboard_page, empid } = redirect();
const { pageLoading } = useNotify();
const { getMenu, getMenuAccess } = useMenuStore();
const { handleSave } = useForm(formdata);

onMounted(async () => {
  pageLoading(true);
  menus.value = await getMenu();
  const { menu, user } = await getMenuAccess(empid);
  Object.assign(formdata, user);
  Object.assign(formdata, { menus: menu });

  console.log(formdata);

  pageLoading(false);
});
</script>

<template>
  <PageContainer :redirect-page="dashboard_page">
    <UserForm
      :formdata="formdata"
      :menus="menus"
      @save="handleSave"
      :readonly="true"
    />
  </PageContainer>
</template>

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
const menu = ref([]);
const { dashboard_page } = redirect();
const { pageLoading } = useNotify();
const { getMenu } = useMenuStore();
const { handleSave } = useForm(formdata);

onMounted(async () => {
  pageLoading(true);
  menu.value = await getMenu();
  pageLoading(false);
});
</script>

<template>
  <PageContainer :redirect-page="dashboard_page">
    <UserForm :formdata="formdata" :menus="menu" @save="handleSave" />
  </PageContainer>
</template>

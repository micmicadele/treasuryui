<script setup>
import PageContainer from "src/components/PageContainer.vue";
import UserForm from "./UserForm.vue";
import { onMounted, reactive, ref } from "vue";
import { redirect } from "./constants/menu-routes";
import { useNotify } from "src/hooks/useNotify";
import { useMenuStore } from "src/stores/auth-user/menu-store";

const formdata = reactive({
  menus: [],
});
const menu = ref([]);
const { dashboard_page } = redirect();
const { showNotify, pageLoading } = useNotify();
const { getMenu, saveMenu } = useMenuStore();

const handleSave = async () => {
  if (formdata.menus.length <= 0)
    return showNotify("warning", "Please select menu before saving!");

  pageLoading(true);
  const { message, status } = await saveMenu(formdata);
  pageLoading(false);

  if (status === 401) return showNotify("negative", "Query Error!");
  showNotify(message, "positive");
};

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

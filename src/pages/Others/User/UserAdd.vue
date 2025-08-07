<script setup>
import PageContainer from "src/components/PageContainer.vue";
import UserForm from "./UserForm.vue";
import { reactive } from "vue";
import { redirect } from "./constants/menu-routes";
import { useNotify } from "src/hooks/useNotify";

const formdata = reactive({
  menus: [],
});
const { dashboard_page } = redirect();
const { notify, pageLoading } = useNotify();

const handleSave = async () => {
  if (formdata.menus.length <= 0)
    return notify("Please select menu before saving!", "warning");
};
</script>

<template>
  <PageContainer :redirect-page="dashboard_page">
    <UserForm :formdata="formdata" @save="handleSave" />
  </PageContainer>
</template>

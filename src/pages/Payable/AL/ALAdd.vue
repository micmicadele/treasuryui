<script setup>
import ALForm from "./ALForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useALStore } from "src/stores/Payables/al-store";
import { useInitialData } from "./composable/useInitialData";
import { useNotify } from "src/hooks/useNotify";
import { onMounted } from "vue";
import { redirect } from "./constants/route-names";

const { formdata } = useInitialData();
const { getInitialData } = useALStore();
const { pageLoading } = useNotify();
const { params, dashboard_page } = redirect();

onMounted(async () => {
  pageLoading(true);
  Object.assign(formdata, params);
  const initial_data = await getInitialData(params);
  if (initial_data) Object.assign(formdata, initial_data);
  pageLoading(false);
});
</script>

<template>
  <PageContainer :redirectPage="() => dashboard_page()">
    <ALForm :formdata="formdata" />
  </PageContainer>
</template>

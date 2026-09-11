<script setup>
import ALForm from "./ALForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useInitialData } from "./composable/useInitialData";
import { redirect } from "./constants/route-names";
import { onMounted } from "vue";
import { useNotify } from "src/hooks/useNotify.js";
import { useALStore } from "src/stores/Payables/al-store.js";

const { formdata, taxes } = useInitialData();
const { params, dashboard_page } = redirect();
const { pageLoading, showNotify } = useNotify();
const { getALData, saveForm, printAL } = useALStore();

const handleSave = async () => {
  try {
    pageLoading(true);
    const response = await saveForm(formdata);
    const { message, status } = response;

    if (status != 201) return showNotify("negative", message);
    formdata.jvnum = response.jvnum;
    await printAL(formdata);
    pageLoading(false);
    showNotify("positive", message);
    return dashboard_page(formdata.brcode);
  } catch (e) {
    showNotify("negative", e);
    pageLoading(false);
  }
};

onMounted(async () => {
  pageLoading(true);
  Object.assign(formdata, params);

  const data = await getALData(formdata);
  Object.assign(formdata, data);
  pageLoading(false);
});
</script>

<template>
  <PageContainer :redirectPage="() => dashboard_page(formdata.brcode)">
    <ALForm :formdata="formdata" @save="handleSave" :taxes="taxes" />
  </PageContainer>
</template>

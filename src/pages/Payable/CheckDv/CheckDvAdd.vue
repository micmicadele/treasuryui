<script setup>
import CheckForm from "./CheckForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useInitialData } from "./composables/useInitilData";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { redirect } from "./constants/route-names";
import { useNotify } from "src/hooks/useNotify";

const { formdata } = useInitialData();
const { dashboard_page } = redirect();
const { saveTransmit } = useCheckDVStore();
const { pageLoading, showNotify } = useNotify();

const handleAdd = (row) => {
  formdata.dvchck.push(row);
};

const handleDelete = (row) => {
  formdata.dvchck = formdata.dvchck.filter((obj) => obj.payee !== row.payee);
};

const handleSave = async () => {
  try {
    pageLoading(true);
    const { message, status } = await saveTransmit(formdata);
    pageLoading(false);
    if (status === 401) return showNotify("negative", message);
    showNotify("positive", message);
    dashboard_page();
  } catch (e) {
    console.log(e);
    pageLoading(false);
  }
};
</script>

<template>
  <PageContainer :redirect-page="dashboard_page">
    <CheckForm
      @add="handleAdd"
      @delete="handleDelete"
      @save="handleSave"
      :formdata="formdata"
    />
  </PageContainer>
</template>

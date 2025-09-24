<script setup>
import CheckForm from "./CheckForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useInitialData } from "./composables/useInitilData";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { redirect } from "./constants/route-names";
import { useNotify } from "src/hooks/useNotify";
import { reactive } from "vue";

const { formdata } = useInitialData();
const select = reactive({});
const { dashboard_page } = redirect();
const { saveCheckPrep } = useCheckDVStore();
const { pageLoading, showNotify } = useNotify();

const handleAdd = () => {
  formdata.dvchck.push(JSON.parse(JSON.stringify(select)));
};

const handleDelete = (row) => {
  formdata.dvchck = formdata.dvchck.filter(
    (obj) =>
      !(obj.dvnumber == row.dvnumber && obj.checknumber == row.checknumber)
  );
};

const handleSave = async () => {
  try {
    pageLoading(true);
    const { message, status } = await saveCheckPrep(formdata);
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
      :select="select"
    />
  </PageContainer>
</template>

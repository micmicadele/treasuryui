<script setup>
import EditingUnavailableDialog from "src/components/EditingUnavailableDialog.vue";
import ALForm from "./ALForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useInitialData } from "./composable/useInitialData";
import { redirect } from "./constants/route-names";
import { onMounted, ref } from "vue";
import { useNotify } from "src/hooks/useNotify.js";
import { useALStore } from "src/stores/Payables/al-store.js";
import { useQuasar } from "quasar";

const { formdata, taxes } = useInitialData();
const $q = useQuasar();
const { params, query, dashboard_page } = redirect();
const loadError = ref("");
const loaded = ref(false);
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
    showNotify("negative", e.response?.data?.message || "Unable to update AL.");
  } finally {
    pageLoading(false);
  }
};

onMounted(async () => {
  pageLoading(true);
  Object.assign(formdata, params);

  formdata.selectedBranchCode = query.selectedBranchCode;
  try {
    const data = await getALData(formdata);
    Object.assign(formdata, data);
    loaded.value = true;
  } catch (e) {
    loadError.value = e.response?.data?.message || "Unable to load AL for editing.";
    if (loadError.value === "Editing is not allowed. Check for the linked RFV was already printed.") {
      loadError.value = "";
      $q.dialog({
        component: EditingUnavailableDialog,
      componentProps: {
        message: "This record cannot be edited because the linked RFV’s check has already been printed.",
        buttonLabel: "Back to dashboard",
      },
      }).onOk(() => dashboard_page(formdata.brcode));
      return;
    }
    showNotify("negative", loadError.value);
  } finally {
    pageLoading(false);
  }
});
</script>

<template>
  <PageContainer :redirectPage="() => dashboard_page(formdata.brcode)">
    <q-banner v-if="loadError" class="bg-red-1 text-negative">{{ loadError }}</q-banner>
    <ALForm v-if="loaded" :formdata="formdata" @save="handleSave" :taxes="taxes" />
  </PageContainer>
</template>

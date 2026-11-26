<script setup>
import ALForm from "./ALForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useALStore } from "src/stores/Payables/al-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { useInitialData } from "./composable/useInitialData";
import { useNotify } from "src/hooks/useNotify";
import { onMounted } from "vue";
import { redirect } from "./constants/route-names";

const { formdata, taxes } = useInitialData();
const { getInitialData, saveForm, printAL } = useALStore();
const { fetchBranchAccess, getSessionStorage } = useAuthStore();
const { getBranchDetails } = useLibraryStore();
const { pageLoading, showNotify } = useNotify();
const { params, dashboard_page } = redirect();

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

const handleTax = async () => {
  const { Company } = await getBranchDetails(formdata.brcode);

  if (Company == "EGMPC") return;
  if (
    ["VENTURES", "CREMATORY", "KIA", "GARDEN PAWS"].some(
      (obj) => obj == Company
    )
  )
    taxes.itax = "100 500-04";

  taxes.wtax1 = "200 400-03";
  taxes.wtax2 = "200 400-04";
};

onMounted(async () => {
  pageLoading(true);
  Object.assign(formdata, params);
  const user = getSessionStorage();
  const initial_data = await getInitialData(params);
  if (initial_data) Object.assign(formdata, initial_data);
  const branches = await fetchBranchAccess(user.EmpId);
  const find = branches.find((br) => br.value == formdata.brcode);
  formdata.branch = find?.label;
  formdata.preparedby = user?.wname;
  formdata.preparedpos = user?.Positn;
  await handleTax();
  pageLoading(false);
});
</script>

<template>
  <PageContainer :redirectPage="() => dashboard_page(formdata.brcode)">
    <ALForm :formdata="formdata" @save="handleSave" :taxes="taxes" />
  </PageContainer>
</template>

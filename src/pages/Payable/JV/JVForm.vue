<script setup>
import { reactive, ref, watch } from "vue";

import FormBody from "./components/FormBody.vue";
import FormHeaderJV from "./components/FormHeaderJV.vue";
import SignatoriesJV from "./components/SignatoriesJV.vue";
import CardContainer from "src/components/CardContainer.vue";
import SelectDialog from "./components/SelectDialog.vue";
import { onMounted } from "vue";
import useAuthStore from "src/stores/auth-user/auth-store";

const authStore = useAuthStore();
const options = ref([]);
const today = new Date().toISOString().split("T")[0];

const getBranches = async () => {
  options.value = await authStore.fetchBranchAccess();
};

const formData = reactive({
  jvNo: "",
  bookEntryDate: "",
  datePrepared: today,
  particulars: "",
  referenceNumber: "",
  referenceDocument: "",
  supplier: "",
  dvNumber: "",
  branch: "",
  amount: "0",
  bank: "",
  checkNo: "",
  previousJV: "",
  branchCode: "",
});

watch(
  () => formData.jvNo,
  (val) => {
    if (!val) return;

    const splitJV = val.split("-");

    if (splitJV.length === 3) {
      const year = splitJV[0];
      const month = splitJV[1];

      formData.bookEntryDate = `${month}/28/${year}`;
    }
  }
);

const dialog = reactive({
  show: true,
  title: "Select JV",
  jvNo: "",
  selected: null,
});

const handleJVSelection = (payload) => {
  formData.jvNo = payload.jvNo;
  formData.branch = payload.branchName;
  formData.branchCode = payload.branchCode;
};

onMounted(async () => {
  await getBranches();
  dialog.show = true;
});
</script>

<template>
  <SelectDialog
    :dialog="dialog"
    :options="options"
    @submit-jv="handleJVSelection"
  />
  <FormHeaderJV :formdata="formData" />
  <FormBody :formData="formData" />
</template>

<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { ref, reactive } from "vue";
import RFVForm from "./RFVForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";
import { redirect } from "./constants/route-name";
const loading = ref(false);
const { dashboard_page } = redirect();
const details = reactive({
  BrCode: "",
  Date: moment().format("YYYY-MM-DD"),
  CheckNumber: "",
  CheckDate: "",
  Total: 0,
  ChkBookCode: "",
  ChkBookName: "",
  BankName: "",
  CvNumber: "",
  TIN: "",
  VAT: 0.12,
  Vatable: 0,
  preparedby: "",
  checkedby: "",
  approvedby: "",
  auditedby: "",
  preparedbyPos: "",
  checkedbyPos: "",
  approvedbyPos: "",
  auditedbyPos: "",
  totalDebit: "",
  totalCredit: "",
  Description: "",
  Accounts: [],
});
const SaveDetails = async () => {
  // await props.action();
  // loading.value = true;
  console.log(details.value);

  // try {
  //   const response = await reportStore.save(details.value);
  //   if (response?.message === "RFV saved successfully!") {
  //     $q.notify({ type: "positive", message: response.message });
  //     resetForm();
  //   } else {
  //     $q.notify({
  //       type: "negative",
  //       message: response?.message || "An error occurred.",
  //     });
  //   }
  // } catch (error) {
  //   const msg =
  //     error.response?.data?.message || "An error occurred while saving.";
  //   $q.notify({ type: "negative", message: msg });
  // } finally {
  //   loading.value = false;
  // }
};
</script>
<template>
  <PageWrapper>
    <div class="flex justify-between items-center">
      <div class="flex items-center">
        <q-btn
          dense
          flat
          round
          color="green"
          icon="arrow_back"
          class="q-pa-sm q-mr-sm"
          @click="dashboard_page()"
        />
        <PageTitle />
      </div>
    </div>
    <RFVForm :details="details" :action="SaveDetails" label="Save" />
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>

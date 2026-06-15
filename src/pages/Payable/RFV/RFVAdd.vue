<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { ref, reactive, onMounted } from "vue";
import RFVForm from "./RFVForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";
import { redirect } from "./constants/route-name";
import { useQuasar } from "quasar";
import { useReportStore } from "src/stores/Payables/rfv-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useRoute } from "vue-router";
const loading = ref(false);
const $q = useQuasar();
const reportStore = useReportStore();
const { dashboard_page } = redirect();
const authStore = useAuthStore();

const route = useRoute();
const details = reactive({
  rfvnum: "",
  brcode: "",
  rfvdate: moment().format("YYYY-MM-DD"),
  chknumber: "",
  chkdate: "",
  total: 0,
  chkbookcode: "",
  chkbookname: "",
  bankname: "",
  cvnumber: "",
  tin: "",
  vatable: 0,
  preparedby: "",
  checkedby: "",
  approvedby: "",
  auditedby: "",
  preparedbypos: "",
  particular: "",
  checkedbypos: "",
  approvedbypos: "",
  auditedbypos: "",
  totaldebit: 0,
  totalcredit: 0,
  description: "",
  Accounts: [],
  payees: [],
  chkbookcode: "",
  tableData: [],
});

const resetForm = async () => {
  const today = new Date().toISOString().split("T")[0];

  Object.assign(details, {
    rfvdate: today,
    chknumber: "",
    chkdate: today,
    total: 0,
    chkbookcode: "",
    chkbookname: "",
    bankname: "",
    cvnumber: "",
    tin: "",
    vatable: 0,
    particular: "",
    totaldebit: 0,
    totalcredit: 0,
    description: "",
    payto: "",
    payees: [],
    Accounts: [],
    tableData: [],
    type: "New",
  });

  details.rfvnum = await reportStore.latestRfvNum(details.brcode);
};

onMounted(() => {
  details.brcode = route.params.brcode;
});

const SaveDetails = async () => {
  loading.value = true;

  const current_user = await authStore.getSessionStorage();
  details.empid = current_user.EmpId;

  const response = await reportStore.save(details);

  try {
    if (response?.message === "RFV saved successfully!") {
      $q.notify({ type: "positive", message: response.message });
      //print rfv
      await reportStore.printRfv(details.rfvnum, details.brcode);

      if (details.vatable == 1) {
        await reportStore.print2307(details.rfvnum, details.brcode);
      }

      resetForm();
    } else {
      $q.notify({
        type: "negative",
        message: response?.message || "An error occurred.",
      });
    }
  } catch (error) {
    const msg =
      error.response?.data?.message || "An error occurred while saving.";
    $q.notify({ type: "negative", message: msg });
  } finally {
    loading.value = false;
  }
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

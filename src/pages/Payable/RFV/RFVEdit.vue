<script setup>
import EditingUnavailableDialog from "src/components/EditingUnavailableDialog.vue";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { ref, reactive, onMounted } from "vue";
import RFVForm from "./RFVForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "./constants/route-name";
import { useRoute, useRouter } from "vue-router";
import { useReportStore } from "src/stores/Payables/rfv-store";
import { useQuasar } from "quasar";
import useAuthStore from "src/stores/auth-user/auth-store";
import moment from "moment";

const $q = useQuasar();
const authStore = useAuthStore();
const loading = ref(false);
const loadError = ref("");
const { dashboard_page } = redirect();
const route = useRoute();
const reportStore = useReportStore();
const router = useRouter();
const rfvDetails = reactive({});

const fetchDetails = async () => {
  loading.value = true;
  const rfvnumber = route.params.rfvnum;
  const rfvdate = route.params.rfvdate;
  const brcode = route.params.brcode;

  try {
    loadError.value = "";
    const current_user = await authStore.getSessionStorage();
    const selectedBranchCode = route.query.selectedBranchCode;
    const response = await reportStore.fetchRowData({
      rfvnum: rfvnumber,
      rfvdate: rfvdate,
      brcode: String(brcode ?? "").trim(),
      selectedBranchCode,
    });

    Object.keys(rfvDetails).forEach((key) => delete rfvDetails[key]);
    Object.assign(rfvDetails, response);
    rfvDetails.selectedBranchCode = selectedBranchCode;
    rfvDetails.type = "Edit";
    rfvDetails.rfvamount = rfvDetails.rfvamount
      ? Number(rfvDetails.rfvamount).toFixed(2)
      : 0;
    rfvDetails.payees = Array.isArray(rfvDetails.payees)
      ? rfvDetails.payees
      : [];

    rfvDetails.userid = current_user.EmpId;

    rfvDetails.tableData = rfvDetails.Accounts;
  } catch (err) {
    loadError.value = err.response?.data?.message || "Unable to load RFV for editing.";
    if (loadError.value === "Editing is not allowed. Check for this RFV was already printed.") {
      loadError.value = "";
      $q.dialog({
        component: EditingUnavailableDialog,
      componentProps: {
        message: "This record cannot be edited because the linked RFV’s check has already been printed.",
        buttonLabel: "Back to dashboard",
      },
      }).onOk(() => dashboard_page());
      return;
    }
    $q.notify({ type: "negative", message: loadError.value });
    console.error("Failed to fetch RFV details:", err);
  } finally {
    loading.value = false;
  }
};
const updateRFV = async () => {
  loading.value = true;
  try {
    const response = await reportStore.updateRFV(rfvDetails);

    $q.notify({ type: "positive", message: response.data?.message });
    ///Print rfv after update
    await reportStore.printRfv(rfvDetails.rfvnum, rfvDetails.brcode);

    if (rfvDetails.vatable == 1) {
      await reportStore.print2307(rfvDetails.rfvnum, rfvDetails.brcode);
    }
  } catch (err) {
    const msg =
      err.response?.data?.message || "An error occurred while updating RFV.";
    $q.notify({ type: "negative", message: msg });
    console.error(err);
  }
  loading.value = false;
  return;
};

onMounted(() => {
  fetchDetails();
});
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
          @click="router.back"
        />
        <PageTitle />
      </div>
    </div>

    <LoadingComponent v-if="loading" :isSubmitting="loading" />

    <q-banner v-else-if="loadError" class="bg-red-1 text-negative">{{ loadError }}</q-banner>
    <RFVForm v-else :details="rfvDetails" :action="updateRFV" label="Update" />
  </PageWrapper>
</template>

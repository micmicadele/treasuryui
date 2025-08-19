<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { ref, reactive, onMounted } from "vue";
import RFVForm from "./RFVForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "./constants/route-name";
import { useRoute } from "vue-router";
import { useReportStore } from "src/stores/reports-store/reports-store";
import { useQuasar } from "quasar";
import useAuthStore from "src/stores/auth-user/auth-store";

const $q = useQuasar();
const authStore = useAuthStore();
const loading = ref(false);
const { dashboard_page } = redirect();
const route = useRoute();
const reportStore = useReportStore();

const rfvDetails = reactive({});

const fetchDetails = async () => {
  loading.value = true;
  const rfvnumber = route.query.rfvnum;
  const rfvdate = route.query.rfvdate;
  const brcode = route.query.brcode;
  console.log(route.query);

  try {
    const response = await reportStore.fetchRowData({
      rfvnum: rfvnumber,
      rfvdate: rfvdate,
      brcode: brcode,
    });

    Object.keys(rfvDetails).forEach((key) => delete rfvDetails[key]);
    Object.assign(rfvDetails, response);
    const current_user = await authStore.getSessionStorage();
    rfvDetails.userid = current_user.EmpId;
  } catch (err) {
    console.error("Failed to fetch RFV details:", err);
  } finally {
    loading.value = false;
  }
};
const updateRFV = async () => {
  // try {
  const response = await reportStore.updateRFV(rfvDetails);
  return response;
  //   if (response?.message === "RFV updated successfully!") {
  //     $q.notify({ type: "positive", message: response.message });
  //   } else {
  //     $q.notify({
  //       type: "negative",
  //       message: response?.message || "An error occurred while updating.",
  //     });
  //   }
  // } catch (err) {
  //   const msg =
  //     err.response?.data?.message || "An error occurred while updating RFV.";
  //   $q.notify({ type: "negative", message: msg });
  //   console.error(err);
  // }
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
          @click="dashboard_page()"
        />
        <PageTitle />
      </div>
    </div>

    <LoadingComponent v-if="loading" :isSubmitting="loading" />

    <RFVForm v-else :details="rfvDetails" :action="updateRFV" label="Update" />
  </PageWrapper>
</template>

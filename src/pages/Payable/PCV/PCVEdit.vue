<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import PCVForm from "./PCVForm.vue";
import { useQuasar } from "quasar";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import { redirect } from "./constants/route-names";
import { onMounted, ref, reactive } from "vue";
import { initval } from "./constants/intialval";
import LoadingComponent from "src/components/LoadingComponent.vue";

const authStore = useAuthStore();
const details = reactive({ ...initval });
const loading = ref(false);
const loadError = ref("");
const loaded = ref(false);
const $q = useQuasar();
const pcvStore = usePCVStore();
const link = redirect();
const { get_params } = redirect();
const pcv_id = get_params().id;
const brcode = get_params().brcode;
const selectedBranchCode = get_params().selectedBranchCode;
const auth_user = authStore.getSessionStorage();

const form_dialog = reactive({
  show: false,
  title: "Update PCV details",
  icon: "account_balance",
});

const handleUpdate = () => {
  form_dialog.show = true;
  form_dialog.title = "Update PCV details";
  form_dialog.icon = "update";
  form_dialog.action = updatePCV;
};

const updatePCV = async () => {
  loading.value = true;
  const formData = {
    ...details,
    selectedBranchCode,
    hoacctbrcode: auth_user.brcode == "001" ? true : false,
  };

  try {
    const response = await pcvStore.updatePCV(formData, brcode, pcv_id);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.dashboard_page();
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: error.response?.data?.message || "Unable to update PCV.",
    });
  }

  loading.value = false;
};

const getDetails = async () => {
  loading.value = true;

  try {
    const response = await pcvStore.editPCV(brcode, pcv_id, selectedBranchCode);
    Object.assign(details, response.data);
    details.payto = response.data.payee;

    // signatories
    const { approvedby, checkedby, auditedby, preparedby } = response.data;

    const approved_details = approvedby.split("|");
    const checked_details = checkedby.split("|");
    const audited_details = auditedby.split("|");
    const prepared_details = preparedby.split("|");

    details.approvedby = approved_details[0];
    details.checkedby = checked_details[0];
    details.auditedby = audited_details[0];
    details.preparedby = prepared_details[0];
    details.approved_pos = approved_details[1];
    details.checked_pos = checked_details[1];
    details.audited_pos = audited_details[1];
    details.prepared_pos = prepared_details[1];
    loaded.value = true;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: (loadError.value = error.response?.data?.message || "Unable to load PCV for editing."),
    });
  }

  loading.value = false;
};

onMounted(async () => {
  await getDetails();
});
</script>

<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>

    <q-banner v-if="loadError" class="bg-red-1 text-negative">{{ loadError }}</q-banner>
    <PCVForm
      v-if="loaded"
      :data="details"
      :action="handleUpdate"
      :form_dialog="form_dialog"
      :pageLoading="loading"
    />
  </PageWrapper>

  <LoadingComponent :isSubmitting="loading" />
</template>

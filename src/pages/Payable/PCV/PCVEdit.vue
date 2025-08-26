<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import PCVForm from "./PCVForm.vue";
import { useQuasar } from "quasar";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import { redirect } from "./constants/bank-list-routes";
import { onMounted, ref, reactive } from "vue";
import { initval } from "./constants/intialval";

const details = reactive({ ...initval });
const loading = ref(false);
const $q = useQuasar();
const pcvStore = usePCVStore();
const link = redirect();
const { get_params } = redirect();
const pcv_id = get_params().id;

const form_dialog = reactive({
  show: false,
  title: "Update PCV details",
  icon: "account_balance",
});

const updatePCV = async () => {
  const formData = {
    ...data,
  };

  try {
    const response = await pcvStore.updatePCV(formData, pcv_id);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
};

onMounted(async () => {
  const response = await pcvStore.editPCV(pcv_id);
  Object.assign(details, response);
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

      <PCVForm
        :details="details"
        :action="updatePCV"
        :dialog="form_dialog"
        :pageLoading="loading"
      />
    </div>
  </PageWrapper>
</template>

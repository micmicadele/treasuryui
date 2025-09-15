<script setup>
import { reactive, ref } from "vue";
import ORSeriesForm from "./ORSeriesForm.vue";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/route-names";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import useOfficialReceiptStore from "src/stores/or-store/official-receipt";

const { dashboard_page } = redirect();
const { danger, success } = useNotify();
const ORStore = useOfficialReceiptStore();
const loading = ref(false);

const details = reactive({
  BrCode: "",
  LastNumber: "",
});

const saveNewORSeries = async () => {
  loading.value = true;
  try {
    const response = await ORStore.saveNewORSeries({ ...details });

    success(
      response?.data?.message || "Official receipt series saved successfully."
    );
  } catch (error) {
    danger(
      error?.response?.data?.message || "Error saving official receipt series"
    );
  } finally {
    loading.value = false;
  }
  dashboard_page();
  return;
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

    <ORSeriesForm :details="details" :action="saveNewORSeries" />

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>

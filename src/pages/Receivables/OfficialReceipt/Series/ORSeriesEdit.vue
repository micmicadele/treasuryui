<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import ORSeriesForm from "./ORSeriesForm.vue";
import { onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import useOfficialReceiptStore from "src/stores/or-store/official-receipt";
import { useNotify } from "src/hooks/useNotify";
import LoadingComponent from "src/components/LoadingComponent.vue";

const route = useRoute();
const { danger, success } = useNotify();
const { dashboard_page } = redirect();
const ORStore = useOfficialReceiptStore();
const loading = ref(false);
const BrCode = route.params.BrCode;

const details = reactive({
  BrCode: BrCode,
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

const fetchORSeries = async () => {
  loading.value = true;
  try {
    const response = await ORStore.getORNumber(BrCode);
    details.BrCode = BrCode;
    details.LastNumber = response.data?.last_number || "";
  } catch (error) {
    danger(
      error?.response?.data?.message || "Error fetching official receipt series"
    );
  }

  loading.value = false;
};

onMounted(() => {
  fetchORSeries();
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

    <ORSeriesForm :details="details" :action="saveNewORSeries" />
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>

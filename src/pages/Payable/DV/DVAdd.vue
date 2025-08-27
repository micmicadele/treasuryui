<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import ORForm from "./DVForm.vue";
import moment from "moment";
import { reactive, ref } from "vue";
import useOfficialReceiptStore from "src/stores/or-store/official-receipt";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useNotify } from "src/hooks/useNotify";

const { dashboard_page } = redirect();
const ORStore = useOfficialReceiptStore();
const { danger, success } = useNotify();
const loading = ref(false);

const details = reactive({
  BrCode: "",
  OrNumber: "",
  OrDate: moment().format("YYYY-MM-DD"),
  CheckNumber: "",
  CheckDate: "",
  ChckAmount: 0,
  Amount: 0,

  BankName: "",
  RefDoc: "",
  VAT: 0.12,
  Accounts: [],
});

const saveOR = async () => {
  console.log(details);
  return;
  loading.value = true;
  try {
    const response = await ORStore.createOfficialReceipt(details);

    success(response?.data?.message || "Official receipt saved successfully.");
  } catch (error) {
    danger(error?.response?.data?.message || "Error saving official receipt:");
  } finally {
    loading.value = false;
  }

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

    <ORForm :details="details" :action="saveOR" />

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>

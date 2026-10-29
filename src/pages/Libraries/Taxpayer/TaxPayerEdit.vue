<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { useTaxPayerStore } from "src/stores/taxpayer-store/taxpayer-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/taxpayer-routes";
import TaxPayerForm from "./TaxPayerForm.vue";

const { success, danger, info, pageLoading } = useNotify();
const { getSessionStorage } = useAuthStore();
const taxPayerStore = useTaxPayerStore();
const currentUser = getSessionStorage();

const link = redirect();
const param_id = link.getParams();
const $q = useQuasar();

const taxpayerInitialValue = {
  uid: param_id,
  TIN1: "",
  TIN2: "",
  LastName: "",
  FirstName: "",
  MiddleName: "",
  Suffix: "",
  RegName: "",
  PayeeName: "",
  Address1: "",
  Address2: "",
  zipcode: "",
  Individual: 0,
  purctype: "",
  atc_code: "",
  Remarks: "",
  vat: 1,
  status: 0,
  UserID: currentUser?.EmpId,
};

const taxpayerDetails = reactive(taxpayerInitialValue);

const storeTaxpayer = async () => {
  const formData = {
    ...taxpayerDetails,
  };
  pageLoading(true);

  try {
    const response = await taxPayerStore.storeTaxpayer(formData);

    success(response?.data?.message || "Details has been saved.");

    link.dashboard_page();
  } catch (error) {
    danger(error?.response?.data?.message || "Something went wrong!");
  }
  pageLoading(false);
  return;
};

const fetchTaxPayerDetails = async () => {
  pageLoading(true);

  try {
    const response = await taxPayerStore.fetchtaxPayer({ uid: param_id });

    const { data } = response;
    Object.keys(taxpayerDetails).forEach((taxpayer) => {
      taxpayerDetails[taxpayer] = data[taxpayer];
    });
  } catch (error) {
    danger(error?.response?.data?.message || "No data found!");
    link.dashboard_page();
  }

  pageLoading(false);
};

onMounted(async () => {
  await fetchTaxPayerDetails();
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
    <TaxPayerForm :data="taxpayerDetails" :action="storeTaxpayer" />
  </PageWrapper>
</template>

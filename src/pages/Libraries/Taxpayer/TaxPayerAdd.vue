<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { useTaxPayerStore } from "src/stores/taxpayer-store/taxpayer-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/taxpayer-routes";
import { useNotify } from "src/hooks/useNotify";
import TaxPayerForm from "./TaxPayerForm.vue";

const { success, danger, info, pageLoading } = useNotify();
const { getSessionStorage } = useAuthStore();
const taxPayerStore = useTaxPayerStore();
const currentUser = getSessionStorage();

const $q = useQuasar();
const link = redirect();

const taxpayerInitialValue = {
  uid: null,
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

<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import DVForm from "./DVForm.vue";
import moment from "moment";
import { onMounted, reactive, ref } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useNotify } from "src/hooks/useNotify";
import { useRouter } from "vue-router";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import useAuthStore from "src/stores/auth-user/auth-store";

const { dashboard_page } = redirect();
const { fetchData } = useDVStore();
const authStore = useAuthStore();
const user = authStore.getSessionStorage();
const { danger, success, warning } = useNotify();

const route = useRouter();
const loading = ref(false);

const details = reactive({
  vatable: 0,
  dvnumber: `tmp-${user?.EmpId}-${moment().format("YYYYMMDDHHmmss")}`,
  brcode: route?.currentRoute?.value?.params?.brcode || null,
  dvtransmital: "",
  dvdate: moment().format("YYYY-MM-DD"),
  payee: "",
  tin: "",
  terms: "",
  duedate: "",
  particulars: "",
  refnumber: "",
  payfrom: "",
  payto: "",
  certno: "",
  rpcfnumber: "",
  rrfnumber: "",
  cancelled: 0,
  posted: 0,
  canceldate: "",
  ContraBranch: "",
  ContraBrCode: "",
  preparedby:
    user?.last_name + ", " + user?.first_name + " " + user?.middle_name,
  checkedby: "",
  auditedby: "",
  recommendapp: "",
  approvedby: "",
  encoded: "",
  edited: "",
  jvnumber: "",
  jvbrcode: "",
  paidamount: 0,
  date1: "",
  date2: "",
  remarks: "",
  dateprinted: "",
  referenceDoc: "",
  referenceNo: "",
  invoicenumber: "",
  entries: [],
});

const prepareForm = async () => {
  loading.value = true;
  try {
    const response = await fetchData(
      {
        brcode: details.brcode,
        empid: "",
      },
      "dv-form"
    );

    const { data } = response;

    Object.keys(data).forEach((key) => {
      if (details.hasOwnProperty(key)) {
        details[key] = data[key];
      }
    });
  } catch (e) {
    console.log(e);
    danger(`${e?.response?.data?.message || "Something went wrong"}`);
  } finally {
    loading.value = false;
  }
  return;
};

onMounted(async () => {
  await prepareForm();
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
          @click="dashboard_page(details.brcode)"
        />
        <PageTitle />
      </div>
    </div>

    <DVForm :details="details" />

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>

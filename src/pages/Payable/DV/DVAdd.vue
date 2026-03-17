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
import { printPopUp } from "src/hooks/printUtility";

const { dashboard_page } = redirect();
const { fetchData, submitForm, printReport } = useDVStore();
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
  terms: ".",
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
  encoded: `${user?.EmpId}-${moment().format("YYYYMMDDHHmmss")}`,
  edited: ``,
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
    danger(`${e?.response?.data?.message || "Something went wrong"}`);
  } finally {
    loading.value = false;
  }
  return;
};
const saveForm = async () => {
  loading.value = true;
  try {
    const res = await submitForm({ ...details }, "save-dv");

    // Print
    const reports = ["2307", "dv", "dv-detail"];

    try {
      loading.value = true;

      // Use for...of instead of forEach to properly await each async call
      for (const report of reports) {
        if (report === "2307" && details.vatable === 0) continue;

        const printRes = await printReport(
          {
            brcode: details.brcode,
            dvnumber: res.data.dvnumber,
          },
          report
        );

        // Wait for popup to open before continuing
        await printPopUp(
          `${report}-#${res.data.dvnumber}|${details.brcode}`,
          printRes
        );
      }
    } catch (e) {
      warning(
        `${
          e?.response?.data?.message ||
          "Something went wrong while printing the report."
        } `
      );
    } finally {
      loading.value = false;
    }

    success(res?.data?.message || "DV Successfully saved.");
  } catch (e) {
    danger(`${e?.response?.data?.message || "Something went wrong"}`);
  } finally {
    loading.value = false;
  }

  // Delay reload slightly so popups can render
  setTimeout(() => window.location.reload(), 1500);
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

    <DVForm :details="details" :action="saveForm" />

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>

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
const dvnumber = route?.currentRoute?.value?.params?.dvnumber || null;
const brcode = route?.currentRoute?.value?.params?.brcode || null;

const detailedEntries = reactive({
  data: [],
});

const details = reactive({
  vatable: 0,
  dvnumber: dvnumber,
  brcode: brcode,
  dvtransmital: "",
  dvdate: "",
  payee: "",
  tin: "",
  terms: ".",
  duedate: "",
  particulars: "",
  refnumber: "",
  payfrom: "",
  payto: "",
  certno: null,
  rpcfnumber: null,
  rrfnumber: null,
  cancelled: 0,
  is_fundtransfer: 0,
  posted: 0,
  canceldate: "",
  ContraBranch: "",
  ContraBrCode: "",
  preparedby: "",
  checkedby: "",
  auditedby: "",
  recommendapp: "",
  approvedby: "",
  encoded: ``,
  edited: `${user?.EmpId}-${moment().format("YYYYMMDDHHmmss")}`,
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
  // engrng
  project_code: "",
  // fund transfer
  is_fundtransfer: 0,
  fundtrans_dvnum: "",
  fundtrans_brcode: "",
  fundtrans_account_from: "",
  fundtrans_account_to: "",
});

const prepareForm = async () => {
  loading.value = true;
  try {
    const response = await fetchData(
      {
        brcode: details.brcode,
        dvnumber: details.dvnumber,
      },
      "dv-detail"
    );

    const { data } = response;

    detailedEntries.data = data["detailed"];

    Object.keys(data).forEach((key) => {
      if (details.hasOwnProperty(key)) {
        if (
          data[key] == "1970-01-01" ||
          data[key] == "1900-01-01" ||
          data[key] == "Jan  1 1900 12:00:00:AM"
        ) {
          details[key] = "";
        } else {
          details[key] = data[key];
        }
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

    const reports = ["2307", "dv", "dv-detail"];
    const failedReports = [];

    // Reusable printing function
    const printReports = async (brcode, dvnumber, vatable) => {
      for (const report of reports) {
        if (report === "2307" && Number(vatable) === 0) continue;

        try {
          const printRes = await printReport({ brcode, dvnumber }, report);

          // Validate print response
          if (printRes instanceof Blob && printRes.size === 0) {
            failedReports.push(`${report} (${dvnumber}): No print data`);
            continue;
          }

          await printPopUp(`${report}-#${dvnumber}|${brcode}`, printRes);
        } catch (error) {
          failedReports.push(
            `${report} (${dvnumber}): ${
              error?.response?.data?.message ||
              error?.message ||
              "Printing failed"
            }`
          );

          // Continue to the next report
          continue;
        }
      }
    };

    // Print original DV
    await printReports(details.brcode, res.data.dvnumber, details.vatable);

    // Print contra DV if available
    const { contra_dv } = res?.data || {};

    if (contra_dv?.brcode && contra_dv?.dvnumber) {
      await printReports(contra_dv.brcode, contra_dv.dvnumber, 0);
    }

    // Notify after all printing attempts
    if (failedReports.length > 0) {
      warning(
        `DV saved successfully, but ${failedReports.length} report(s) could not be printed.`
      );

      console.warn("Failed reports:", failedReports);
    } else {
      success(res?.data?.message || "DV Successfully saved.");
    }

    clearSidrHandoff("dv");
    dashboard_page();
  } catch (e) {
    danger(`${e?.response?.data?.message || "Something went wrong"}`);
  } finally {
    loading.value = false;
  }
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

    <DVForm
      :details="details"
      :action="saveForm"
      :detailedEntries="detailedEntries"
    />

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>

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
import {
  clearSidrHandoff,
  readSidrHandoff,
  uniqueSidrValues,
} from "../SIDRMonitoring/helpers/sidr-handoff";

const detailedEntries = reactive({
  data: [],
});

const { dashboard_page } = redirect();
const { fetchData, submitForm, printReport } = useDVStore();
const authStore = useAuthStore();
const user = authStore.getSessionStorage();
const { danger, success } = useNotify();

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
  certno: null,
  rpcfnumber: null,
  rrfnumber: null,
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
  sidrEntries: [],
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
    const reports = ["dv", "dv-detail", "2307"];

    try {
      loading.value = true;

      for (const report of reports) {
        if (report === "2307" && details.vatable == 0) continue;

        try {
          const printRes = await printReport(
            {
              brcode: details.brcode,
              dvnumber: res.data.dvnumber,
            },
            report
          );

          await printPopUp(
            `${report}-#${res.data.dvnumber}|${details.brcode}`,
            printRes
          );
        } catch (e) {
          console.error(`Error processing report ${report}:`, e);
        }
      }

      //check if with contra dv
      const { contra_dv } = res?.data;
      console.log(contra_dv);
      if (contra_dv?.brcode && contra_dv?.dvnumber) {
        for (const report of reports) {
          if (report === "2307" && details.vatable == 0) continue;

          try {
            const printRes = await printReport(
              {
                brcode: contra_dv?.brcode,
                dvnumber: contra_dv?.dvnumber,
              },
              report
            );

            await printPopUp(
              `${report}-#${contra_dv?.dvnumber}|${contra_dv?.brcode}`,
              printRes
            );
          } catch (e) {
            console.error(`Error processing report ${report}:`, e);
          }
        }
      }
    } finally {
      loading.value = false;
    }

    success(res?.data?.message || "DV Successfully saved.");
    clearSidrHandoff("dv");
    dashboard_page();
  } catch (e) {
    danger(`${e?.response?.data?.message || "Something went wrong"}`);
  } finally {
    setTimeout(() => (loading.value = false), 1500);
  }
};

// Use the SIDR rows selected from the dashboard.
const applySidrSelection = () => {
  const rows = readSidrHandoff("dv");
  if (!Array.isArray(rows) || !rows.length) {
    return;
  }

  details.particulars = uniqueSidrValues(rows, "particulars").join("; ");
  details.referenceNo = uniqueSidrValues(rows, "referencenum").join(", ");
  details.referenceDoc = uniqueSidrValues(rows, "referencedoc").join(", ");
  details.payee = uniqueSidrValues(rows, "supplier").join(", ");
  details.tin = uniqueSidrValues(rows, "tin").join(", ");
  details.sidrEntries = rows.map((row) => ({
    brcode: String(row.brcode || "").trim(),
    transnum: String(row.transnum || "").trim(),
    history: row.history || null,
  }));
  clearSidrHandoff("dv");
};

onMounted(async () => {
  await prepareForm();
  applySidrSelection();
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

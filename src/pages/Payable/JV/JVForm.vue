<script setup>
import { onMounted, reactive, ref, watch } from "vue";

import FormBody from "./components/FormBody.vue";
import FormHeaderJV from "./components/FormHeaderJV.vue";
import ReverseJvDialog from "./components/ReverseJvDialog.vue";
import RrfExtractDialog from "./components/RrfExtractDialog.vue";
import TakeUpExpenseDialog from "./components/TakeUpExpenseDialog.vue";
import TakeUpSharingDialog from "./components/TakeUpSharingDialog.vue";
import TransferExpenseDialog from "./components/TransferExpenseDialog.vue";
import SignatoriesJV from "./components/SignatoriesJV.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store.js";
import LoadingComponent from "src/components/LoadingComponent.vue";
import {
  clearSidrHandoff,
  readSidrHandoff,
  uniqueSidrValues,
} from "../SIDRMonitoring/helpers/sidr-handoff";

import {
  buildTransferExpensePayload,
  isHoTransferBranch,
} from "./helpers/transfer-expense";

import { normalizeJvEntries } from "./helpers/jv-entry";

const props = defineProps({
  brcode: {
    type: String,
    default: "",
  },

  jvnum: {
    type: String,
    default: "",
  },
  isEdit: {
    type: Boolean,
    default: false,
  },
});

const { fetchLibrary } = useLibrariesStore();
const loading = ref(false);

const today = () => {
  const date = new Date();

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const year = date.getFullYear();

  return `${month}/${day}/${year}`;
};

const bookEntryDateFromJvNo = (jvNo) => {
  const [year, month] = String(jvNo || "").split("-");

  if (!year || !month) return "";

  return `${month}/28/${year}`;
};

const formData = reactive({
  jvNo: props.jvnum,
  bookEntryDate: bookEntryDateFromJvNo(props.jvnum) || today(),
  datePrepared: today(),
  particulars: "",
  referenceNumber: "",
  referenceDocument: "",
  supplier: "",
  dvNumber: "",
  branch: props.brcode,
  branchLocation: "",
  amount: "0",
  bank: "",
  checkNo: "",
  previousJV: "",
  entries: [],
  entryAccountDetails: [],
  entryArDetails: [],
  transferTakeup: "",
  shareArray: [],
  entryDetails: [],
  transferExpenseDetails: [],
  takeUpSharingDetails: [],
  sidrEntries: [],
  preparedby: "",
  preparedpos: "",
  checkedby: "",
  checkedpos: "",
  approvedby: "",
  approvedpos: "",
  auditedby: "",
  recommendapp: "",
});

const showRrfExtractDialog = ref(false);
const showReverseJvDialog = ref(false);
const showTransferExpenseDialog = ref(false);
const showTakeUpSharingDialog = ref(false);
const showTakeUpExpenseDialog = ref(false);

const transferExpenseLoading = ref(false);
const takeUpSharingLoading = ref(false);
const takeUpExpenseLoading = ref(false);

const normalizeDetailPayload = (detail) => ({
  acctcode: String(detail.acctcode || detail.accountCode || ""),
  acctname: String(detail.acctname || detail.accountName || ""),
  taxpayer: detail.taxpayer || detail.taxPayer || detail.supplier || "",
  tin: detail.tin || "",
  gross: Number(detail.gross || 0),
  debit: Number(detail.debit || 0),
  credit: Number(detail.credit || 0),
  details:
    detail.details || detail.purchaseType || detail.purchase_type || null,
  remarks: detail.remarks || null,
  atc_code: detail.atc_code || detail.atcCode || null,
});

// Use the SIDR rows selected from the dashboard.
const applySidrSelection = () => {
  const rows = readSidrHandoff("jv");
  if (!Array.isArray(rows) || !rows.length) {
    return;
  }

  formData.particulars = uniqueSidrValues(rows, "particulars").join("; ");
  formData.referenceNumber = uniqueSidrValues(rows, "referencenum").join(", ");
  formData.referenceDocument = uniqueSidrValues(rows, "referencedoc").join(
    ", "
  );
  formData.supplier = uniqueSidrValues(rows, "supplier").join(", ");
  formData.sidrEntries = rows.map((row) => ({
    brcode: String(row.brcode || "").trim(),
    transnum: String(row.transnum || "").trim(),
    history: row.history || null,
  }));
  clearSidrHandoff("jv");
};

const submitJV = () => {
  const detailSource =
    Array.isArray(formData.entryAccountDetails) &&
    formData.entryAccountDetails.length
      ? formData.entryAccountDetails
      : Array.isArray(formData.entryDetails)
      ? formData.entryDetails
      : [];

  const entryAccountDetails = detailSource
    .map(normalizeDetailPayload)
    .filter((detail) => detail.acctcode && detail.acctname);

  return {
    brcode: String(formData.branch || ""),
    branchLocation: String(formData.branchLocation || ""),

    jvnumber: String(formData.jvNo || ""),

    jvdate: String(formData.datePrepared || ""),
    bookdate: String(formData.bookEntryDate || ""),

    particulars: String(formData.particulars || ""),

    dvnumber: formData.dvNumber || null,
    dvamount: Number(formData.amount || 0),

    bank: formData.bank || null,
    checkno: formData.checkNo || null,

    prevjv: formData.previousJV || null,

    preparedby: String(formData.preparedby || ""),
    approvedby: String(formData.approvedby || ""),
    checkedby: String(formData.checkedby || ""),

    referenceDoc: formData.referenceDocument || null,
    referenceNo: formData.referenceNumber || null,

    supplier: formData.supplier || null,
    sidrEntries: formData.sidrEntries,
    transtype: formData.transferTakeup || null,
    transferTakeup: formData.transferTakeup || null,
    shareArray: Array.isArray(formData.shareArray) ? formData.shareArray : [],
    entryAccountDetails,

    entryAccounts: formData.entries.map((entry) => ({
      acctcode: String(entry.acctcode || entry.accountCode || ""),
      acctname: String(entry.acctname || entry.accountName || ""),

      debit: Number(entry.debit || 0),
      credit: Number(entry.credit || 0),

      remarks: entry.remarks || null,

      gross: entry.gross || null,
      tin: entry.tin || null,
      taxpayer: entry.taxpayer || null,
      details: entry.details || null,
      atc_code: entry.atc_code || null,
    })),
  };
};

const clearTransferExpenseState = () => {
  if (formData.transferTakeup === "takeup") {
    formData.entryAccountDetails = [];
  }
  formData.transferTakeup = "";
  formData.shareArray = [];
  formData.entryDetails = [];
  formData.transferExpenseDetails = [];
  formData.takeUpSharingDetails = [];
};

const applyRrfEntries = (entries) => {
  clearTransferExpenseState();

  formData.entries = normalizeJvEntries(entries, "rrf");
};

const applyReverseJvEntries = (payload) => {
  clearTransferExpenseState();

  const entries = Array.isArray(payload)
    ? payload
    : payload?.entries || payload?.data || [];
  const details = Array.isArray(payload?.details) ? payload.details : [];
  const meta = payload?.meta || {};
  const sourceLocation = meta.branch_location || "";
  const reversedJvNos = Array.isArray(meta.jv_numbers)
    ? meta.jv_numbers.join(",")
    : payload?.jvnos || "";

  formData.entries = normalizeJvEntries(entries, "reverse");

  formData.entryDetails = normalizeJvEntries(details, "reverse-detail");

  if (payload?.transferTakeup || meta.sharing_mode) {
    formData.transferTakeup = payload?.transferTakeup || "reversalsharing";
  }

  if (payload?.particulars) {
    formData.particulars = payload.particulars;
  } else if (reversedJvNos) {
    formData.particulars = `To reverse entry made in JV#${reversedJvNos}${
      sourceLocation ? ` (${sourceLocation})` : ""
    }`;
  }
};

const transferExpenseParticulars = () => {
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const [month, day, year] = String(formData.bookEntryDate || "").split("/");

  const parsedBookDate =
    month && day && year
      ? new Date(Number(year), Number(month) - 1, Number(day))
      : new Date(formData.bookEntryDate);

  if (Number.isNaN(parsedBookDate.getTime())) return "";

  if (isHoTransferBranch(formData.branch)) {
    return (
      "To transfer sharing of expenses for the month of " +
      monthNames[parsedBookDate.getMonth()] +
      " " +
      parsedBookDate.getFullYear()
    );
  }

  return (
    "To transfer Head Office expense to Main for the month of " +
    monthNames[parsedBookDate.getMonth()] +
    " " +
    parsedBookDate.getFullYear()
  );
};

const applyTransferExpenseEntries = (payload) => {
  clearTransferExpenseState();

  const entries = Array.isArray(payload) ? payload : payload?.entries || [];

  const transferExpense = buildTransferExpensePayload({
    expenses: entries,
    branch: formData.branch,
    jvNo: formData.jvNo,
  });

  formData.entries = normalizeJvEntries(transferExpense.entries, "transfer");

  formData.shareArray = transferExpense.shareArray;

  formData.entryDetails = transferExpense.details;

  formData.transferExpenseDetails = transferExpense.details;

  formData.transferTakeup = "transfer";

  const particulars = payload?.particulars || transferExpenseParticulars();

  if (particulars) {
    formData.particulars = particulars;
  }
};

const applyTakeUpSharingEntries = (payload) => {
  clearTransferExpenseState();

  formData.entries = normalizeJvEntries(payload.entries, "take-up-sharing");

  formData.shareArray = payload.shareArray || [];

  formData.entryDetails = payload.details || [];

  // Replace stale details so the popup and Submit use this extraction.
  formData.entryAccountDetails = (payload.details || []).map((row) => ({
    ...row,
  }));

  formData.takeUpSharingDetails = payload.details || [];

  formData.transferTakeup = payload.transferTakeup || "takeup";

  if (payload.particulars) {
    formData.particulars = payload.particulars;
  }
};

const applyTakeUpExpenseEntries = (payload) => {
  clearTransferExpenseState();

  formData.entries = normalizeJvEntries(payload.entries, "take-up-expense");

  formData.shareArray = payload.shareArray || [];

  formData.entryDetails = payload.details || [];

  formData.takeUpSharingDetails = payload.details || [];

  formData.transferTakeup = payload.transferTakeup || "takeupexpense";

  if (payload.particulars) {
    formData.particulars = payload.particulars;
  }
};

const loadData = ({
  head,
  entryAccounts,
  entryAccountDetails,
  bodyDetail,
  jvbodyDetails,
  entryArDetails,
  contractDetails,
  ugpDetails,
  jvdvarDetails,
}) => {
  if (head.transtype === "takeup") formData.transferTakeup = "takeup";
  Object.assign(formData, {
    jvNo: head.jvnumber || "",
    branch: head.brcode || "",
    branchLocation: head.branchLocation || "",
    datePrepared: head.jvdate || "",
    bookEntryDate: head.bookdate || "",

    particulars: head.particulars || "",

    referenceNumber: head.referenceNo || "",
    referenceDocument: head.referenceDoc || "",

    supplier: head.supplier || "",

    dvNumber: head.dvnumber || "",
    amount: head.dvamount || "0",

    bank: head.bank || "",
    checkNo: head.checkno || "",

    previousJV: head.prevjv || "",

    preparedby: head.preparedby || "",
    preparedpos: head.preparedpos || "",

    checkedby: head.checkedby || "",
    checkedpos: head.checkedpos || "",

    approvedby: head.approvedby || "",
    approvedpos: head.approvedpos || "",

    auditedby: head.auditedby || "",
    recommendapp: head.recommendapp || "",
  });

  formData.entries = (entryAccounts || []).map((entry) => ({
    acctcode: entry.acctcode || entry.accountCode || "",
    acctname: entry.acctname || entry.accountName || "",
    debit: entry.debit,
    credit: entry.credit,
    remarks: entry.remarks,
  }));

  const details = entryAccountDetails || bodyDetail || jvbodyDetails || [];

  formData.entryAccountDetails = details.map((entry, index) => ({
    id: entry.id || entry.uid || `${entry.acctcode || "detail"}-${index}`,
    acctcode: entry.acctcode || entry.accountCode || "",
    acctname: entry.acctname || entry.accountName || "",
    taxPayer: entry.taxPayer || entry.taxpayer || entry.supplier || "",
    tin: entry.tin || "",
    purchaseType:
      entry.purchaseType || entry.details || entry.purchase_type || "",
    atcCode: entry.atcCode || entry.atc_code || "",
    gross: Number(entry.gross || 0),
    debit: Number(entry.debit || 0),
    credit: Number(entry.credit || 0),
    remarks: entry.remarks || null,
  }));

  const arDetails =
    entryArDetails || contractDetails || ugpDetails || jvdvarDetails || [];

  formData.entryArDetails = arDetails.map((entry, index) => ({
    id: entry.id || entry.uid || `${entry.acctcode || "ar"}-${index}`,
    acctcode: entry.acctcode || entry.accountCode || "",
    acctname: entry.acctname || entry.accountName || "",
    debit: Number(entry.debit || 0),
    credit: Number(entry.credit || 0),
    contractnumber: entry.contractnumber || "",
    contractyear: entry.contractyear || "",
    plantype: entry.plantype || "",
    areaid: entry.areaid || "",
    remarks: entry.remarks || null,
  }));
};

const loadBranchLocation = async () => {
  if (!formData.branch) return;

  loading.value = true;

  try {
    const response = await fetchLibrary({}, "branches");

    const branch = response.data.find(
      (item) => String(item.branch_code) === String(formData.branch)
    );

    formData.branchLocation = branch?.branch_location || "";
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

watch(
  () => formData.branch,
  async () => {
    await loadBranchLocation();
  },
  { immediate: true }
);

onMounted(() => {
  applySidrSelection();
});

defineExpose({
  submitJV,
  loadData,
});
</script>
<template>
  <LoadingComponent :isSubmitting="loading" />
  <FormHeaderJV
    :formdata="formData"
    :transfer-expense-loading="transferExpenseLoading"
    :take-up-sharing-loading="takeUpSharingLoading"
    :take-up-expense-loading="takeUpExpenseLoading"
    @extract-rrf="showRrfExtractDialog = true"
    @reverse-jv="showReverseJvDialog = true"
    @transfer-expense="showTransferExpenseDialog = true"
    @take-up-sharing="showTakeUpSharingDialog = true"
    @take-up-expense="showTakeUpExpenseDialog = true"
  />
  <FormBody :formData="formData" />
  <SignatoriesJV :formdata="formData" />

  <RrfExtractDialog
    v-model="showRrfExtractDialog"
    :brcode="formData.branch"
    :dv-number="formData.dvNumber"
    @apply="applyRrfEntries"
  />

  <ReverseJvDialog
    v-model="showReverseJvDialog"
    :brcode="formData.branch"
    :jv-number="formData.jvNo"
    @apply="applyReverseJvEntries"
  />

  <TransferExpenseDialog
    v-model="showTransferExpenseDialog"
    :brcode="formData.branch"
    :bookdate="formData.bookEntryDate"
    :jv-no="formData.jvNo"
    @apply="applyTransferExpenseEntries"
    @loading="transferExpenseLoading = $event"
  />

  <TakeUpSharingDialog
    v-model="showTakeUpSharingDialog"
    :brcode="formData.branch"
    :bookdate="formData.bookEntryDate"
    :jv-no="formData.jvNo"
    @apply="applyTakeUpSharingEntries"
    @loading="takeUpSharingLoading = $event"
  />

  <TakeUpExpenseDialog
    v-model="showTakeUpExpenseDialog"
    :brcode="formData.branch"
    :bookdate="formData.bookEntryDate"
    :jv-no="formData.jvNo"
    @apply="applyTakeUpExpenseEntries"
    @loading="takeUpExpenseLoading = $event"
  />
</template>

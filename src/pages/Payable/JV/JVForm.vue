<script setup>
import { reactive, ref, watch } from "vue";

import FormBody from "./components/FormBody.vue";
import FormHeaderJV from "./components/FormHeaderJV.vue";
import ReverseJvDialog from "./components/ReverseJvDialog.vue";
import RrfExtractDialog from "./components/RrfExtractDialog.vue";
import TakeUpExpenseDialog from "./components/TakeUpExpenseDialog.vue";
import TakeUpSharingDialog from "./components/TakeUpSharingDialog.vue";
import TransferExpenseDialog from "./components/TransferExpenseDialog.vue";
import SignatoriesJV from "./components/SignatoriesJV.vue";
import CardContainer from "src/components/CardContainer.vue";
import SelectDialog from "./components/SelectDialog.vue";
import { onMounted } from "vue";
import useAuthStore from "src/stores/auth-user/auth-store";

const authStore = useAuthStore();
const options = ref([]);
const today = new Date().toISOString().split("T")[0];

const getBranches = async () => {
  options.value = await authStore.fetchBranchAccess();
};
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
});

const formData = reactive({
  jvNo: props.jvnum,
  bookEntryDate: "",
  datePrepared: today,
  particulars: "",
  referenceNumber: "",
  referenceDocument: "",
  supplier: "",
  dvNumber: "",
  branch: props.brcode,
  amount: "0",
  bank: "",
  checkNo: "",
  previousJV: "",
  entries: [],
  transferTakeup: "",
  shareArray: [],
  entryDetails: [],
  transferExpenseDetails: [],
  takeUpSharingDetails: [],
  preparedby: "",
  checkedby: "",
  auditedby: "",
  recommendapp: "",
  approvedby: "",
});

const showRrfExtractDialog = ref(false);
const showReverseJvDialog = ref(false);
const showTransferExpenseDialog = ref(false);
const showTakeUpSharingDialog = ref(false);
const showTakeUpExpenseDialog = ref(false);
const transferExpenseLoading = ref(false);
const takeUpSharingLoading = ref(false);
const takeUpExpenseLoading = ref(false);

// const dialog = reactive({
//   show: true,
//   title: "Select JV",
//   jvNo: "",
//   branch_selection: false,
//   selected: null,
//   uid: "",
//   action: () => {},
// });

// const options = ref([]);

// const saveSignatories = async () => {
//   console.log("Saving signatories...");

//   console.log({
//     preparedby: formData.preparedby,
//     checkedby: formData.checkedby,
//     auditedby: formData.auditedby,
//     recommendapp: formData.recommendapp,
//     approvedby: formData.approvedby,
//   });
// };

const submitJV = () => {
  console.log("Submit function from JVForm.vue");

  console.log(formData);
};

const clearTransferExpenseState = () => {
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

const applyReverseJvEntries = (entries) => {
  clearTransferExpenseState();

  formData.entries = normalizeJvEntries(entries, "reverse");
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

const applyTransferExpenseEntries = (entries) => {
  clearTransferExpenseState();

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

  const particulars = transferExpenseParticulars();

  if (particulars) {
    formData.particulars = particulars;
  }
};

const applyTakeUpSharingEntries = (payload) => {
  clearTransferExpenseState();

  formData.entries = normalizeJvEntries(payload.entries, "take-up-sharing");
  formData.shareArray = payload.shareArray || [];
  formData.entryDetails = payload.details || [];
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

defineExpose({
  submitJV,
});
</script>

<template>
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
  <CardContainer>
    <SignatoriesJV :formdata="formData" />
    <div class="row justify-end q-gutter-sm q-mt-md">
      <q-btn unelevated color="grey-7" icon="refresh" label="Reset" />

      <q-btn unelevated color="primary" icon="save" label="Save" />
    </div>
  </CardContainer>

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

<script setup>
import { reactive, ref } from "vue";

import FormBody from "./components/FormBody.vue";
import FormHeaderJV from "./components/FormHeaderJV.vue";
import ReverseJvDialog from "./components/ReverseJvDialog.vue";
import RrfExtractDialog from "./components/RrfExtractDialog.vue";
import TransferExpenseDialog from "./components/TransferExpenseDialog.vue";
import SignatoriesJV from "./components/SignatoriesJV.vue";
import CardContainer from "src/components/CardContainer.vue";
import {
  buildTransferExpensePayload,
  isHoTransferBranch,
} from "./helpers/transfer-expense";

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
  datePrepared: "",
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
  transferExpenseDetails: [],
  preparedby: "",
  checkedby: "",
  auditedby: "",
  recommendapp: "",
  approvedby: "",
});

const showRrfExtractDialog = ref(false);
const showReverseJvDialog = ref(false);
const showTransferExpenseDialog = ref(false);
const transferExpenseLoading = ref(false);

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
  formData.transferExpenseDetails = [];
};

const applyRrfEntries = (entries) => {
  clearTransferExpenseState();

  formData.entries = entries.map((entry, index) => ({
    ...entry,
    id: entry.id || `rrf-${index}`,
  }));
};

const applyReverseJvEntries = (entries) => {
  clearTransferExpenseState();

  formData.entries = entries.map((entry, index) => ({
    ...entry,
    id: entry.id || `reverse-${index}`,
  }));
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

  formData.entries = transferExpense.entries;
  formData.shareArray = transferExpense.shareArray;
  formData.transferExpenseDetails = transferExpense.details;
  formData.transferTakeup = "transfer";

  const particulars = transferExpenseParticulars();

  if (particulars) {
    formData.particulars = particulars;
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
    @extract-rrf="showRrfExtractDialog = true"
    @reverse-jv="showReverseJvDialog = true"
    @transfer-expense="showTransferExpenseDialog = true"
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
</template>

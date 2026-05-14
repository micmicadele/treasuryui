<script setup>
import { reactive, ref } from "vue";

import FormBody from "./components/FormBody.vue";
import FormHeaderJV from "./components/FormHeaderJV.vue";
import ReverseJvDialog from "./components/ReverseJvDialog.vue";
import RrfExtractDialog from "./components/RrfExtractDialog.vue";
import TransferExpenseDialog from "./components/TransferExpenseDialog.vue";
import SignatoriesJV from "./components/SignatoriesJV.vue";
import CardContainer from "src/components/CardContainer.vue";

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

const applyRrfEntries = (entries) => {
  formData.entries = entries.map((entry, index) => ({
    ...entry,
    id: entry.id || `rrf-${index}`,
  }));
};

const applyReverseJvEntries = (entries) => {
  formData.entries = entries.map((entry, index) => ({
    ...entry,
    id: entry.id || `reverse-${index}`,
  }));
};

const applyTransferExpenseEntries = (entries) => {
  formData.entries = entries.map((entry, index) => ({
    ...entry,
    id: entry.id || `transfer-${index}`,
  }));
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
    @apply="applyTransferExpenseEntries"
    @loading="transferExpenseLoading = $event"
  />
</template>

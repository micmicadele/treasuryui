<script setup>
import { reactive, ref } from "vue";

import FormBody from "./components/FormBody.vue";
import FormHeaderJV from "./components/FormHeaderJV.vue";
import SignatoriesJV from "./components/SignatoriesJV.vue";
import CardContainer from "src/components/CardContainer.vue";

const formData = reactive({
  jvNo: "",
  bookEntryDate: "",
  datePrepared: "",
  particulars: "",
  referenceNumber: "",
  referenceDocument: "",
  supplier: "",
  dvNumber: "",
  branch: "",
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

defineExpose({
  submitJV,
});
</script>

<template>
  <FormHeaderJV :formdata="formdata" />
  <FormBody :formData="formData" />
  <CardContainer>
    <SignatoriesJV :formdata="formdata" />
    <div class="row justify-end q-gutter-sm q-mt-md">
      <q-btn unelevated color="grey-7" icon="refresh" label="Reset" />

      <q-btn unelevated color="primary" icon="save" label="Save" />
    </div>
  </CardContainer>
</template>

<script setup>
import { toRefs, reactive, onMounted, ref, watch } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { useReportStore } from "src/stores/Payables/rfv-store";
import { useQuasar } from "quasar";
import useAuthStore from "src/stores/auth-user/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";

const props = defineProps({
  dialog: Object,
  options: Object,
});
const bankDetails = ref([]);
const reportStore = useReportStore();
const checkOptions = ref([]);
const checkNumber = ref("");
const bankName = ref("");
const loadingForm = ref(false);
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const { dialog, options } = toRefs(props);
const $q = useQuasar();
const selectOptions = reactive({
  label: "Branch",
  options: ref([...options.value]),
  optionClone: ref([...options.value]),
  optionLabel: "label",
  optionValue: "value",
  key: "selected",
  model: dialog,
});

const getBankDetails = async () => {
  try {
    const response = await reportStore.getBankDetails(dialog.value.selected);
    bankDetails.value = response;

    return response;
  } catch (e) {
    bankDetails.value = [];
    return [];
  }
};
const getCheckOptions = async (formData) => {
  try {
    const response = await reportStore.getCheckOptions(formData);
    console.log(response);

    checkOptions.value = response;
    return;
  } catch (error) {
    checkOptions.value = [];
    return;
  }
};

const handleAction = async (type) => {
  if (!bankName.value) {
    $q.notify({
      type: "negative",
      message: `Please Select Account info`,
      position: "bottom",
    });
  }
  if (type != "NEW") {
    $q.dialog({
      title: "Confirm Action",
      message: `Are you sure you want to ${type} this Check?`,
      cancel: true,
      persistent: true,
      ok: {
        push: true,
        label: "Yes",
        color: "green",
      },
    }).onOk(async () => {
      switch (type) {
        case "NEW":
          break;

        default:
          loadingForm.value = true;
          handleCheck(type);

          loadingForm.value = false;
          break;
      }
    });
  }
};
const handleCheck = async (type) => {
  let formData = {
    bankName: bankName.value,
    checkNumber: checkNumber.value,
    brcode: dialog.value.selected,
    empid: currentUser?.EmpId,
  };

  let response;

  switch (type) {
    case "CANCEL":
      response = await reportStore.cancelCheck(formData);
      break;
    case "PRINT":
      response = await reportStore.printCheck(formData);
      break;
    case "RELEASE":
      response = await reportStore.releaseCheck(formData);
      break;
  }

  if (response.status == 200) {
    $q.notify({
      type: "positive",
      message: response.data.message,
      position: "bottom",
    });
  }
  return response;
};

watch(
  () => bankName.value,
  async (newVal) => {
    let formData = {
      bankName: newVal,
      brcode: dialog.value.selected,
    };
    if (newVal != null && newVal != "") {
      getCheckOptions(formData);
    } else {
      checkOptions.value = [];
    }
  }
);
watch(
  () => dialog.value.selected,
  async (newVal) => {
    if (newVal && newVal !== "") {
      const accounts = await getBankDetails();
      bankDetails.value = accounts;
      bankName.value = "";
    } else {
      bankDetails.value = [];
      bankName.value = "";
    }
  }
);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <q-btn
        dense
        flat
        round
        icon="close"
        color="red"
        class="absolute-top-right q-ma-sm"
        v-close-popup
        @click="() => (dialog.show = !dialog.show)"
      />
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <span class="q-ml-sm text-h6">{{ dialog.title }}</span>
        </div>
      </q-card-section>
      <div class="row">
        <SelectFilter
          :design="
            dialog.branch_selection
              ? 'col-xs-12 col-md-12 q-px-sm text-h1 q-py-md'
              : 'col-xs-12 col-md-8 q-px-sm text-h1 q-py-md'
          "
          :optionProps="selectOptions"
          icon="inventory_2"
          :single="true"
          :required="false"
          :loading="options.length == 0"
        />
        <q-input
          v-if="!dialog.branch_selection"
          filled
          outlined
          class="col-xs-12 col-md-4 q-px-sm text-h5 q-py-md"
          label="No."
          input-class="text-center"
          v-model="dialog.uid"
          bg-color="green-1"
        />

        <q-select
          v-if="dialog.selected"
          filled
          dense
          clearable
          outlined
          class="col-xs-12 col-md-6 q-px-sm text-h5 q-py-md"
          label="Account Info:"
          input-class="text-center"
          v-model="bankName"
          :options="bankDetails"
        />

        <q-select
          v-if="dialog.selected"
          filled
          dense
          clearable
          class="col-xs-12 col-md-6 q-px-sm text-h5 q-py-md"
          label="Check Number"
          input-class="text-center"
          :options="checkOptions"
          v-model="checkNumber"
        />

        <q-card-actions class="col-12" align="center">
          <q-btn
            v-if="dialog.selected"
            dense
            no-caps
            color="primary"
            class="col-2 q-mx-sm"
            label="Cancel"
            @click="handleAction('CANCEL')"
          />
          <q-btn
            v-if="dialog.selected"
            dense
            no-caps
            color="primary"
            class="col-2 q-mx-sm"
            label="Print"
            @click="handleAction('PRINT')"
          />
          <q-btn
            v-if="dialog.selected"
            dense
            no-caps
            color="primary"
            class="col-2 q-mx-sm"
            label="Release"
            @click="handleAction('RELEASE')"
          />
          <q-btn
            v-if="dialog.selected"
            dense
            no-caps
            color="primary"
            class="col-2 q-mx-sm"
            label="New"
            @click="handleAction('NEW')"
          />
        </q-card-actions>
      </div>
      <LoadingComponent :isSubmitting="loadingForm" />
    </CardContainer>
  </q-dialog>
</template>

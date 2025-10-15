<script setup>
import { toRefs, reactive, onMounted, ref, watch } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { useReportStore } from "src/stores/Payables/rfv-store";
import { useQuasar } from "quasar";
import useAuthStore from "src/stores/auth-user/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "../constants/route-name";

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
const checkNumberFrm = ref("");
const checkNumberTo = ref("");
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const { dialog, options } = toRefs(props);
const $q = useQuasar();
const selectedAction = ref("");
const filteredCheckOptions = ref([]);
const routeTo = redirect();
const selectOptions = reactive({
  label: "Branch",
  options: ref([...options.value]),
  optionClone: ref([...options.value]),
  optionLabel: "label",
  optionValue: "value",
  key: "selected",
  model: dialog,
});

const actionOptions = [
  { label: "Cancel", value: "CANCEL" },
  { label: "Print", value: "PRINT" },
  { label: "Release", value: "RELEASE" },
  { label: "New", value: "NEW" },
];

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

    checkOptions.value = response;
    return;
  } catch (error) {
    checkOptions.value = [];
    return;
  }
};

const handleAction = async () => {
  if (!bankName.value && !checkNumber.value && selectedAction.value != "NEW") {
    $q.notify({
      type: "negative",
      message: `Please Select Account info`,
      position: "bottom",
    });
  } else if (
    selectedAction.value != "NEW" &&
    bankName.value &&
    checkNumber.value
  ) {
    $q.dialog({
      title: "Confirm Action",
      message: `Are you sure you want to ${selectedAction.value} this Check?`,
      cancel: true,
      persistent: true,
      ok: {
        push: true,
        label: "Yes",
        color: "green",
      },
    }).onOk(async () => {
      loadingForm.value = true;
      handleCheck(selectedAction.value);
      loadingForm.value = false;
    });
  } else if (
    bankName.value &&
    checkNumberFrm &&
    checkNumberTo &&
    selectedAction.value === "NEW"
  ) {
    newCheck();
  }
};

const newCheck = async () => {
  if (checkNumberFrm.value && checkNumberTo) {
    $q.dialog({
      title: "Confirm Action",
      message: `Are you sure you want to add new Check?`,
      cancel: true,
      persistent: true,
      ok: {
        push: true,
        label: "Yes",
        color: "green",
      },
    }).onOk(async () => {
      loadingForm.value = true;
      let formData = {
        type: selectedAction.value,
        bankName: bankName.value,
        checkNumberFrom: checkNumberFrm.value,
        checkNumberTo: checkNumberTo.value,
        brcode: dialog.value.selected,
        empid: currentUser?.EmpId,
      };
      try {
        const response = await reportStore.newCheck(formData);

        if (response.status == 200) {
          $q.notify({
            type: "positive",
            message: response.data.message,
            position: "bottom",
          });
        }
      } catch (error) {
        console.log(error);
      } finally {
        loadingForm.value = false;
      }
    });
  } else if (!checkNumberFrm.value && !checkNumberTo.value) {
    $q.notify({
      type: "negative",
      message: `Please provide check details`,
      position: "bottom",
    });
  }
};
const handleCheck = async (type) => {
  let formData = {
    type: selectedAction.value,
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

  if (response?.status == 200) {
    bankName.value = "";
    checkNumber.value = "";
    $q.notify({
      type: "positive",
      message: response.data.message,
      position: "bottom",
    });
    if (type === "CANCEL") {
      const rfvDetails = response.data.rfvDetails;
      $q.dialog({
        title: "Check Cancelled",
        message: `You just cancelled Check number: ${formData.checkNumber}.<br><br>Do you want to edit the RFV to issue a new check?`,
        html: true,
        cancel: {
          label: "Cancel",
          color: "negative",
          push: true,
        },
        ok: {
          label: "Proceed",
          color: "primary",
          push: true,
        },
        persistent: true,
      }).onOk(() => {
        routeTo.edit_page(rfvDetails);
      });
    }
  }

  return response;
};

watch(checkOptions, (newVal) => {
  filteredCheckOptions.value = newVal;
});

const filterCheckOptions = (val, update) => {
  if (val === "") {
    update(() => {
      filteredCheckOptions.value = checkOptions.value;
    });
    return;
  }

  update(() => {
    const needle = val.toString().toLowerCase();
    filteredCheckOptions.value = checkOptions.value.filter((chk) =>
      chk.toString().toLowerCase().includes(needle)
    );
  });
};

watch(
  () => selectedAction.value,
  (newVal) => {
    bankName.value = "";
    checkNumber.value = "";
    checkNumberFrm.value = "";
    checkNumberTo.value = "";

    if (newVal === "NEW") {
      checkOptions.value = [];
    }
  }
);

watch(
  () => bankName.value,
  async (newVal) => {
    let formData = {
      type: selectedAction.value,
      bankName: newVal,
      brcode: dialog.value.selected,
    };
    if (newVal != null && newVal != "") {
      checkNumber.value = "";
      getCheckOptions(formData);
    } else {
      checkNumber.value = "";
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
  <!-- Modern Confirmation Dialog -->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer
      class="q-pa-md rounded-borders shadow-10"
      style="max-width: 700px; width: 100%"
    >
      <!-- Header -->
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <span class="q-ml-sm text-h6">{{ dialog.title }}</span>
        </div>
      </q-card-section>
      <q-separator />

      <!-- Main Content -->
      <q-card-section>
        <div class="row q-col-gutter-md">
          <!-- Branch/Filter -->
          <SelectFilter
            :design="
              dialog.branch_selection
                ? 'col-8 text-h6'
                : 'col-6 col-md-8 text-h6'
            "
            :optionProps="selectOptions"
            icon="inventory_2"
            :single="true"
            :required="false"
            :loading="options.length === 0"
          />
          <q-select
            outlined
            clearable
            use-input
            fill-input
            hide-selected
            input-debounce="0"
            v-model="selectedAction"
            :options="actionOptions"
            popup-content-class="text-h6"
            option-label="label"
            option-value="value"
            emit-value
            map-options
            label="Select Action"
            class="col-xs-4 col-md-4 q-px-sm"
            prepend-icon="bolt"
            input-class="ellipsis text-no-wrap"
          />

          <!-- No. Input -->
          <q-input
            v-if="!dialog.branch_selection"
            filled
            outlined
            dense
            bg-color="green-1"
            label="No."
            class="col-12 col-md-4"
            v-model="dialog.uid"
            input-class="text-center"
            clearable
            prepend-icon="confirmation_number"
          />
        </div>

        <!-- Action Select -->
        <div class="row q-my-md justify-center"></div>

        <!-- Bank Details -->
        <div v-if="selectedAction" class="q-mt-md">
          <p class="text-subtitle1 text-grey-7 q-mb-sm">
            <q-icon name="account_balance" class="q-mr-sm" /> Bank Details
          </p>
          <div class="row q-col-gutter-md">
            <q-select
              outlined
              clearable
              map-options
              class="col-8 col-md-8"
              popup-content-class="text-h6"
              label="Account Info"
              v-model="bankName"
              :options="bankDetails"
              prepend-icon="account_balance_wallet"
            />
            <q-select
              outlined
              clearable
              use-input
              fill-input
              hide-selected
              input-debounce="200"
              :disable="selectedAction === 'NEW'"
              popup-content-class="text-h6"
              class="col-4 col-md-4"
              label="Check Number"
              v-model="checkNumber"
              :options="filteredCheckOptions"
              @filter="filterCheckOptions"
              prepend-icon="confirmation_number"
            />
          </div>
        </div>

        <!-- Check Details -->
        <div v-if="selectedAction === 'NEW'" class="q-mt-md">
          <p class="text-subtitle1 text-grey-7 q-mb-sm">
            <q-icon name="fact_check" class="q-mr-sm" /> Check Details
          </p>
          <div class="row q-col-gutter-md">
            <q-input
              outlined
              class="col-6 col-md-6"
              label="Check Number From"
              v-model="checkNumberFrm"
              prepend-icon="looks_one"
            />
            <q-input
              outlined
              clearable
              class="col-6 col-md-6"
              label="Check Number To"
              v-model="checkNumberTo"
              prepend-icon="looks_two"
            />
          </div>
        </div>
      </q-card-section>

      <q-separator spaced />

      <!-- Actions -->
      <q-card-actions class="col-12" align="right">
        <q-btn
          dense
          flat
          label="Cancel"
          color="red"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
        <q-btn dense flat label="Okay" color="primary" @click="handleAction" />
      </q-card-actions>

      <!-- Loader -->
      <LoadingComponent :isSubmitting="loadingForm" />
    </CardContainer>
  </q-dialog>
</template>

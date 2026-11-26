<script setup>
import { toRefs, reactive, ref, watch } from "vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { useNotify } from "src/hooks/useNotify";
import { useQuasar } from "quasar";
import { useJVStore } from "src/stores/Payables/JV/jv-store";

const emit = defineEmits(["submit-jv"]);
const $q = useQuasar();
const { warning } = useNotify();
const jvNumberInput = ref(null);
const jvStore = useJVStore();

const props = defineProps({
  dialog: {
    type: Object,
    default: () => ({
      show: false,
      jvNo: "",
      title: "",
      branch_selection: false,
      selected: null,
      uid: "",
      action: null,
    }),
  },

  formdata: {
    type: Object,
    required: true,
  },

  options: {
    type: Array,
    default: () => [],
  },
});

const focusJvNumber = () => {
  jvNumberInput.value?.focus?.();
};

const failJvNumber = (message) => {
  warning(message);
  focusJvNumber();

  return false;
};

const confirmReservedSeries = () =>
  new Promise((resolve) => {
    $q.dialog({
      title: "Reserved JV Number",
      message:
        "Please be informed that you will be using a reserved JV number.\n\nNote: You will not be required by the system to enter input/wtax mandatory information.\n\nDo you wish to continue?",
      cancel: true,
      persistent: true,
    })
      .onOk(() => resolve(true))
      .onCancel(() => resolve(false))
      .onDismiss(() => resolve(false));
  });

// JV number format: YYYY-MM followed by a two- to four-digit series.
const validateJvNumber = async (jvNo) => {
  const value = String(jvNo || "");

  if (!/^\d{4}-\d{2}-\d{2,4}$/.test(value)) {
    return failJvNumber(
      "Enter a JV No. with a four-digit year, two-digit month, and two- to four-digit series."
    );
  }

  const [year, month, series] = value.split("-");
  const yearNumber = parseInt(year, 10);
  const monthNumber = parseInt(month, 10);
  const seriesNumber = parseInt(series, 10);

  if (yearNumber < 2000 || yearNumber > 2100) {
    return failJvNumber(`Invalid JV number [YEAR]! ${year}`);
  }

  if (month.length !== 2) {
    return failJvNumber("Invalid JV number [MONTH]!");
  }

  if (monthNumber <= 0 || monthNumber > 12) {
    return failJvNumber("Invalid JV number [MONTH]!");
  }

  if (series.length < 2) {
    return failJvNumber("Invalid JV number [SERIES]!");
  }

  if (seriesNumber <= 0 || seriesNumber > 1000) {
    return failJvNumber("Invalid JV number [SERIES]!");
  }

  if ([6, 40, 99].includes(seriesNumber)) {
    const confirmed = await confirmReservedSeries();

    if (!confirmed) {
      dialog.value.jvNo = "";
      focusJvNumber();

      return false;
    }
  }

  return true;
};

const handleOkay = async () => {
  const selectedBranch = (options.value || []).find(
    (branch) =>
      String(branch.value).trim() === String(dialog.value.selected).trim()
  );

  if (!selectedBranch) {
    warning("Please select a branch.");
    return false;
  }

  const valid = await validateJvNumber(dialog.value.jvNo);

  if (!valid) return;

  const existsResult = await jvStore.checkJvExists({
    brcode: selectedBranch.value,
    jvnumber: dialog.value.jvNo,
  });

  if (!existsResult.success) {
    warning(existsResult.message);
    focusJvNumber();
    return;
  }

  const result = await jvStore.checkCutOffPosted({
    brcode: selectedBranch.value,
    jvnumber: dialog.value.jvNo,
  });

  if (!result.success) {
    warning(result.message);
    focusJvNumber();
    return;
  }

  emit("submit-jv", {
    jvNo: dialog.value.jvNo,
    branch: selectedBranch.value,
    branchLocation: selectedBranch.label,
  });
};

const { dialog, options } = toRefs(props);

const resolveSelectedBranchCode = (value) => {
  const selectedValue = String(value?.value ?? value ?? "").trim();
  const selectedBranch = (options.value || []).find((branch) => {
    const branchCode = String(branch.value || "").trim();
    const branchLabel = String(branch.label || "").trim();

    return (
      branchCode === selectedValue ||
      branchLabel.toLocaleLowerCase() === selectedValue.toLocaleLowerCase()
    );
  });

  return selectedBranch?.value || "";
};

const selectOptions = reactive({
  label: "Branch",
  options: ref(options.value || []),
  optionClone: ref(options.value || []),
  optionLabel: "label",
  optionValue: "value",
  key: "selected",
  model: dialog,
});

watch(
  () => options.value,
  (val) => {
    selectOptions.options = val || [];
    selectOptions.optionClone = val || [];
  },
  { immediate: true }
);
</script>

<template>
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="min-width: 500px; max-width: 90vw">
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <span class="q-ml-sm text-h6">{{ dialog.title }}</span>
        </div>
      </q-card-section>

      <q-separator />

      <div class="q-pa-md">
        <div class="row q-mt-sm q-mb-md">
          <SelectFilter
            design="col-12"
            :optionProps="selectOptions"
            icon="inventory_2"
            :single="true"
            :required="false"
            :loading="options.length === 0"
          />
        </div>

        <div class="row q-mt-sm">
          <q-input
            ref="jvNumberInput"
            id="jvnumber"
            outlined
            class="col-12"
            label="JV No."
            v-model="dialog.jvNo"
            mask="####-##-####"
            inputmode="numeric"
            required
          >
            <template v-slot:prepend>
              <q-icon name="numbers" />
            </template>
          </q-input>
        </div>

        <!-- <--for branchselection only-->
        <!-- <div v-if="!dialog.branch_selection" class="row q-mt-sm">
          <q-input
            outlined
            class="col-12"
            label="No."
            input-class="text-center"
            v-model="dialog.uid"
            bg-color="green-1"
          />
        </div> -->

        <q-card-actions align="right" class="q-pt-md">
          <q-btn
            dense
            flat
            label="Cancel"
            color="red"
            v-close-popup
            @click="dialog.show = false"
          />

          <q-btn dense flat label="Okay" color="primary" @click="handleOkay" />
        </q-card-actions>
      </div>
    </q-card>
  </q-dialog>
</template>

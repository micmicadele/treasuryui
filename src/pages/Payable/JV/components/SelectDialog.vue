<script setup>
import { toRefs, reactive, ref, watch } from "vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { useNotify } from "src/hooks/useNotify";

const emit = defineEmits(["submit-jv"]);
const { danger, warning } = useNotify();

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

  options: {
    type: Array,
    default: () => [],
  },
});

// jv NUMBER VALIDATION
const validateJvMonth = (jvNo) => {
  const match = String(jvNo || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    warning("JV No. format must be YYYY-MM-DD");
    return false;
  }

  const [, year, month] = match;

  const today = new Date();

  const currentYear = today.getFullYear();
  const currentMonth = String(today.getMonth() + 1).padStart(2, "0");

  if (Number(year) !== currentYear || month !== currentMonth) {
    warning("JV No. month must match current month");
    return false;
  }

  return true;
};

const { dialog, options } = toRefs(props);

const selectOptions = reactive({
  label: "Branch",
  options: [],
  optionClone: [],
  optionLabel: "label",
  optionValue: "value",
  key: "selected",
  model: dialog.value,
});

watch(
  () => options.value,
  (val) => {
    selectOptions.options = val || [];
    selectOptions.optionClone = val || [];
  },
  { immediate: true }
);

// watch(
//   () => dialog.value.jvNo,
//   (val) => {
//     if (formdata?.value && formdata.value.jvNo !== val) {
//       formdata.value.jvNo = val;
//     }
//   },
//   { immediate: true }
// );

// watch(
//   () => formdata?.value?.jvNo,
//   (val) => {
//     if (val !== undefined && dialog.value.jvNo !== val) {
//       dialog.value.jvNo = val;
//     }
//   },
//   { immediate: true }
// );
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
            outlined
            class="col-12"
            label="JV No."
            v-model="dialog.jvNo"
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

          <q-btn
            dense
            flat
            label="Okay"
            color="primary"
            @click="
              () => {
                if (!validateJvMonth(dialog.jvNo)) return;

                emit('submit-jv', {
                  jvNo: dialog.jvNo,
                  branch: dialog.selected,
                });
              }
            "
          />
        </q-card-actions>
      </div>
    </q-card>
  </q-dialog>
</template>

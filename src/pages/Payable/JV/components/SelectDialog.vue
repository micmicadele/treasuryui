<script setup>
import { toRefs, reactive, ref, watch } from "vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { useNotify } from "src/hooks/useNotify";

const emit = defineEmits(["submit-jv"]);
const { danger } = useNotify();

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

const { dialog, options } = toRefs(props);

const selectOptions = reactive({
  label: "Branch",
  options: ref(options.value || []),
  optionClone: ref(options.value || []),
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

const handleOkayButton = () => {
  const selectedBranch = options.value.find(
    (item) => item.value === dialog.value.selected
  );

  if (!selectedBranch) {
    danger("Please select branch.");
    return;
  }

  if (!dialog.value.jvNo) {
    danger("Please enter JV No.");
    return;
  }

  emit("submit-jv", {
    jvNo: dialog.value.jvNo,
    branchCode: selectedBranch.value,
    branchName: selectedBranch.label,
  });

  dialog.value.show = false;
};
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
            @click="handleOkayButton"
          />
        </q-card-actions>
      </div>
    </q-card>
  </q-dialog>
</template>

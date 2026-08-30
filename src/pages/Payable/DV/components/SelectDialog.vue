<script setup>
import { toRefs, reactive, onMounted, ref } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { useNotify } from "src/hooks/useNotify";

const props = defineProps({
  dialog: Object,
  options: Object,
});

const { dialog, options } = toRefs(props);
const { warning } = useNotify();

const selectOptions = reactive({
  label: "Branch",
  options: ref([...options.value.data]),
  optionClone: ref([...options.value.data]),
  optionLabel: options.value.props.optionLabel,
  optionValue: options.value.props.optionValue,
  key: options.value.key,
  model: dialog.value.modelData,
});

const continueToForm = () => {
  if (
    selectOptions.model[selectOptions.key] == null ||
    selectOptions.model[selectOptions.key] == undefined ||
    selectOptions.model[selectOptions.key] == ""
  ) {
    warning("Please select a branch to continue.");
    return;
  }
  dialog.value.action(dialog.value.modelData[selectOptions.key]);
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <span class="q-ml-sm text-h6">Select a branch</span>
        </div>
      </q-card-section>
      <div class="row">
        <SelectFilter
          :design="'col-xs-12 col-md-12 q-px-sm text-h1 q-py-md'"
          :optionProps="selectOptions"
          icon="inventory_2"
          :single="true"
          :required="false"
          :loading="options.length == 0"
        />

        <q-card-actions class="col-12" align="right">
          <q-btn
            dense
            flat
            label="Cancel"
            color="red"
            v-close-popup
            @click="() => (dialog.show = !dialog.show)"
          />
          <q-btn
            dense
            flat
            label="Okay"
            color="primary"
            @click="continueToForm"
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>

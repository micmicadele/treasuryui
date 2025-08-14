<script setup>
import CardContainer from "./CardContainer.vue";
import { toRefs, reactive } from "vue";
import SelectFilter from "./QForms/SelectFilter.vue";

const props = defineProps({
  dialog: Object,
  options: Object,
});

const { dialog, options } = toRefs(props);
console.log(options);
const selectOptions = reactive({
  label: "Bank Name",
  options: options,
  optionClone: options,
  optionLabel: "label",
  optionValue: "value",
  key: "selected",
  model: dialog,
});
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <span class="q-ml-sm text-h6">{{ dialog.title }}</span>
        </div>
      </q-card-section>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-3 q-px-sm text-h1 q-py-md"
          :optionProps="selectOptions"
          icon="inventory_2"
          :single="false"
          :required="false"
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
            :disable="dialog.rsnumber == ''"
            dense
            flat
            label="Okay"
            color="primary"
            @click="dialog.action"
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>

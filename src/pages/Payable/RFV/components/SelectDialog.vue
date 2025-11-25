<script setup>
import { toRefs, reactive, onMounted, ref } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";

const props = defineProps({
  dialog: Object,
  options: Object,
});

const { dialog, options } = toRefs(props);
const selectOptions = reactive({
  label: "Branch",
  options: ref([...options.value]),
  optionClone: ref([...options.value]),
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
      <q-separator />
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
          class="col-xs-12 col-md-4 q-px-sm text-h5 q-py-md"
          label="No."
          input-class="text-center"
          v-model="dialog.uid"
          bg-color="green-1"
          rows="3"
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
            @click="dialog.action"
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>

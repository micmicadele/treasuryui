<script setup>
import { toRefs } from "vue";

const props = defineProps({
  optionProps: Object,

  action: {
    type: Function,
    default: () => {},
  },

  design: {
    type: String,
    default: "col-xs-12 col-md-12 q-px-sm",
  },
  icon: {
    type: String,
    default: "checklist",
  },
});

const { label, options, optionLabel, optionValue, model, key } = toRefs(
  props.optionProps
);
</script>
<template>
  <q-select
    filled
    :class="design"
    :options="options"
    :label="label"
    @update:model-value="action"
    v-model="model[key]"
    :option-label="optionLabel"
    :option-value="optionValue"
    emit-value
    map-options
    lazy-rules
    :rules="[
      (val) =>
        (val !== null && val !== undefined && val !== '') ||
        `${label} is required`,
    ]"
  >
    <template v-slot:prepend>
      <q-icon :name="icon" />
    </template>
  </q-select>
</template>

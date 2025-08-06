<script setup>
defineProps({
  modelValue: [String, Number, Object, Array],
  options: Array,
  label: String,
  clearable: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits(["update:modelValue"]);
</script>

<template>
  <q-select
    outlined
    class="col-xs-12 col-md-6 q-px-sm q-pt-sm"
    :label="label"
    :options="options"
    :model-value="modelValue"
    :clearable="clearable"
    :readonly="readonly"
    emit-value
    map-options
    @update:model-value="(val) => emit('update:modelValue', val)"
  />
</template>

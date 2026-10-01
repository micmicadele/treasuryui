<script setup>
import { ref, toRefs, watch } from "vue";

const props = defineProps({
  optionProps: Object,

  required: {
    type: Boolean,
    default: true,
  },
  icon: {
    type: String,
    default: "",
  },

  action: {
    type: Function,
    default: () => {},
  },

  design: {
    type: String,
    default: "col-xs-12 col-md-12 q-px-sm",
  },
  loading: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },

  readonly: {
    type: Boolean,
    default: false,
  },
  clearable: {
    type: Boolean,
    default: false,
  },
  emitValue: {
    type: Boolean,
    default: false,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
});

const { label, options, optionLabel, optionValue, model, key } = toRefs(
  props.optionProps
);

const { disabled, readonly, loading } = toRefs(props);
const original = ref([]);

watch(
  () => options.value,
  (newVal) => {
    if (original.value.length <= 0) {
      original.value = [...newVal];
    }
  },
  { immediate: true }
);

const filterFn = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = original.value.filter((v) =>
      v[optionLabel.value].toLocaleLowerCase().includes(needle)
    );
  });
};
const setModel = (val) => {
  model.value[key] = val;
};
</script>
<template>
  <q-select
    v-if="required"
    outlined
    :loading="loading"
    :disable="disabled"
    :readonly="readonly"
    :clearable="clearable"
    :class="design"
    :options="options"
    :label="label"
    use-input
    fill-input
    input-debounce="0"
    v-model="model[key]"
    :option-label="optionLabel"
    :option-value="optionValue"
    @update:model-value="action"
    @filter="filterFn"
    @input-value="setModel"
    lazy-rules
    :map-options="emitValue"
    :emit-value="emitValue"
    :multiple="multiple"
    :use-chips="multiple"
    :hide-selected="!multiple"
    :rules="[
      (val) =>
        (val !== null && val !== undefined && val !== '') ||
        `${label} is Required`,
    ]"
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-grey"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>

  <q-select
    v-else
    outlined
    :loading="loading"
    :disable="disabled"
    :readonly="readonly"
    :clearable="clearable"
    :class="design"
    :options="options"
    :label="label"
    use-input
    fill-input
    input-debounce="0"
    v-model="model[key]"
    :option-label="optionLabel"
    :option-value="optionValue"
    @update:model-value="action"
    @filter="filterFn"
    @input-value="setModel"
    lazy-rules
    :map-options="emitValue"
    :emit-value="emitValue"
    :multiple="multiple"
    :use-chips="multiple"
    :hide-selected="!multiple"
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-grey"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>

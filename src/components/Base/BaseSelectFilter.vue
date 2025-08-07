<script setup>
import { toRefs } from 'vue'

const props = defineProps({
  optionProps: Object,

  required: {
    type: Boolean,
    default: true,
  },
  icon: {
    type: String,
    default: '',
  },

  action: {
    type: Function,
    default: () => {},
  },

  design: {
    type: String,
    default: 'col-xs-12 col-md-12 q-px-sm',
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
})

const { label, options, optionLabel, optionValue, model, key } = toRefs(props.optionProps)

const { disabled, readonly, loading } = toRefs(props)
const origOption = [...options.value]

const filterFn = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase()
    options.value = origOption.filter(
      (v) => v[optionLabel.value].toLocaleLowerCase().indexOf(needle) > -1,
    )
  })
}

const setModel = (val) => {
  model.value[key] = val
}
</script>
<template>
  <q-select
    filled
    bg-color="green-1"
    v-if="required"
    :loading="loading"
    :disable="disabled"
    :readonly="readonly"
    :clearable="clearable"
    :class="design"
    :options="options"
    :label="label"
    use-input
    hide-selected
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
    :rules="[(val) => (val !== null && val !== undefined && val !== '') || `${label} is Required`]"
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-grey"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>

  <q-select
    v-else
    :loading="loading"
    :disable="disabled"
    :readonly="readonly"
    :clearable="clearable"
    :class="design"
    :options="options"
    :label="label"
    use-input
    hide-selected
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
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-grey"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>

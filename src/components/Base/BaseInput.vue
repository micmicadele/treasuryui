<script setup>
import { toRefs, computed } from 'vue'

const props = defineProps({
  action: {
    type: Function,
    default: () => {},
  },

  design: {
    type: String,
    default: 'col-xs-12 col-md-12 q-px-sm',
  },

  icon: {
    type: String,
    default: 'keyboard',
  },

  label: {
    type: String,
    default: '',
  },
  required: {
    type: Boolean,
    default: false,
  },
  integer: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },

  model: Object,
  id: String,
})

const { model, id, label, design, required, readonly } = toRefs(props)

// Computed validation rules
const numberRules = computed(() => [
  (val) => (val && val.length > 0) || `${label.value} is Required`,
  (val) => /^-?\d+(\.\d+)?$/.test(val) || 'Invalid number format',
  (val) => parseInt(val) > 0 || 'Must be no less than 0',
])

const requiredRules = computed(() => [
  (val) => (val !== null && val !== undefined && val !== '') || `${label.value} is required`,
])
</script>
<template>
  <!-- Required + Integer -->
  <q-input
    filled
    bg-color="green-1"
    :readonly="readonly"
    v-if="required && integer"
    :class="design"
    :label="label"
    @blur="action(model[id], id)"
    v-model="model[id]"
    lazy-rules
    :rules="numberRules"
  >
  </q-input>

  <!-- Required only -->
  <q-input
    filled
    bg-color="green-1"
    :readonly="readonly"
    v-else-if="required"
    :class="design"
    :label="label"
    v-model="model[id]"
    @blur="action"
    lazy-rules
    :rules="requiredRules"
  >
  </q-input>

  <q-input v-else :readonly="readonly" outlined :class="design" :label="label" v-model="model[id]">
  </q-input>
</template>

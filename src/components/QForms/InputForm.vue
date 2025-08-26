<script setup>
import { toRefs } from "vue";

const props = defineProps({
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
    default: "keyboard",
  },

  label: {
    type: String,
    default: "",
  },
  required: {
    type: Boolean,
    default: false,
  },

  show: {
    type: Boolean,
    default: true,
  },

  type: {
    type: String,
    default: "text",
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  fontSize: {
    type: String,
    default: "text-h5",
  },

  model: Object,
  id: String,
});

const { model, id, label, design, required } = toRefs(props);
</script>
<template>
  <q-input
    :type="type"
    v-if="required"
    outlined
    :class="design"
    :label="label"
    v-model="model[id]"
    :input-class="fontSize"
    :popup-content-class="fontSize"
    v-show="show"
    lazy-rules
    :rules="[(val) => (val && val.length > 0) || `${label} is Required`]"
    :readonly="readonly"
    bg-color="green-1"
  >
    <template v-slot:prepend>
      <q-icon :name="icon" />
    </template>
  </q-input>

  <q-input
    v-else
    bg-color="green-1"
    outlined
    :class="design"
    :label="label"
    :input-class="fontSize"
    v-model="model[id]"
    :readonly="readonly"
    popup-content-class="text-h5"
  >
    <template v-slot:prepend>
      <q-icon :name="icon" />
    </template>
  </q-input>
</template>

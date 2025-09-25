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
    default: "text-h6",
  },

  model: Object,
  id: String,
});

const { model, id, label, design, required } = toRefs(props);
</script>
<template>
  <q-input
    v-if="type == 'date'"
    clearable
    outlined
    :class="design"
    v-model="model[id]"
    mask="####-##-##"
    :label="label"
    :readonly="readonly"
  >
    <template v-slot:append>
      <q-icon name="event" class="cursor-pointer">
        <q-popup-proxy transition-show="scale" transition-hide="scale">
          <q-date :readonly="readonly" v-model="model[id]" mask="YYYY-MM-DD" />
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>

  <q-input
    :type="type"
    v-else-if="required"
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
  >
    <template v-slot:prepend v-if="icon != ''">
      <q-icon :name="icon" />
    </template>
  </q-input>

  <q-input
    v-else
    outlined
    :class="design"
    :label="label"
    :input-class="fontSize"
    v-model="model[id]"
    :readonly="readonly"
    popup-content-class="text-h6"
  >
    <template v-slot:prepend v-if="icon != ''">
      <q-icon :name="icon" />
    </template>
  </q-input>
</template>

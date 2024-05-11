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
    default: "event",
  },
  label: {
    type: String,
    default: "",
  },

  model: Object,
  id: String,
});

const { model, id } = toRefs(props);
</script>

<template>
  <q-input
    bg-color="purple-1"
    color="purple-1"
    input-class="text-h5"
    :class="design"
    filled
    v-model="model[id]"
    mask="date"
    :label="label"
    @update:model-value="action"
    readonly
  >
    <template v-slot:prepend>
      <q-icon :name="icon" class="cursor-pointer">
        <q-popup-proxy cover transition-show="scale" transition-hide="scale">
          <q-date v-model="model[id]">
            <div class="row items-center justify-end">
              <q-btn v-close-popup label="Close" color="primary" flat />
            </div>
          </q-date>
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>

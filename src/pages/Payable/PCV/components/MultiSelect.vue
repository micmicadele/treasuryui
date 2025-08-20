<script setup>
import { toRefs } from "vue";

const props = defineProps({
  optionProps: Object,

  design: {
    type: String,
    default: "col-xs-12 col-md-12 q-px-sm",
  },
  icon: {
    type: String,
    default: "checklist",
  },
  loading: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  fontSize: {
    type: String,
    default: "text-h5",
  },
});

const { label, options, optionClone, optionLabel, optionValue, model, key } =
  toRefs(props.optionProps);

function createValue(val, done) {
  if (val.length > 0) {
    const modelValue = (model.value[key] || []).slice();

    val
      .split(/[,;|]+/)
      .map((v) => v.trim())
      .filter((v) => v.length > 0)
      .forEach((v) => {
        if (!optionClone.value.includes(v)) {
          optionClone.value.push(v);
        }
        if (!modelValue.includes(v)) {
          modelValue.push(v);
        }
      });

    done(null);
    model.value[key] = modelValue;
  }
}

function filterFn(val, update) {
  update(() => {
    const needle = val.toLocaleLowerCase();
    options.value = optionClone.value.filter((v) => {
      if (optionLabel.value && optionLabel.value && typeof v === "object") {
        return v[optionLabel.value]?.toLocaleLowerCase().indexOf(needle) > -1;
      }
      // fallback for string options
      if (typeof v === "string") {
        return v.toLocaleLowerCase().indexOf(needle) > -1;
      }
      return false;
    });
  });
}

const setModel = (val) => {
  model.value[key] = val;
};
</script>
<template>
  <div class="q-pa-md">
    <q-select
      filled
      :label="label"
      use-input
      use-chips
      hide-selected
      :class="design"
      :input-class="fontSize"
      :popup-content-class="fontSize"
      v-model="model[key]"
      multiple
      input-debounce="0"
      @new-value="createValue"
      :options="options"
      @filter="filterFn"
      :loading="loading"
      :readonly="loading || readonly"
      @input-value="setModel"
      v-bind="
        optionLabel && optionValue
          ? { 'option-label': optionLabel, 'option-value': optionValue }
          : {}
      "
    >
      <template v-if="icon != ''" v-slot:prepend>
        <q-icon :name="icon" />
      </template>
      <template v-slot:no-option>
        <q-item>
          <q-item-section class="text-grey"> No results </q-item-section>
        </q-item>
      </template>
    </q-select>
  </div>
</template>

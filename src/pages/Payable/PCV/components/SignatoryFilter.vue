<script setup>
import { toRefs, ref, watch } from "vue";

const position = ref(null);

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
  required: {
    type: Boolean,
    default: true,
  },
  icon: {
    type: String,
    default: "checklist",
  },
  single: {
    type: Boolean,
    default: true,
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

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    options.value = optionClone.value.filter(
      (v) => v[optionLabel.value].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const handleOnChange = (val) => {
  if (!val) return;
  const empid = val.split("|")[1];

  // Find the selected employee by empid
  const selected = optionClone.value.find((item) => item.EmpID == empid);

  if (selected) {
    const posKey = key.value.replace(/by$/, "_pos");
    model.value[posKey] = selected.Positn || "";
  } else {
    // If not found, clear the position
    const posKey = key.value.replace(/by$/, "_pos");
    model.value[posKey] = "";
  }
};

const setModel = (val) => {
  model.value[key] = val;
};
</script>
<template>
  <q-select
    v-if="required"
    filled
    bg-color="green-1"
    :class="design"
    :options="options"
    :label="label"
    use-input
    hide-selected
    :input-class="fontSize"
    :popup-content-class="fontSize"
    fill-input
    input-debounce="0"
    v-model="model[key]"
    :option-label="optionLabel"
    :option-value="optionValue"
    :emit-value="single"
    :map-options="single"
    @update:model-value="(e) => handleOnChange(e)"
    @filter="filterFn"
    @input-value="setModel"
    lazy-rules
    :loading="loading"
    :readonly="loading || readonly"
    :rules="[
      (val) =>
        (val !== null && val !== undefined && val !== '') ||
        `${label} is Required`,
    ]"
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

  <q-select
    v-else
    filled
    bg-color="green-1"
    :class="design"
    :options="options"
    :label="label"
    use-input
    hide-selected
    :input-class="fontSize"
    :popup-content-class="fontSize"
    fill-input
    input-debounce="0"
    v-model="model[key]"
    :option-label="optionLabel"
    :option-value="optionValue"
    :emit-value="single"
    :map-options="single"
    @update:model-value="(e) => handleOnChange(e)"
    @filter="filterFn"
    @input-value="setModel"
    lazy-rules
    :loading="loading"
    :readonly="loading || readonly"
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
</template>

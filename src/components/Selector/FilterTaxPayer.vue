<script setup>
import { libraries } from "src/router/Libraries/libraries.routes";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { toRefs, ref, watch } from "vue";

const libraryStore = useLibrariesStore();
const options = ref([]);
const optionClone = ref([]);
const loading = ref(false);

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
  readonly: {
    type: Boolean,
    default: false,
  },
  fontSize: {
    type: String,
    default: "text-h6",
  },
});
const { label, filter_by, optionLabel, optionValue, model, key } = toRefs(
  props.optionProps
);

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    options.value = optionClone.value.filter(
      (v) => v[optionLabel.value].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const setModel = (val) => {
  model.value[key] = val;
};

// filter component for 16k data fetch
watch(
  () => model.value[key],
  async (newVal) => {
    options.value = [];
    optionClone.value = [];

    if (newVal.length < 4) {
      options.value = [];
      loading.value = true;
    }

    if (newVal.length == 0) {
      loading.value = false;
    }

    if (newVal && newVal.length > 3) {
      const response = await libraryStore.fetchLibrary(
        { search: model.value[key] },
        "tax-payers"
      );
      const { data = [] } = response;
      optionClone.value = options.value = data.tax_payers;

      loading.value = false;
    }
  }
);
</script>
<template>
  <q-select
    dense
    v-if="required"
    outlined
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
    @update:model-value="action"
    @filter="filterFn"
    @input-value="setModel"
    lazy-rules
    :loading="loading"
    :rules="[
      (val) =>
        (val !== null && val !== undefined && val !== '') ||
        `${label} is Required`,
    ]"
    :readonly="readonly"
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-grey"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>

  <q-select
    v-else
    dense
    outlined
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
    @update:model-value="action"
    @filter="filterFn"
    @input-value="setModel"
    lazy-rules
    :loading="loading"
    :readonly="readonly"
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-grey"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>

<script setup>
import { ref, toRefs } from "vue";
import DateRange from "src/components/QForms/DateRange.vue";

const props = defineProps({ branch: Array, filter: Object });
const { branch, filter } = toRefs(props);

const origOption = [...branch.value];
const branches = ref([...branch.value]);

const filterFn = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    branches.value = origOption.filter(
      (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};
</script>

<template>
  <q-card style="min-width: 250px">
    <q-card-section class="q-gutter-sm">
      <q-select
        dense
        outlined
        use-input
        hide-selected
        fill-input
        input-debounce="0"
        clearable
        v-model="filter.brcode"
        :options="branches"
        option-label="label"
        @filter="filterFn"
        option-value="value"
        emit-value
        map-options
        label="Branch"
        :null-value="null"
      />
      <DateRange :dates="filter" />
    </q-card-section>
  </q-card>
</template>

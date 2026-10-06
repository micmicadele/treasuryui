<script setup>
import { ref, toRefs, watch } from "vue";
import DateRange from "src/components/QForms/DateRange.vue";

const props = defineProps({ branch: Array, filter: Object });
const { branch, filter } = toRefs(props);

const search = ref("");
const branches = ref([]);

// DV searches both the branch name and code; AL stores them as label/value.
const filterBranches = () => {
  const needle = search.value.toLocaleLowerCase();
  branches.value = (branch.value ?? []).filter(
    (v) =>
      String(v.label ?? "").toLocaleLowerCase().indexOf(needle) > -1 ||
      String(v.value ?? "").toLocaleLowerCase().indexOf(needle) > -1
  );
};

watch(branch, filterBranches, { immediate: true, deep: true });

const filterFn = (val, update) => {
  update(() => {
    search.value = val ?? "";
    filterBranches();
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

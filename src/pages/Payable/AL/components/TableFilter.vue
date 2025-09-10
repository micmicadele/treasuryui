<script setup>
import { toRefs } from "vue";
import DateRange from "src/components/QForms/DateRange.vue";

const props = defineProps({ branch: Array, filter: Object });
const { branch, filter } = toRefs(props);
</script>

<template>
  <q-card style="min-width: 250px">
    <q-card-section class="q-gutter-sm">
      <q-select
        dense
        outlined
        clearable
        v-model="filter.brcode"
        :options="branch"
        option-label="label"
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

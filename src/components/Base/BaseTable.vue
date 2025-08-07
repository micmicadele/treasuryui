<script setup>
import { ref } from "vue";

defineProps({
  rows: { type: Array, required: true },
  columns: { type: Object, required: true },
  loading: { type: Boolean, default: false },
  hideBottom: { type: Boolean, default: false },
  flat: { type: Boolean, default: false },
  bordered: { type: Boolean, default: false },
});

const statusMap = {
  active: { label: "Active", color: "green" },
  inactive: { label: "Inactive", color: "red" },

  0: { label: "Pending", color: "orange" },
  1: { label: "Done", color: "green" },
  2: { label: "Cancelled", color: "red" },
};

const filter = ref("");
</script>
<template>
  <q-table
    :flat="flat"
    :dense="$q.screen.lt.md"
    :rows="rows"
    :columns="columns"
    row-key="name"
    :filter="filter"
    :loading="loading"
    :rows-per-page-options="[10, 20, 30, 40, 50]"
    no-data-label="No Records available."
    :hideBottom="hideBottom"
    :pagination="hideBottom ? { rowsPerPage: 0 } : { rowsPerPage: 10 }"
  >
    <template v-slot:top>
      <slot name="top" />
      <q-space />
      <q-input
        borderless
        dense
        debounce="300"
        v-model="filter"
        placeholder="Search"
      >
        <template v-slot:append>
          <q-icon name="search" />
        </template>
      </q-input>
    </template>
    <template v-slot:body-cell-status="props">
      <q-td>
        <q-chip
          size="sm"
          rounded
          :color="statusMap[props.row.status]?.color || 'grey'"
          :label="statusMap[props.row.status]?.label || props.row.status"
          text-color="white"
        />
      </q-td>
    </template>
    <template v-slot:body-cell-action="props">
      <q-td>
        <slot name="action" :row="props.row" />
      </q-td>
    </template>
  </q-table>
</template>

<script setup>
import { ref, toRefs } from 'vue'

const props = defineProps({
  rows: { type: Array, required: true },
  columns: { type: Object, required: true },
  loading: { type: Boolean, default: false },
  selected: { type: Object },
  rowKey: { type: String, default: 'name' },
})

const { selected } = toRefs(props)
const filter = ref('')
</script>
<template>
  <q-table
    :dense="$q.screen.lt.md"
    :rows="rows"
    :columns="columns"
    :row-key="rowKey"
    :filter="filter"
    :loading="loading"
    selection="multiple"
    v-model:selected="selected['data']"
    no-data-label="No Records available."
    hide-bottom
    :pagination="{ rowsPerPage: 0 }"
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
    <template v-slot:header-selection="scope">
      <q-toggle v-model="scope.selected" />
    </template>
    <template v-slot:body-selection="scope">
      <q-toggle v-model="scope.selected" />
    </template>
    <template v-slot:body-cell-action="props">
      <q-td>
        <slot name="action" :row="props.row" />
      </q-td>
    </template>
  </q-table>
</template>

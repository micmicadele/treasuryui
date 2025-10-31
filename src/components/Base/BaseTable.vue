<script setup>
import { useSlots, ref } from "vue";

const slots = useSlots();
const hasBodySlot = !!slots.body;

defineProps({
  rows: { type: Array, required: true },
  columns: { type: Object, required: true },
  loading: { type: Boolean, default: false },
  hideBottom: { type: Boolean, default: false },
  flat: { type: Boolean, default: false },
  bordered: { type: Boolean, default: false },
  hasFilter: { type: Boolean, default: true },
});

const statusMap = {
  active: { label: "Active", color: "green" },
  inactive: { label: "Inactive", color: "red" },

  0: { label: "Pending", color: "orange" },
  1: { label: "Done", color: "green" },
  2: { label: "Cancelled", color: "red" },

  released: { label: "Released", color: "green-6" },
  cleared: { label: "Cleared", color: "green-3" },
  cancelled: { label: "Cancelled", color: "red" },
  pending: { label: "Pending", color: "orange-6" },
};

const filter = ref("");
</script>
<template>
  <q-table
    :bordered="bordered"
    :flat="flat"
    :dense="$q.screen.lt.md"
    :rows="rows"
    :columns="columns"
    :filter="filter"
    :loading="loading"
    :rows-per-page-options="[10, 20, 30, 40, 50]"
    no-data-label="No Records available."
    :hideBottom="hideBottom"
    :pagination="hideBottom ? { rowsPerPage: 0 } : { rowsPerPage: 10 }"
  >
    <template v-slot:top>
      <slot name="top" />
      <template v-if="hasFilter">
        <q-space />
        <q-input
          outlined
          dense
          class="q-mr-sm"
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>
      <slot name="filter" />
    </template>
    <template v-slot:body-cell="props">
      <slot v-if="hasBodySlot" name="body" :cell="props" />
      <q-td
        v-else
        :props="props"
        :class="{ 'bg-green-2': props.row.newRecord }"
      >
        {{ props.value }}
      </q-td>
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

    <!-- For In-Transit Funds Received -->
    <template v-slot:body-cell-intransitFundsReceived="props">
      <q-td style="cursor: pointer">
        <slot name="intransitFundsReceived" :row="props.row" />
      </q-td>
    </template>

    <template v-slot:body-cell-disbursement="props">
      <q-td>
        <slot name="disbursement" :row="props.row" />
      </q-td>
    </template>

    <template v-slot:body-cell-BankBalance="props">
      <q-td>
        <slot name="BankBalance" :row="props.row" />
      </q-td>
    </template>

    <template v-slot:body-cell-intransitFunds="props">
      <q-td style="cursor: pointer">
        <slot name="intransitFunds" :row="props.row" />
      </q-td>
    </template>

    <template v-slot:body-cell-TotalReleasedCheck="props">
      <q-td style="cursor: pointer">
        <slot name="TotalReleasedCheck" :row="props.row" />
      </q-td>
    </template>

    <template v-slot:body-cell-action="props">
      <q-td>
        <slot name="action" :row="props.row" />
      </q-td>
    </template>
    <template v-slot:bottom-row>
      <slot name="bottom" />
    </template>
  </q-table>
</template>

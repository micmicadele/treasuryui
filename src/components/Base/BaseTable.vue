<script setup>
import { useSlots, ref, computed } from "vue";

const slots = useSlots();
const hasBodySlot = !!slots.body;

const props = defineProps({
  rows: { type: Array, required: true },
  columns: { type: Object, required: true },
  loading: { type: Boolean, default: false },
  hideBottom: { type: Boolean, default: false },
  flat: { type: Boolean, default: false },
  bordered: { type: Boolean, default: false },
  hasFilter: { type: Boolean, default: true },
  stickyHeader: { type: Boolean, default: false },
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

// Compute table class based on stickyHeader prop
const tableClass = computed(() =>
  props.stickyHeader ? "my-sticky-header-column-table" : ""
);
</script>
<template>
  <q-table
    :class="tableClass"
    :bordered="bordered"
    :flat="flat"
    :dense="$q.screen.lt.md"
    :rows="rows"
    :columns="columns"
    :filter="filter"
    :loading="loading"
    :rows-per-page-options="[10, 20, 30, 40, 50]"
    no-data-label="Try using filter on the right side of `Search`"
    :hideBottom="hideBottom"
    :pagination="hideBottom ? { rowsPerPage: 0 } : { rowsPerPage: 10 }"
  >
    <template v-slot:top>
      <slot name="top" />
      <template v-if="hasFilter">
        <q-space />
        <q-input
          dense
          outlined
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
    <template v-slot:body-cell-TotalForReleaseCheck="props">
      <q-td style="cursor: pointer">
        <slot name="TotalForReleaseCheck" :row="props.row" />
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

    <template v-slot:body-cell-posted="props">
      <q-td :props="props">
        <slot name="posted" :row="props.row" :props="props">
          {{ props.value }}
        </slot>
      </q-td>
    </template>

    <template v-slot:body-cell-particulars="props">
      <q-td :props="props">
        <slot name="particulars" :row="props.row" :props="props">
          {{ props.value }}
        </slot>
      </q-td>
    </template>

    <!-- <template v-slot:body-cell-particulars="props">
      <q-td>
        <slot name="body-cell-particulars" v-bind="props" />
      </q-td>
    </template> -->

    <template v-slot:bottom-row>
      <slot name="bottom" />
    </template>
  </q-table>
</template>

<style lang="sass">
.my-sticky-header-column-table
  /* height or max-height is important */
  height: 600px

  /* specifying max-width so the example can
    highlight the sticky column on any browser window */
  max-width: 100%

  td:first-child
    /* bg color is important for td; just specify one */
    background-color: #26666E
    color: white

  tr th
    position: sticky
    /* higher than z-index for td below */
    z-index: 2
    /* bg color is important; just specify one */
    background: white

  /* this will be the loading indicator */
  thead tr:last-child th
    /* height of all previous header rows */
    top: 48px
    /* highest z-index */
    z-index: 3
  thead tr:first-child th
    top: 0
    z-index: 1
  tr:first-child th:first-child
    /* highest z-index */
    z-index: 3

  td:first-child
    z-index: 1

  td:first-child, th:first-child
    position: sticky
    left: 0

  /* prevent scrolling behind sticky top row on focus */
  tbody
    /* height of all previous header rows */
    scroll-margin-top: 48px
</style>

<script setup>
import { toRefs, ref, computed } from "vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  dialog: Object,
  checks: {
    type: Array,
    default: () => [],
  },
});

const { dialog } = toRefs(props);
const searchQuery = ref("");
const rowsPerPage = 10;
const currentPage = ref(1);

const filteredChecks = computed(() => {
  const term = searchQuery.value.toLowerCase().trim();

  let result = props.checks;

  if (term) {
    result = result.filter(
      (check) =>
        (check.ChkNum &&
          check.ChkNum.toString().toLowerCase().includes(term)) ||
        (check.BankName && check.BankName.toLowerCase().includes(term))
    );
  }

  return result;
});

const paginatedChecks = computed(() => {
  const start = (currentPage.value - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  return filteredChecks.value.slice(start, end);
});

const totalPages = computed(() =>
  Math.ceil(filteredChecks.value.length / rowsPerPage)
);
</script>

<template>
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer class="q-pa-none" style="width: 90vw; max-width: 1200px">
      <!-- Header -->
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <span
            class="q-ml-sm text-h6 text-primary bg-white px-6 py-3 rounded shadow"
          >
            {{ dialog.title }}
          </span>
        </div>
      </q-card-section>
      <q-separator />
      <!-- Search Input -->
      <q-card-section class="q-pa-md">
        <q-input
          v-model="searchQuery"
          outlined
          dense
          debounce="300"
          placeholder="Search check number or bank name..."
          clearable
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
      </q-card-section>

      <!-- Table Section -->
      <q-card-section class="q-pa-none">
        <q-markup-table
          flat
          bordered
          separator="horizontal"
          class="rounded-b-xl text-sm"
        >
          <thead class="bg-grey-3 text-weight-bold">
            <tr>
              <th class="text-center">CHECK NUMBER</th>
              <th class="text-center">BANK ACCOUNT</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(check, index) in paginatedChecks"
              :key="index"
              class="hover:bg-grey-2 transition-all"
            >
              <td class="text-center">{{ check.ChkNum }}</td>
              <td class="text-center">{{ check.BankName }}</td>
            </tr>
            <tr v-if="!paginatedChecks || paginatedChecks.length === 0">
              <td colspan="2" class="text-center text-grey q-pa-md">
                No checks found.
              </td>
            </tr>
          </tbody>
        </q-markup-table>

        <!-- ⚡ Pagination Controls -->
        <div class="row justify-between items-center q-pa-sm">
          <div class="text-caption text-grey">
            Showing page {{ currentPage }} of {{ totalPages }} ({{
              filteredChecks.length
            }}
            total checks)
          </div>
          <q-pagination
            v-model="currentPage"
            :max="totalPages"
            max-pages="8"
            boundary-numbers
            direction-links
            color="primary"
            size="sm"
          />
        </div>
      </q-card-section>

      <!-- Footer -->
      <q-card-actions align="right" class="q-pa-sm">
        <q-btn dense flat label="Cancel" color="negative" v-close-popup />
        <q-btn label="Proceed" color="primary" @click="dialog.action" />
      </q-card-actions>
    </CardContainer>
  </q-dialog>
</template>

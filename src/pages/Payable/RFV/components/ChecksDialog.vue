<script setup>
import { toRefs } from "vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  dialog: Object,
  checks: {
    type: Array,
    default: () => [],
  },
});

const { dialog } = toRefs(props);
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

      <!-- Table Section (no scroll, wider layout) -->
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
              v-for="(check, index) in checks"
              :key="index"
              class="hover:bg-grey-2 transition-all"
            >
              <td class="text-center">{{ check.ChkNum }}</td>
              <td class="text-center">{{ check.BankName }}</td>
            </tr>
            <tr v-if="!checks || checks.length === 0">
              <td colspan="2" class="text-center text-grey q-pa-md">
                No checks found.
              </td>
            </tr>
          </tbody>
        </q-markup-table>
      </q-card-section>

      <!-- Footer -->
      <q-card-actions align="right" class="q-pa-sm">
        <q-btn dense flat label="Cancel" color="negative" v-close-popup />
        <q-btn dense flat label="Okay" color="primary" @click="dialog.action" />
      </q-card-actions>
    </CardContainer>
  </q-dialog>
</template>

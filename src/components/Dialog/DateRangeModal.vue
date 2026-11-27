<script setup>
import { ref, toRefs } from "vue";
import { date } from "quasar";

const props = defineProps({
  dialogData: Object,
});

const { dialogData } = toRefs(props);

// Get first day of current month and last day of current month
const getDefaultDateRange = () => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    dateFrom: date.formatDate(firstDay, "YYYY-MM-DD"),
    dateTo: date.formatDate(lastDay, "YYYY-MM-DD"),
  };
};

const { dateFrom: defaultFrom, dateTo: defaultTo } = getDefaultDateRange();
const dateFrom = ref(defaultFrom);
const dateTo = ref(defaultTo);

const handleApply = () => {
  console.log("✅ Apply button clicked");
  console.log("Selected dates:", { dateFrom: dateFrom.value, dateTo: dateTo.value });
  if (dialogData.value.applyAction) {
    console.log("🔄 Calling applyAction callback");
    dialogData.value.applyAction({
      dateFrom: dateFrom.value,
      dateTo: dateTo.value,
    });
    // Close dialog after action
    setTimeout(() => {
      dialogData.value.show = false;
    }, 100);
  } else {
    console.warn("⚠️ applyAction callback not found in dialog");
  }
};

const handleCancel = () => {
  console.log("❌ Cancel button clicked");
  if (dialogData.value.cancelAction) {
    dialogData.value.cancelAction();
  }
  // Close dialog
  dialogData.value.show = false;
};
</script>

<template>
  <q-dialog v-model="dialogData.show" square persistent>
    <q-card style="min-width: 400px">
      <q-card-section class="row items-center">
        <q-avatar
          icon="date_range"
          color="primary"
          text-color="white"
        />
        <div class="q-ml-sm text-h6">{{ dialogData.title || "Filter by Date Range" }}</div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="q-mb-md">
          <label class="text-subtitle2 q-mb-sm block">From Date</label>
          <q-input
            v-model="dateFrom"
            type="date"
            outlined
            dense
          />
        </div>

        <div class="q-mb-md">
          <label class="text-subtitle2 q-mb-sm block">To Date</label>
          <q-input
            v-model="dateTo"
            type="date"
            outlined
            dense
          />
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="Cancel"
          color="red"
          @click="handleCancel"
        />

        <q-btn
          dense
          flat
          label="Apply"
          color="primary"
          @click="handleApply"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

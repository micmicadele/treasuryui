<script setup>
import { formatData } from "src/hooks/DataFormatter";

const { ParseCurrency } = formatData();
defineProps({
  label: {
    type: [String, Number],
    required: true,
  },
  color: { type: String, default: "primary" },
  textColor: { type: String, default: "white" },
  isNumber: { type: Boolean, default: true },
  action: { type: Function, default: null },
});
</script>
<template>
  <q-chip
    :color="color"
    :text-color="textColor"
    style="min-width: 100%"
    :clickable="true"
    :onClick="action"
  >
    {{ isNumber ? ParseCurrency(label) : label }}
  </q-chip>
</template>

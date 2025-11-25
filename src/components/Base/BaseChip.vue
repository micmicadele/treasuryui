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
  counter: { type: [String, Number], default: 0 },
});
</script>
<template>
  <q-chip
    :color="color"
    :text-color="textColor"
    style="min-width: 100%"
    :clickable="true"
    :onClick="action"
    :counter="counter"
  >
    <q-badge v-if="counter != 0" color="red" floating :label="counter" />

    {{ isNumber ? ParseCurrency(label) : label }}
  </q-chip>
</template>

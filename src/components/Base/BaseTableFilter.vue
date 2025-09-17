<script setup>
defineProps({
  color: { type: String, default: "primary" },
  anchor: { type: String, default: "bottom right" },
  self: { type: String, default: "top right" },
});
</script>

<template>
  <q-btn outline icon="filter_list" class="q-pa-sm" :color="color">
    <q-menu :anchor="anchor" :self="self">
      <slot />
    </q-menu>
    Filter
    <q-tooltip> Filter Records </q-tooltip>
  </q-btn>
</template>

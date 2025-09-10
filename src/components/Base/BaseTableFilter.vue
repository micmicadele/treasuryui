<script setup>
defineProps({
  color: { type: String, default: "primary" },
  anchor: { type: String, default: "bottom right" },
  self: { type: String, default: "top right" },
});
</script>

<template>
  <q-btn round dense flat icon="filter_list" :color="color">
    <q-menu :anchor="anchor" :self="self">
      <slot />
    </q-menu>
    <q-tooltip> Filter Records </q-tooltip>
  </q-btn>
</template>

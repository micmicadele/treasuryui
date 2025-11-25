<script setup>
defineProps({
  design: {
    default: "bg-primary text-white row items-center justify-between",
    type: String,
  },
});
</script>
<template>
  <q-card>
    <q-card-section :class="design">
      <slot name="header" />
    </q-card-section>
    <q-separator />
    <q-card-section>
      <slot name="body" />
    </q-card-section>
    <q-card-actions align="right">
      <slot name="action" />
    </q-card-actions>
  </q-card>
</template>

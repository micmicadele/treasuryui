<script setup>
defineProps({
  title: {
    type: String,
    default: "",
  },
});
</script>
<template>
  <q-card class="my-card pb-sm q-mb-lg">
    <q-card-section>
      <p class="text-subtitle2 q-pt-sm">{{ title }}</p>
      <slot />
    </q-card-section>
  </q-card>
</template>

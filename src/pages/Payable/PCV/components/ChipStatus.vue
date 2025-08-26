<script setup>
defineProps({ status: String });
</script>

<template>
  <q-chip color="grey" size="12px" text-color="white" v-show="status == `1`">
    Pending
  </q-chip>

  <q-chip color="green" size="12px" text-color="white" v-show="status == `2`">
    Posted
  </q-chip>

  <q-chip color="red" size="12px" text-color="white" v-show="status == `3`">
    Cancelled
  </q-chip>
</template>

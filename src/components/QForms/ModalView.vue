<script setup>
import { toRefs } from "vue";

const props = defineProps({
  modalData: Object,
});
const { modalData } = toRefs(props);
</script>
<template>
  <q-dialog v-model="modalData.show" persistent full-width full-height>
    <q-card>
      <q-card-section style="background-color: #7b1fa2">
        <slot name="head" />
      </q-card-section>

      <q-separator />

      <q-card-section class="scroll">
        <slot name="body" />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

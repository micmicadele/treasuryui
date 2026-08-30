<script setup>
import { toRefs } from "vue";

const props = defineProps({
  modalData: Object,
  fullWidth: { type: Boolean, default: true },
  fullHeight: { type: Boolean, default: true },
  persistent: { type: Boolean, default: true },
});
const { modalData } = toRefs(props);
</script>
<template>
  <q-dialog
    v-model="modalData.show"
    :persistent="persistent"
    :full-width="fullWidth"
    :full-height="fullHeight"
  >
    <q-card :style="fullWidth ? '' : 'width: 700px; max-width: 80vw'">
      <q-card-section class="bg-primary">
        <slot name="head" />
      </q-card-section>

      <q-separator />

      <q-card-section class="scroll">
        <slot name="body" />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { dialogInitialValue } from "src/constants/dialogDefaults";
import { computed, toRefs } from "vue";

const props = defineProps({
  dialogData: Object,
});

const { dialogData } = toRefs(props);

const dialog = computed(() => ({
  ...dialogInitialValue,
  ...dialogData.value,
}));
</script>
<template>
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 700px; max-width: 80vw">
      <q-card-section>
        <div class="text-subtitle1">{{ dialog.title }}</div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <slot />
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          :label="dialog.closeLabel ?? 'Close'"
          color="red"
          v-close-popup
          @click="dialog.cancel"
        />

        <q-btn
          v-if="dialog.showConfirm"
          dense
          flat
          :label="dialog.confirmLabel ?? 'Confirm'"
          color="primary"
          @click="dialog.action"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

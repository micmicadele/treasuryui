<script setup>
import { computed } from "vue";
import { useDialogPluginComponent } from "quasar";

const props = defineProps({
  message: { type: String, required: true },
  buttonLabel: { type: String, default: "Close" },
});
defineEmits([...useDialogPluginComponent.emits]);
const { dialogRef, onDialogHide, onDialogOK } = useDialogPluginComponent();
const printedCheck = computed(() => /check.*already.*printed/i.test(props.message));
const description = computed(() => printedCheck.value
  ? "The linked RFV’s check has already been printed. Editing is unavailable for this record."
  : props.message);
</script>

<template>
  <q-dialog ref="dialogRef" persistent @hide="onDialogHide">
    <q-card class="edit-unavailable" role="alertdialog" aria-labelledby="edit-unavailable-title" aria-describedby="edit-unavailable-description">
      <q-card-section class="edit-unavailable__content">
        <h2 id="edit-unavailable-title">Editing unavailable</h2>
        <p id="edit-unavailable-description">{{ description }}</p>
      </q-card-section>
      <q-card-actions class="edit-unavailable__actions" align="right">
        <q-btn unelevated no-caps autofocus color="primary" :label="buttonLabel" class="edit-unavailable__button" @click="onDialogOK()" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.edit-unavailable {
  width: 380px;
  max-width: calc(100vw - 32px);
  border-radius: 10px;
}
.edit-unavailable__content { padding: 22px 24px 12px; }
h2 { margin: 0 0 10px; font-size: 18px; line-height: 1.4; font-weight: 600; }
p { margin: 0; font-size: 14px; line-height: 1.6; color: #59656d; overflow-wrap: anywhere; }
.edit-unavailable__actions { padding: 8px 24px 20px; }
.edit-unavailable__button { min-width: 72px; border-radius: 6px; }
</style>

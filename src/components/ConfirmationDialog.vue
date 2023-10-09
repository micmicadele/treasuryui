<script setup>
import { toRefs } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
console.log(dialog.value);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar :icon="dialog.icon" color="primary" text-color="white" />
        <span class="q-ml-sm">{{ dialog.title }}</span>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="No"
          color="red"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
        <q-btn
          dense
          flat
          label="Yes"
          color="primary"
          @click="dialog.action"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

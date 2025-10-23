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
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" square persistent>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar
          :icon="dialog.icon"
          :color="dialog.color"
          text-color="white"
        />
        <span class="q-ml-sm" v-html="dialog.title"></span>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          :label="dialog.closeLabel || 'Close'"
          color="red"
          v-close-popup
          @click="dialog.cancel"
        />

        <q-btn
          dense
          flat
          :label="dialog.confirmLabel || 'Yes'"
          color="primary"
          @click="dialog.action"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

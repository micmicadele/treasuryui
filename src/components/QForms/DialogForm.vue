<script setup>
import { toRefs } from "vue";

const props = defineProps({
  dialogData: Object,

  fullWidth: {
    type: Boolean,
    default: false,
  },
  fullHeight: {
    type: Boolean,
    default: false,
  },
  confirmLabel: {
    type: String,
    default: "Yes",
  },
  closeLabel: {
    type: String,
    default: "No",
  },
  showHeader: {
    type: Boolean,
    default: true,
  },
});

const { dialogData } = toRefs(props);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog
    v-model="dialogData.show"
    :fullWidth="fullWidth"
    :fullHeight="fullHeight"
    persistent
  >
    <q-card>
      <q-card-section class="row items-center" v-show="showHeader">
        <q-avatar :icon="dialogData.icon" color="accent" text-color="white" />
        <span class="q-ml-sm">{{ dialogData.title }}</span>
      </q-card-section>

      <!--
      <q-card-section v-show="!showHeader">
        <slot />
      </q-card-section> -->

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          :label="closeLabel"
          color="red"
          v-close-popup
          @click="() => (dialogData.show = !dialogData.show)"
        />
        <q-btn
          dense
          flat
          :label="confirmLabel"
          color="secondary"
          type="submit"
          @click="dialogData.action"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

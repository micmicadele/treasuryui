<script setup>
import { toRefs } from "vue";

const props = defineProps({
  header: Object,
  modal: Object,
});
const { header, modal } = toRefs(props);
</script>

<template>
  <div class="row">
    <span
      class="text-h4 text-white text-weight-bold q-pa-xs col-md-11"
      align="center"
    >
      {{ header.title }}
    </span>
    <span class="col-md-1" align="right">
      <q-btn
        dense
        rounded
        color="red"
        icon="close"
        @click="() => (modal.show = !modal.show)"
      />
    </span>
  </div>
  <div class="text-body1 text-white">{{ header.account }}</div>
  <div class="text-h6 text-white">
    {{ header.total }}
  </div>
</template>

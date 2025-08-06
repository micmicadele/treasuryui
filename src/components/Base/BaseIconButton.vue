<script setup>
defineProps({
  icon: { type: String, required: true },
  tooltip: { type: String, default: "" },
  label: { type: String, default: "" },
  color: { type: String, default: "primary" },
  size: { type: String, default: "md" },
  dense: { type: Boolean, default: true },
  round: { type: Boolean, default: true },
  flat: { type: Boolean, default: true },
  disable: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  align: { type: String, default: "center" },
  onClick: { type: Function, default: () => {} },
});
</script>

<template>
  <q-btn
    :label="label"
    :disable="disable"
    :loading="loading"
    :icon="icon"
    :color="color"
    :size="size"
    :dense="dense"
    :round="round"
    :flat="flat"
    :align="align"
    @click="() => onClick()"
  >
    <q-tooltip
      v-if="tooltip"
      content-class="bg-grey-9 text-white"
      :offset="[5, 5]"
    >
      {{ tooltip }}
    </q-tooltip>
  </q-btn>
</template>

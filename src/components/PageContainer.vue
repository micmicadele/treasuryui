<script setup>
import PageTitle from "./PageTitle.vue";
import PageWrapper from "./PageWrapper.vue";

defineProps({
  redirectPage: {
    type: Function,
    required: false,
  },
});
</script>

<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        v-if="redirectPage"
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="redirectPage"
      />
      <PageTitle />
    </div>

    <slot />
  </PageWrapper>
</template>

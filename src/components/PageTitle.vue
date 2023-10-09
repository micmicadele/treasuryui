<script setup>
import { useRoute } from "vue-router";

const routerInfo = useRoute();
const routerMeta = routerInfo.meta;
</script>

<template>
  <h5 class="text-h5 text-weight-bolder">{{ routerMeta.title }}</h5>
</template>

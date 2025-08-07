<script setup>
defineProps({ isSubmitting: Boolean });
</script>

<template>
  <transition name="fade">
    <div
      v-if="isSubmitting"
      class="full-page-loading"
      role="alert"
      aria-live="assertive"
    >
      <q-inner-loading showing color="white" class="full-page-loading-content">
        <div class="spinner-container">
          <q-spinner size="50px" color="white" />
          <div class="loading-text">Please wait...</div>
        </div>
      </q-inner-loading>
    </div>
  </transition>
</template>

<style scoped>
.full-page-loading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.full-page-loading-content {
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.loading-text {
  font-size: 1.2rem;
  color: white;
  font-weight: 500;
}

/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

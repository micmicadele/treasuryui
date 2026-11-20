<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import WorkingPaperPage from "./Forms/WorkingPaperPage.vue";
import ForwardedBalancePage from "./Forms/ForwardedBalancePage.vue";
import OutstandingBalancePage from "./Forms/OutstandingBalancePage.vue";
import { ref } from "vue";

const tab = ref("working-paper");
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="balance-container">
        <q-tabs
          v-model="tab"
          dense
          align="left"
          active-color="primary"
          indicator-color="primary"
          class="balance-tabs"
          narrow-indicator
          no-caps
        >
          <q-tab
            name="forwarded"
            label="Forwarded Balance"
            icon="account_balance"
          />

          <q-tab
            name="outstanding"
            label="Outstanding Balance"
            icon="pending_actions"
          />

          <q-tab
            name="working-paper"
            label="Working Paper"
            icon="description"
          />
        </q-tabs>

        <q-separator />

        <q-tab-panels v-model="tab" animated class="balance-panels">
          <q-tab-panel name="forwarded">
            <ForwardedBalancePage />
          </q-tab-panel>

          <q-tab-panel name="outstanding">
            <OutstandingBalancePage />
          </q-tab-panel>

          <q-tab-panel name="working-paper">
            <WorkingPaperPage />
          </q-tab-panel>
        </q-tab-panels>
      </div>
    </CardContainer>
  </PageWrapper>
</template>

<style scoped>
.balance-container {
  width: 100%;
  min-width: 0;
}

.balance-tabs {
  min-height: 52px;
}

.balance-tabs :deep(.q-tab) {
  min-height: 52px;
  padding: 0 20px;
  font-weight: 500;
  letter-spacing: 0;
}

.balance-panels {
  background: transparent;
  min-height: 300px;
}

.balance-panels :deep(.q-tab-panel) {
  padding: 24px;
}

/* Responsive layout */
@media (max-width: 600px) {
  .balance-tabs {
    min-height: 48px;
  }

  .balance-tabs :deep(.q-tab) {
    min-height: 48px;
    padding: 0 8px;
    font-size: 11px;
  }

  .balance-tabs :deep(.q-tab__label) {
    white-space: normal;
    text-align: center;
    line-height: 1.2;
  }

  .balance-tabs :deep(.q-tab__content) {
    gap: 4px;
  }

  .balance-tabs :deep(.q-icon) {
    font-size: 18px;
  }

  .balance-panels :deep(.q-tab-panel) {
    padding: 16px 12px;
  }
}
</style>

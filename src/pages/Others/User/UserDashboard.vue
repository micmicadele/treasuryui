<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useNotify } from "src/hooks/useNotify";
import { useMenuStore } from "src/stores/auth-user/menu-store";
import { user_column } from "./constants/column";
import { onMounted, ref } from "vue";
import { redirect } from "./constants/menu-routes";

const rows = ref([]);
const { getDashboard } = useMenuStore();
const { pageLoading } = useNotify();
const { add_page, edit_page } = redirect();

onMounted(async () => {
  pageLoading(true);
  rows.value = await getDashboard();
  pageLoading(false);
});
</script>

<template>
  <PageContainer>
    <BaseTable :rows="rows" :columns="user_column">
      <template #top>
        <BaseButton icon="add" tooltip="Add" @click="add_page" />
      </template>
      <template #action="{ row }">
        <BaseButton
          color="black"
          icon="visibility"
          tooltip="View"
          @click="edit_page(row.EmpId)"
        />
      </template>
    </BaseTable>
  </PageContainer>
</template>

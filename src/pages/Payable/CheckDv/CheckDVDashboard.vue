<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import PageContainer from "src/components/PageContainer.vue";
import TableAction from "./components/TableAction.vue";
import moment from "moment/moment";
import { onMounted, watchEffect } from "vue";
import { useAction } from "./composables/useAction";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { useNotify } from "src/hooks/useNotify";
import { dashboard_column } from "./constants/columns";
import { getYears } from "src/hooks/useDateFormat";
import { redirect } from "./constants/route-names";
import { useInitialData } from "./composables/useInitilData";
import TableHeader from "./components/TableHeader.vue";
import TransmitDialog from "./components/TransmitDialog.vue";

const { branch, rows, select, year, tablerow, checklist } = useInitialData();

const { handleForRelease } = useAction();
const { getDashboard, getTransmital } = useCheckDVStore();
const { getBranches } = useLibraryStore();
const { pageLoading } = useNotify();
const { add_page } = redirect();

const handleClearTransit = () => {
  checklist.value = [];
};

const handleGetTransit = async () => {
  checklist.value = await getTransmital();
};

onMounted(async () => {
  pageLoading(true);
  // const curryear = getYears();
  // year.value = curryear.map((year) => {
  //   return { year: year.toString() };
  // });
  const branches = await getBranches();
  branch.value.push({ BrCode: "1234", BrLoc: "All Branches" });
  branch.value.push(...branches);
  // select.year = moment().year();
  pageLoading(false);
});

watchEffect(async () => {
  if (
    select.datefrom &&
    select.dateto &&
    select.brcode &&
    typeof select.status == "number"
  ) {
    pageLoading(true);
    rows.value = await getDashboard(select);
    tablerow.value = rows.value.filter(
      (row) => row.CheckStatus == select.status
    );
    pageLoading(false);
  }
});
</script>

<template>
  <PageContainer>
    <BaseTable :rows="tablerow" :columns="dashboard_column">
      <template #top>
        <BaseButton
          push
          :flat="false"
          :dense="false"
          label="New"
          icon="add"
          @click="add_page"
        />
        <q-btn-group push class="q-mx-sm">
          <BaseButton
            push
            :flat="false"
            :dense="false"
            color="white"
            text-color="black"
            label="Transit DV"
            icon="directions"
            @click="handleGetTransit"
          />
          <BaseButton
            push
            :flat="false"
            :dense="false"
            color="white"
            text-color="black"
            label="For Release"
            icon="send"
            @click="handleForRelease"
          />
        </q-btn-group>
      </template>
      <template #filter>
        <BaseTableFilter>
          <TableHeader :formdata="select" :years="year" :branches="branch" />
        </BaseTableFilter>
      </template>
      <template #action="{ row }">
        <TableAction :row="row" />
      </template>
    </BaseTable>
  </PageContainer>

  <TransmitDialog :row="checklist" @close="handleClearTransit" />
</template>

<script setup>
import { onMounted, ref, reactive } from "vue";

import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import BaseButton from "src/components/Base/BaseButton.vue";
import TableFilter from "../AL/components/TableFilter.vue";
import SelectDialog from "./components/SelectDialog.vue";

import { jv_dashboardcolumns } from "./constants/jv-column";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/jv-route-names";

import { useJVStore } from "src/stores/Payables/JV/jv-store";
import useAuthStore from "src/stores/auth-user/auth-store";

const jvRows = ref([]);
const branches = ref([]);
const dumpBr = ref([]);
const empid = ref(null);
const filter = ref("");

const { success, danger, pageLoading, truncateData, copyText } = useNotify();

const { jv_edit_page, jv_add_page } = redirect();

const authStore = useAuthStore();
const jvStore = useJVStore();

const { fetchAlljvData } = jvStore;

const dialog = reactive({
  show: false,
  title: "Select Branch",
  branch_selection: true,
  action: null,
  selected: null,
  uid: null,
});

const getBranches = async () => {
  const currentUser = await authStore.getSessionStorage();

  empid.value = currentUser.EmpId;

  branches.value = dumpBr.value = await authStore.fetchBranchAccess();
};

const handleAction = () => {
  dialog.show = true;

  dialog.action = () => {
    const br_details = branches.value.find(
      (br) => br.value === dialog.selected
    );

    if (!br_details) {
      danger("Please select a branch.");
      return;
    }

    jv_add_page({
      jvnum: dialog.jvNo || "",
      brcode: br_details.value,
    });

    dialog.show = false;
  };
};

const getJvData = async () => {
  pageLoading(true);

  try {
    const data = await fetchAlljvData();

    jvRows.value = data;
  } catch (error) {
    console.log(error);

    danger("Failed to fetch Journal Voucher data!");
  } finally {
    pageLoading(false);
  }
};

onMounted(async () => {
  await getBranches();

  await getJvData();
});
</script>

<template>
  <PageContainer>
    <BaseTable :columns="jv_dashboardcolumns" :rows="jvRows">
      <template v-slot:top>
        <q-btn
          push
          label="New"
          icon="add"
          color="primary"
          @click="handleAction"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New JV
          </q-tooltip>
        </q-btn>
      </template>

      <template #filter>
        <BaseTableFilter>
          <TableFilter :filter="filter" />
        </BaseTableFilter>
      </template>

      <template v-slot:body-cell-posted="props">
        <q-td :props="props" class="text-center">
          <q-chip
            dense
            size="12px"
            :color="Number(props.row.posted) === 1 ? 'green' : 'grey'"
            text-color="white"
            class="text-uppercase q-px-sm q-py-xs"
          >
            {{ Number(props.row.posted) === 1 ? "Posted" : "Pending" }}
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-particulars="props">
        <q-td :props="props">
          <q-btn
            v-if="props.row.particulars"
            dense
            round
            flat
            icon="content_copy"
            @click="copyText(props.row.particulars)"
          />

          {{
            props.row.particulars
              ? truncateData(props.row.particulars, 24)
              : "Not Indicated"
          }}

          <q-tooltip
            v-if="props.row.particulars"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.particulars }}
          </q-tooltip>
        </q-td>
      </template>

      <template #action="{ row }">
        <BaseButton
          color="black"
          icon="edit"
          tooltip="Edit"
          @click="jv_edit_page(row.jvnumber)"
        />

        <BaseButton
          color="black"
          icon="print"
          tooltip="Print"
          @click="() => success('Print functionality coming soon!')"
        />
      </template>
    </BaseTable>

    <SelectDialog :dialog="dialog" :options="branches" v-if="dialog.show" />
  </PageContainer>
</template>

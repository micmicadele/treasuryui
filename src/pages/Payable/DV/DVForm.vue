<script setup lang="ts">
import CardContainer from "src/components/CardContainer.vue";
import { formatNumber } from "src/hooks/useDataManipulation";
import { reactive } from "vue";
import { dvAccount_Columns } from "./constants/columns";

const utility = reactive({
  loading: false,
  showOptionalInfo: false,
  showInputDetails: false,
  showVariousPayee: false,
});

const formData = { dvnumber: "" };
</script>

<template>
  <CardContainer>
    <div class="row">
      <div class="col-12 q-ml-md flex items-center">
        <p class="text-bold q-mt-md">Disbursement Voucher Entry Form</p>
        <q-checkbox
          v-model="formData.vatable"
          :true-value="1"
          :false-value="0"
          label="VATABLE"
          color="primary"
          class="q-ml-lg"
          size="lg"
        />
      </div>
    </div>

    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Transmit To"
        v-model="formData.dvnumber"
        readonly
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="DV Number"
        v-model="formData.dvnumber"
        readonly
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="DV Date"
        v-model="formData.dvnumber"
        readonly
      />
    </div>

    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Pay To"
        v-model="formData.dvnumber"
      >
        <template v-slot:append>
          <q-btn
            flat
            dense
            :icon="
              utility.showVariousPayee ? 'check_box' : 'check_box_outline_blank'
            "
            size="16px"
            @click="utility.showVariousPayee = !utility.showVariousPayee"
            color="blue"
          >
            VARIOUS
            <q-tooltip
              anchor="top middle"
              self="bottom middle"
              class="bg-white text-black text-caption shadow-2"
            >
              Encode various payees
            </q-tooltip>
          </q-btn>
        </template>
      </q-input>
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="TIN"
        v-model="formData.dvnumber"
      >
        <template v-slot:append>
          <q-btn flat dense round icon="info" size="16px" color="red">
            <q-tooltip
              anchor="top middle"
              self="bottom middle"
              class="bg-white text-red text-caption shadow-2"
            >
              Note: Replace with xxx if the payee does not have TIN
            </q-tooltip>
          </q-btn>
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Terms"
        v-model="formData.dvnumber"
        readonly
      />
    </div>

    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Due Date"
        v-model="formData.dvnumber"
        readonly
      />

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Reference No."
        v-model="formData.dvnumber"
        readonly
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Reference Document"
        v-model="formData.dvnumber"
        readonly
      />
    </div>

    <div class="row">
      <q-input
        type="textarea"
        outlined
        class="col-xs-12 col-md-12 q-pa-md"
        label="Particulars"
        v-model="formData.dvnumber"
        readonly
      />
    </div>

    <!-- Show Option Icon -->
    <p
      v-bind:class="utility.showOptionalInfo ? 'text-red' : 'text-blue'"
      class="cursor-pointer q-ma-md"
      style="text-decoration: underline; width: 250px"
      @click="utility.showOptionalInfo = !utility.showOptionalInfo"
    >
      <q-icon
        :name="utility.showOptionalInfo ? 'visibility_off' : 'visibility'"
        class="q-mr-sm"
        size="24px"
      />
      {{
        utility.showOptionalInfo
          ? "Hide Optional Information"
          : "Show Optional Information"
      }}
    </p>
  </CardContainer>

  <CardContainer v-if="utility.showOptionalInfo" title="Optional Information">
    <div class="row q-gutter-md justify-center">
      <q-input
        outlined
        class="col-xs-12 col-md-5"
        label="Date Period"
        v-model="formData.dvnumber"
        readonly
      >
        <template v-slot:append>
          <q-btn flat dense round icon="date_range" size="16px"> </q-btn>
        </template>
      </q-input>

      <!-- Payroll, Consolidated, KTF Buttons -->
      <q-btn
        push
        dense
        class="col-xs-12 col-md-2"
        label="Payroll"
        color="primary"
        icon="payments"
      />
      <q-btn
        push
        dense
        class="col-xs-12 col-md-2"
        label="Consolidated"
        icon="list"
        color="secondary"
      />
      <q-btn
        push
        dense
        class="col-xs-12 col-md-2"
        icon="handshake"
        label="KTF"
        color="teal"
      />

      <!-- no -->
      <q-input
        outlined
        class="col-12 q-px-md"
        label="RPCF No."
        v-model="formData.dvnumber"
        readonly
        hint="For multiple PCV replenishment, please separate by comma."
      />
      <q-input
        outlined
        class="col-12 q-px-md"
        label="RRF No."
        v-model="formData.dvnumber"
        readonly
        hint="For multiple RFV replenishment, please separate by comma."
      />
      <q-input
        outlined
        class="col-12 q-px-md"
        label="Certification No."
        v-model="formData.dvnumber"
        readonly
        hint="For multiple certifications, please separate by comma."
      />
    </div>
  </CardContainer>

  <CardContainer title="Account Entries">
    <!-- Show Option Icon -->
    <p
      v-bind:class="utility.showInputDetails ? 'text-red' : 'text-blue'"
      class="cursor-pointer q-ma-md"
      style="text-decoration: underline; width: 300px"
      @click="utility.showInputDetails = !utility.showInputDetails"
    >
      <q-icon name="input" class="q-mr-sm" size="24px" />
      Click here to input complete details
    </p>
    <div class="row q-gutter-md justify-center">
      <q-input
        outlined
        dense
        class="col-xs-12 col-md-3"
        label="Account Code"
        v-model="formData.dvnumber"
      />
      <q-input
        outlined
        dense
        class="col-xs-12 col-md-3"
        label="Account Name"
        v-model="formData.dvnumber"
        readonly
      />
      <q-input
        outlined
        dense
        class="col-xs-12 col-md-2"
        label="Debit"
        v-model="formData.dvnumber"
      />
      <q-input
        outlined
        dense
        class="col-xs-12 col-md-2"
        label="Credit"
        v-model="formData.dvnumber"
      />
      <q-btn class="col-xs-12 col-md-1" dense color="primary" icon="add" />
    </div>

    <q-table
      title="Account Entries"
      :dense="$q.screen.lt.md"
      :rows="[]"
      flat
      :columns="dvAccount_Columns"
      row-key="acctcode"
      :loading="utility.loading"
      :rows-per-page-options="[0]"
      :pagination="{ rowsPerPage: 0 }"
      no-data-label="No Records available."
      class="q-mt-md q-mb-xl"
      hide-bottom
    >
      <template v-slot:bottom-row>
        <q-tr>
          <q-td colspan="2" class="text-bold text-right">TOTAL: </q-td>

          <q-td width="100px" class="text-right text-bold">
            {{ formatNumber(0) }}</q-td
          >

          <q-td width="100px" class="text-right text-bold">
            {{ formatNumber(0) }}</q-td
          >
        </q-tr>
      </template>
    </q-table>
  </CardContainer>

  <CardContainer title="Signatories">
    <div class="row">
      <q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Prepared By"
        v-model="formData.preparedby"
      />
      <q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Checked By"
        v-model="formData.checkedby"
      /><q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Audited By"
        v-model="formData.recommendapp"
      />
      <q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-6 q-pa-md"
        label="Recommending Approval"
        v-model="formData.recommendapp"
      />
      <q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-6 q-pa-md"
        label="Approved By"
        v-model="formData.approvedby"
      />
    </div>
    <div align="right">
      <q-btn label="Save" icon="save" color="primary" />
    </div>
  </CardContainer>
</template>

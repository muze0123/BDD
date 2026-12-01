<script setup lang="ts">
import { computed, h, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Message, type TableColumnData } from '@arco-design/web-vue';
import { IconDownload, IconFilter, IconRefresh, IconSearch, IconSettings } from '@arco-design/web-vue/es/icon';
import ColumnSettingsPopover, { type ColumnSettingsItem } from '../../../shared/components/ColumnSettingsPopover.vue';
import BatteryPagination from '../components/BatteryPagination.vue';
import BatteryFailureList from '../components/BatteryFailureList.vue';
import ConfirmDialog from '../../../shared/components/ConfirmDialog.vue';
import { useUserProfileStore } from '../../../app/stores/userProfile';
import { useTaskCenterStore } from '../../task-center/stores/taskCenter';
import { records, statuses, type BatteryRecord, type BatteryStatus } from '../data/records';
import { makeBatteryExport } from '../data/export';

const { t, locale } = useI18n();
const activeTab = ref('data');
const taskCenter = useTaskCenterStore();
const profile = useUserProfileStore();

const defaultFilterKeys = ['serialNumber', 'dynamicDataAccessCode', 'batteryStatus', 'collectTime'] as const;
const widths = {
  serialNumber: 195,
  dynamicDataAccessCode: 224,
  collectTime: 185,
  batteryStatus: 155,
  remainingUsableEnergy: 245,
  stateOfCertifiedEnergy: 208,
  numberOfChargingCycles: 175,
  numberOfDischargingCycles: 190,
  overChargeEvents: 185,
  overDischargeEvents: 210,
  negativeEvents: 280,
} satisfies Partial<Record<keyof BatteryRecord, number>>;
type ColumnKey = keyof typeof widths;
const columnKeys = Object.keys(widths) as ColumnKey[];
const distributionKeys = ['stateOfChargeHistogram', 'temperatureHistogram'] as const;
type FieldKey = ColumnKey | (typeof distributionKeys)[number];

const field = (key: FieldKey) => t(`battery.fields.${key}`);
const statusLabel = (status: BatteryStatus) => t(`battery.statuses.${status}`);
const defaultColumns = columnKeys.map((key, index) => ({ key, visible: key !== 'negativeEvents', disabled: index === 0 }));
const filterKeys: ColumnKey[] = [
  ...defaultFilterKeys,
  ...columnKeys.filter((key) => !defaultFilterKeys.some((defaultKey) => defaultKey === key)),
];
const defaultFilters = filterKeys.map((key, index) => ({
  key, visible: index < defaultFilterKeys.length, disabled: index === 0,
}));
const filterSettings = ref(defaultFilters);
const columnSettings = ref(defaultColumns);
const localizeSettings = (items: typeof defaultColumns): ColumnSettingsItem[] =>
  items.map((item) => ({ ...item, label: field(item.key) }));
const filterSettingsOpen = ref(false);
const columnSettingsOpen = ref(false);

const emptyFilters = () => ({
  serialNumber: '',
  dynamicDataAccessCode: '',
  batteryStatus: undefined as BatteryStatus | undefined,
  collectTime: [] as string[],
  remainingUsableEnergy: undefined as number | undefined,
  stateOfCertifiedEnergy: undefined as number | undefined,
  numberOfChargingCycles: undefined as number | undefined,
  numberOfDischargingCycles: undefined as number | undefined,
  overChargeEvents: undefined as number | undefined,
  overDischargeEvents: undefined as number | undefined,
  negativeEvents: '',
});
const draft = ref(emptyFilters());
const applied = ref(emptyFilters());
const page = ref(1);
const pageSize = ref(10);
const sort = ref<{ key: ColumnKey; direction: 'ascend' | 'descend' } | null>({ key: 'collectTime', direction: 'descend' });

const visibleFilters = computed(() => filterSettings.value.filter((item) => item.visible).map((item) => item.key));
const visibleColumns = computed(() => columnSettings.value.filter((item) => item.visible).map((item) => item.key));
const collator = computed(() => new Intl.Collator(locale.value, { numeric: true }));

function applyFilters() {
  applied.value = {
    ...draft.value,
    serialNumber: draft.value.serialNumber.trim().toUpperCase(),
    dynamicDataAccessCode: draft.value.dynamicDataAccessCode.trim().toUpperCase(),
    negativeEvents: draft.value.negativeEvents.trim().toLowerCase(),
    collectTime: [...(draft.value.collectTime ?? [])],
  };
  page.value = 1;
}

function resetFilters() {
  draft.value = emptyFilters();
  applyFilters();
}

function updateFilterSettings(items: ColumnSettingsItem[]) {
  filterSettings.value = items.map(({ key, visible, disabled }) => ({ key: key as ColumnKey, visible, disabled: !!disabled }));
  const defaults = emptyFilters();
  for (const { key, visible } of filterSettings.value) {
    if (!visible) {
      Object.assign(draft.value, { [key]: defaults[key] });
      Object.assign(applied.value, { [key]: defaults[key] });
    }
  }
  page.value = 1;
}

function updateColumns(items: ColumnSettingsItem[]) {
  columnSettings.value = items.map(({ key, visible, disabled }) => ({ key: key as ColumnKey, visible, disabled: !!disabled }));
  if (sort.value && !visibleColumns.value.includes(sort.value.key)) changeSort(sort.value.key, '');
}

function changeSort(key: string, direction: string) {
  sort.value = direction === 'ascend' || direction === 'descend' ? { key: key as ColumnKey, direction } : null;
  page.value = 1;
}

const hasFilters = computed(() => Object.values(applied.value).some((value) => typeof value === 'number' || !!value?.length));
const filteredRows = computed(() => {
  const { serialNumber, dynamicDataAccessCode, batteryStatus, collectTime, negativeEvents, ...numericFilters } = applied.value;
  const [start, end] = collectTime;
  const numericKeys = Object.keys(numericFilters) as (keyof typeof numericFilters)[];
  const { key, direction } = sort.value ?? { key: 'collectTime', direction: 'descend' };
  return records.filter((record) => {
    const date = record.collectTime.slice(0, 10);
    return (!serialNumber || record.serialNumber?.toUpperCase().includes(serialNumber))
      && (!dynamicDataAccessCode || record.dynamicDataAccessCode?.toUpperCase().includes(dynamicDataAccessCode))
      && (!batteryStatus || record.batteryStatus === batteryStatus)
      && (!negativeEvents || record.negativeEvents?.toLowerCase().includes(negativeEvents))
      && (!start || date >= start)
      && (!end || date <= end)
      && numericKeys.every((key) => numericFilters[key] == null || record[key] === numericFilters[key]);
  }).sort((left, right) => {
    const a = left[key];
    const b = right[key];
    if (a === undefined || b === undefined) return Number(a === undefined) - Number(b === undefined);
    const result = typeof a === 'number' && typeof b === 'number'
      ? a - b
      : collator.value.compare(key === 'batteryStatus' ? statusLabel(left.batteryStatus) : String(a),
        key === 'batteryStatus' ? statusLabel(right.batteryStatus) : String(b));
    return direction === 'ascend' ? result : -result;
  });
});
const pagedRows = computed(() => filteredRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
const columns = computed<TableColumnData[]>(() => [
  ...visibleColumns.value.map((key, index): TableColumnData => ({
    title: () => h('button', { type: 'button', class: 'app-table-sort-label' }, field(key)),
    dataIndex: key,
    slotName: key,
    width: widths[key],
    ellipsis: key === 'negativeEvents',
    fixed: index === 0 ? 'left' : undefined,
    cellClass: key === 'collectTime' ? 'battery-collect-time' : undefined,
    headerCellClass: key === 'collectTime' ? 'battery-collect-time' : undefined,
    sortable: { sorter: true, sortDirections: ['ascend', 'descend'], sortOrder: sort.value?.key === key ? sort.value.direction : '' },
  })),
  { title: t('audit.columns.actions'), dataIndex: 'actions', slotName: 'actions', width: 88, fixed: 'right' },
]);
const tableWidth = computed(() => columns.value.reduce((sum, column) => sum + Number(column.width), 0));

const groups = {
  basic: ['serialNumber', 'dynamicDataAccessCode', 'collectTime', 'batteryStatus'],
  energy: ['remainingUsableEnergy', 'stateOfCertifiedEnergy', 'numberOfChargingCycles', 'numberOfDischargingCycles'],
  events: ['overChargeEvents', 'overDischargeEvents', 'negativeEvents'],
} as const;

function cell(record: BatteryRecord, key: ColumnKey) {
  return key === 'batteryStatus' ? statusLabel(record.batteryStatus) : record[key];
}

const drawerOpen = ref(false);
const detail = ref<BatteryRecord>();
let detailTrigger: HTMLElement | null = null;

function openDetail(record: BatteryRecord, event: MouseEvent) {
  detailTrigger = event.currentTarget as HTMLElement;
  detail.value = record;
  drawerOpen.value = true;
}

function restoreDetailFocus() {
  detailTrigger?.focus();
  detailTrigger = null;
}

const exportOpen = ref(false);
const exporting = ref(false);

async function exportRows() {
  if (exporting.value || !filteredRows.value.length) return;
  exporting.value = true;
  try {
    const rows = filteredRows.value;
    const exportKeys = columnKeys;
    const label = t('battery.title');
    const distributionSheets = distributionKeys.map((key) => ({
      name: t(`battery.sheets.${key}`),
      headers: [field('serialNumber'), field('dynamicDataAccessCode'), field('collectTime'),
        `${t('battery.lower')} (${key === 'temperatureHistogram' ? '°C' : '%'})`,
        `${t('battery.upper')} (${key === 'temperatureHistogram' ? '°C' : '%'})`, t('battery.hours')],
      rows: rows.flatMap((record) => (record[key] ?? []).map((bin) => [
        record.serialNumber, record.dynamicDataAccessCode, record.collectTime, bin.lowerBound, bin.upperBound, bin.binValue,
      ])),
    }));
    const blob = await makeBatteryExport([
      { name: label, headers: exportKeys.map(field), rows: rows.map((record) => exportKeys.map((key) => cell(record, key))) },
      ...distributionSheets,
    ]);
    const time = new Date().toLocaleString('sv-SE');
    const stamp = time.replace(/\D/g, '');
    taskCenter.addDownloadTask({
      id: `battery-dynamic-${Date.now()}`,
      module: 'batteryDynamic',
      fileStamp: stamp,
      operator: profile.profile.displayName,
      time,
      status: 'success',
      fileUrl: URL.createObjectURL(blob),
      fileName: `${label}_${stamp}.xlsx`,
    });
    exportOpen.value = false;
    Message.success(t('battery.exported'));
    taskCenter.open('download');
  } catch {
    Message.error(t('audit.export.fail'));
  } finally {
    exporting.value = false;
  }
}
</script>

<template>
  <main class="battery-page">
    <BatteryFailureList :active="activeTab === 'failures'">
      <template #tabs>
        <a-tabs v-model:active-key="activeTab" class="battery-tabs" :lazy-load="false">
          <a-tab-pane key="data" :title="t('battery.dataList')" />
          <a-tab-pane key="failures" :title="t('battery.failures.tab')" />
        </a-tabs>
      </template>
      <template #filters>
        <form class="app-filter-strip" @submit.prevent="applyFilters">
          <div v-for="key in visibleFilters" :key="key" class="app-filter-field">
            <label class="app-field-label" :for="`battery-filter-${key}`">{{ field(key) }}</label>
            <a-range-picker
              v-if="key === 'collectTime'"
              id="battery-filter-collectTime"
              v-model="draft.collectTime"
              class="app-filter-control"
              value-format="YYYY-MM-DD"
              :trigger-props="{ contentClass: 'battery-date-popup' }"
              role="group"
              :aria-label="field(key)"
            />
            <a-select
              v-else-if="key === 'batteryStatus'"
              id="battery-filter-batteryStatus"
              v-model="draft.batteryStatus"
              class="app-filter-control"
              :placeholder="t('audit.filters.all')"
              :aria-label="field(key)"
              allow-clear
            >
              <a-option v-for="status in statuses" :key="status" :value="status">{{ statusLabel(status) }}</a-option>
            </a-select>
            <a-input
              v-else-if="key === 'serialNumber' || key === 'dynamicDataAccessCode' || key === 'negativeEvents'"
              :input-attrs="{ id: `battery-filter-${key}` }"
              v-model="draft[key]"
              class="app-filter-control"
              :max-length="key === 'dynamicDataAccessCode' ? 128 : undefined"
              :placeholder="t('battery.input', { field: field(key) })"
              allow-clear
            />
            <a-input-number
              v-else
              v-model="draft[key]"
              :input-attrs="{ id: `battery-filter-${key}` }"
              class="app-filter-control"
              :placeholder="t('battery.input', { field: field(key) })"
              hide-button
              allow-clear
            />
          </div>
          <div class="app-filter-actions">
            <a-button type="primary" html-type="submit">
              <template #icon><IconSearch /></template>
              {{ t('audit.filters.search') }}
            </a-button>
            <a-button class="app-btn-neutral" @click="resetFilters">
              <template #icon><IconRefresh /></template>
              {{ t('audit.filters.reset') }}
            </a-button>
            <ColumnSettingsPopover
              v-model:visible="filterSettingsOpen"
              :items="localizeSettings(filterSettings)"
              :default-items="localizeSettings(defaultFilters)"
              :title="t('audit.filters.settings')"
              :list-aria-label="t('audit.filters.settings')"
              :show-label="t('audit.filters.show')"
              :restore-label="t('audit.filters.restore')"
              @change="updateFilterSettings"
            >
              <a-tooltip :content="t('audit.filters.settings')">
                <a-button class="app-btn-neutral icon-button" :aria-label="t('audit.filters.settings')"><IconFilter /></a-button>
              </a-tooltip>
            </ColumnSettingsPopover>
          </div>
        </form>
      </template>
      <template #list>
        <section class="battery-panel list-panel" :aria-label="t('battery.title')">
          <div class="list-toolbar">
            <a-button class="app-btn-neutral" :disabled="!filteredRows.length || exporting" @click="exportOpen = true">
              <template #icon><IconDownload /></template>
              {{ t('audit.actions.export') }}
            </a-button>
            <ColumnSettingsPopover
              v-model:visible="columnSettingsOpen"
              :items="localizeSettings(columnSettings)"
              :default-items="localizeSettings(defaultColumns)"
              :title="t('audit.columns.settings')"
              :list-aria-label="t('audit.columns.settings')"
              :show-label="t('audit.filters.show')"
              :restore-label="t('audit.filters.restore')"
              @change="updateColumns"
            >
              <a-tooltip :content="t('audit.columns.settings')">
                <a-button class="app-btn-neutral icon-button" :aria-label="t('audit.columns.settings')"><IconSettings /></a-button>
              </a-tooltip>
            </ColumnSettingsPopover>
          </div>
          <a-table
            row-key="id"
            :columns="columns"
            :data="pagedRows"
            :bordered="false"
            :pagination="false"
            :scroll="{ x: tableWidth }"
            @sorter-change="changeSort"
          >
            <template v-for="key in columnKeys" #[key]="{ record }">
              <a-tag v-if="key === 'batteryStatus'">{{ statusLabel(record.batteryStatus) }}</a-tag>
              <span v-else>{{ cell(record, key) ?? '—' }}</span>
            </template>
            <template #actions="{ record }">
              <a-button class="row-action" type="text" size="mini" @click="openDetail(record, $event)">
                {{ t('audit.actions.detail') }}
              </a-button>
            </template>
            <template #empty>
              <a-empty :description="hasFilters ? t('battery.noMatch') : t('battery.empty')" />
            </template>
          </a-table>
          <BatteryPagination v-model:page="page" v-model:page-size="pageSize" :total="filteredRows.length" :label="t('battery.pagination')" />
        </section>
      </template>
    </BatteryFailureList>

    <a-drawer
      v-model:visible="drawerOpen"
      class="audit-drawer"
      :width="'min(560px, 100vw)'"
      :title="t('battery.detail')"
      unmount-on-close
      @close="restoreDetailFocus"
    >
      <template v-if="detail">
        <section v-for="(keys, group) in groups" :key="group" class="detail-group">
          <h2>{{ t(`battery.groups.${group}`) }}</h2>
          <dl class="app-detail-list">
            <div v-for="key in keys" :key="key" class="app-detail-row">
              <dt class="app-detail-label">{{ field(key) }}</dt>
              <dd class="app-detail-value preserve-text">{{ cell(detail, key) ?? '—' }}</dd>
            </div>
          </dl>
        </section>
        <section v-for="key in distributionKeys" :key="key" class="detail-group">
          <h2>{{ field(key) }}</h2>
          <table v-if="detail[key]?.length" class="distribution-table" :aria-label="field(key)">
            <thead><tr>
              <th scope="col">{{ t('battery.interval') }} ({{ key === 'temperatureHistogram' ? '°C' : '%' }})</th>
              <th scope="col">{{ t('battery.hours') }}</th>
            </tr></thead>
            <tbody>
              <tr v-for="bin in detail[key]" :key="bin.lowerBound">
                <td>{{ bin.lowerBound }} ~ {{ bin.upperBound }}</td>
                <td>{{ bin.binValue }}</td>
              </tr>
            </tbody>
          </table>
          <a-empty v-else :description="t('battery.noDistribution')" />
        </section>
      </template>
      <template #footer>
        <a-button class="app-btn-neutral" @click="drawerOpen = false">{{ t('audit.actions.close') }}</a-button>
      </template>
    </a-drawer>

    <ConfirmDialog
      :visible="exportOpen"
      :title="t('audit.exportNotice.title')"
      :description="[t('battery.exportScope', { count: filteredRows.length }), t('audit.exportNotice.line2')]"
      :close-label="t('audit.actions.close')"
      :cancel-label="t('audit.exportNotice.cancel')"
      :confirm-label="t('audit.exportNotice.confirm')"
      :loading="exporting"
      @cancel="exportOpen = false"
      @confirm="exportRows"
    />
  </main>
</template>

<style scoped>
.battery-page { display: flex; flex-direction: column; gap: 12px; min-width: 0; min-height: 100%; }
.battery-tabs { margin-bottom: 16px; }
.battery-tabs :deep(.arco-tabs-content) { display: none; }
.battery-panel, .detail-group { min-width: 0; padding: 16px; border-radius: 2px; background: var(--app-surface); }
.list-panel { flex: 1; }
.list-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.icon-button { display: inline-grid; width: 32px; height: 32px; padding: 0; place-items: center; }
.row-action.arco-btn { padding-inline: 0; font-weight: 400; }
.battery-page :deep(.arco-table-th) { font-weight: 400; white-space: nowrap; }
.list-panel :deep(.arco-table-th.battery-collect-time.arco-table-col-sorted) { background-color: var(--color-neutral-2); }
.list-panel :deep(.battery-collect-time .arco-table-cell-with-sorter:hover) { background-color: transparent; }
.list-panel :deep(.arco-table-td.battery-collect-time.arco-table-col-sorted) { background-color: var(--app-surface); }
.battery-page :deep(.arco-tag) { font-weight: 400; }
.detail-group + .detail-group { margin-top: 12px; }
.detail-group h2 { margin: 0 0 12px; font-size: 16px; font-weight: 600; line-height: 24px; }
.detail-group dl, .detail-group dd { margin: 0; }
.preserve-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.distribution-table { width: 100%; border-collapse: collapse; }
.distribution-table :is(th, td) { padding: 8px 12px; border-bottom: 1px solid var(--app-divider); text-align: left; font-weight: 400; }
.distribution-table th { background: var(--app-table-header); }
@media (max-width: 600px) {
  :global(.battery-date-popup .arco-picker-range-wrapper) { flex-direction: column; }
  :global(.battery-date-popup .arco-picker-range-panel-wrapper) { max-height: min(65dvh, 640px); overflow-y: auto; }
}
</style>

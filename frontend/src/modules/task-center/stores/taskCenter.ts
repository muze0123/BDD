import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { DownloadTaskRecord, ImportTaskRecord, TaskKind } from '../data/taskCenter';

const LAST_TAB_STORAGE_KEY = 'task-center:last-tab';

export const useTaskCenterStore = defineStore('task-center', () => {
  const importTasks = ref<ImportTaskRecord[]>([]);
  const downloadTasks = ref<DownloadTaskRecord[]>([]);
  const visible = ref(false);
  const activeTab = ref<TaskKind>('import');

  const processingCount = computed(
    () =>
      importTasks.value.filter((task) => task.status === 'processing').length +
      downloadTasks.value.filter((task) => task.status === 'processing').length,
  );

  function open(tab?: TaskKind) {
    if (tab) {
      activeTab.value = tab;
    } else {
      const saved = sessionStorage.getItem(LAST_TAB_STORAGE_KEY);
      activeTab.value = saved === 'download' ? 'download' : 'import';
    }
    visible.value = true;
  }

  function close() {
    visible.value = false;
    sessionStorage.setItem(LAST_TAB_STORAGE_KEY, activeTab.value);
  }

  function switchTab(tab: TaskKind) {
    if (activeTab.value === tab) return;
    activeTab.value = tab;
    sessionStorage.setItem(LAST_TAB_STORAGE_KEY, tab);
  }

  /** 业务页新增导入任务，新任务置顶展示 */
  function addImportTask(record: ImportTaskRecord) {
    importTasks.value = [record, ...importTasks.value];
  }

  /** 业务页新增下载任务，新任务置顶展示 */
  function addDownloadTask(record: DownloadTaskRecord) {
    downloadTasks.value = [record, ...downloadTasks.value];
  }

  return {
    importTasks,
    downloadTasks,
    visible,
    activeTab,
    processingCount,
    open,
    close,
    switchTab,
    addImportTask,
    addDownloadTask,
  };
});

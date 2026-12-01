import { createRouter, createWebHistory } from 'vue-router';
import { pendingNavigationItems } from './navigation';

/**
 * 平台初始框架路由。
 * 消息中心、账号与角色、功能授权为平台级页面/占位页。
 * 任何未知路径统一回落到电池动态数据，避免历史书签落到空白页。
 */
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: { name: 'battery-dynamic-data' },
    },
    {
      path: '/battery-dynamic-data',
      name: 'battery-dynamic-data',
      component: () => import('../modules/battery-dynamic/pages/BatteryDynamicDataPage.vue'),
      meta: { layout: 'product' },
    },
    {
      path: '/messages',
      name: 'messages',
      component: () => import('../modules/dashboard/pages/MessageCenterPage.vue'),
    },
    ...[
      { path: 'messages', labelKey: 'shell.messageCenter' },
      { path: 'account', labelKey: 'shell.accountInfo' },
      { path: 'audit', labelKey: 'shell.auditManagement' },
      { path: 'login', labelKey: 'shell.openDataLogin' },
    ].map(({ path, labelKey }) => ({
      path: `/opendata/${path}`,
      name: `opendata-${path}`,
      component: () => import('../modules/dashboard/pages/PendingModulePage.vue'),
      props: { labelKey, openData: true },
      meta: { layout: 'product' },
    })),
    ...pendingNavigationItems.map((item) => ({
      path: item.path,
      name: item.name,
      component: () => import('../modules/dashboard/pages/PendingModulePage.vue'),
      props: { labelKey: item.labelKey },
      meta: { layout: 'product' },
    })),
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'battery-dynamic-data' },
    },
  ],
});

export default router;

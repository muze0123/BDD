import type { Component } from 'vue';
import { IconStorage } from '@arco-design/web-vue/es/icon';

export interface NavigationChild {
  name: string;
  path: string;
  labelKey: string;
}

export interface NavigationItem {
  name: string;
  path: string;
  labelKey: string;
  icon: Component;
  children?: NavigationChild[];
}

/**
 * 用户与授权入口由统一用户中心提供，本系统只保留占位直达页。
 */
export const navigationItems: NavigationItem[] = [
  { name: 'battery-dynamic-data', path: '/battery-dynamic-data', labelKey: 'battery.title', icon: IconStorage },
];

/** 初始框架无二级分组，侧栏与顶部导航共用同一份一级菜单。 */
export const sidebarNavigationItems: NavigationItem[] = navigationItems;

/** 保留平台级占位路由的直达能力，不再作为本系统菜单入口。 */
export const pendingNavigationItems: NavigationChild[] = [
  { name: 'accounts', path: '/accounts', labelKey: 'nav.accounts' },
  { name: 'grants', path: '/grants', labelKey: 'nav.grants' },
];

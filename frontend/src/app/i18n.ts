import { createI18n } from 'vue-i18n';
import { DEFAULT_LOCALE, readStoredLocale } from './locale';

// 语言相关的常量与校验都在 ./locale，这里只做转出，保持旧引用路径可用
export { LOCALE_KEY } from './locale';

/**
 * 平台初始框架文案表：包含当前平台级能力与业务模块。
 * 新增/删除文案时须同时维护 zh-CN 与 en-US，pnpm i18n:check 会校验两侧对称。
 */
const i18n = createI18n({
  legacy: false,
  locale: readStoredLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages: {
    "zh-CN": {
      "battery": {
        "title": "电池动态数据",
        "dataList": "数据列表",
        "failures": {
          "tab": "获取失败",
          "type": "失败类型",
          "errorCode": "失败原因编码",
          "errorMessage": "失败原因说明",
          "failedAt": "失败时间",
          "exportScope": "本次将导出当前筛选结果中的 {count} 条获取失败记录",
          "types": { "notFound": "未查到数据", "callFailed": "接口调用失败" },
          "messages": { "timeout": "请求超时", "network": "网络连接失败", "http": "接口返回 HTTP {status}", "invalidResponse": "接口响应格式异常" },
          "empty": "暂无获取失败的电池",
          "noMatch": "没有符合筛选条件的失败记录",
          "pagination": "获取失败列表分页"
        },
        "fields": {
          "serialNumber": "电池序列号",
          "dynamicDataAccessCode": "动态数据调用码",
          "collectTime": "采集时间",
          "batteryStatus": "电池状态",
          "remainingUsableEnergy": "剩余可用能量 (kWh)",
          "stateOfCertifiedEnergy": "认证能量状态 SOCE (%)",
          "numberOfChargingCycles": "满充电循环次数",
          "numberOfDischargingCycles": "满放电循环次数",
          "overChargeEvents": "过充电事件次数",
          "overDischargeEvents": "过放电事件次数",
          "negativeEvents": "负面事件信息",
          "stateOfChargeHistogram": "荷电状态分布",
          "temperatureHistogram": "环境温度分布"
        },
        "sheets": {
          "stateOfChargeHistogram": "荷电状态分布",
          "temperatureHistogram": "环境温度分布"
        },
        "statuses": {
          "original": "原始",
          "reused": "再使用",
          "repurposed": "梯次利用",
          "remanufactured": "再制造",
          "waste": "废弃"
        },
        "groups": {
          "basic": "基本信息",
          "energy": "能量与循环",
          "events": "过充过放及负面事件"
        },
        "input": "请输入{field}",
        "detail": "电池动态数据详情",
        "pagination": "电池动态数据分页",
        "empty": "暂无电池动态数据",
        "noMatch": "没有符合筛选条件的电池动态数据",
        "interval": "区间",
        "lower": "区间下界",
        "upper": "区间上界",
        "hours": "累计时长（小时）",
        "noDistribution": "暂无区间分布数据",
        "exportScope": "本次将导出当前筛选结果中的 {count} 条电池动态数据",
        "exported": "导出文件已生成"
      },
      "overview": {
        "notices": {
          "system": {
            "title": "系统消息",
            "description": "系统安全巡检已完成，请查看最新检测结果。"
          },
          "overdue": {
            "title": "任务逾期",
            "description": "有任务已超过处理时限，请及时处理。"
          },
          "alert": {
            "title": "事件告警",
            "description": "监测到一条事件告警，请查看详情。"
          }
        }
      },
      "messageCenter": {
        "filter": "筛选消息类型",
        "all": "全部消息",
        "empty": "当前筛选下暂无消息"
      },
      "pending": {
        "description": "该功能模块正在规划中，待后续版本开放。"
      },
      "shell": {
        "appName": "BDDS",
        "messageCenter": "消息中心",
        "accountMenu": "用户菜单",
        "accountInfo": "账号信息",
        "auditManagement": "审计管理",
        "logout": "退出登录",
        "superAdmin": "超级管理员",
        "openDataLogin": "登录",
        "openDataPending": "OpenData {destination}入口待开通。",
        "navigation": "主导航",
        "theme": "主题",
        "light": "浅色",
        "dark": "深色",
        "language": "语言",
        "chinese": "简体中文",
        "english": "English",
        "collapseSidebar": "收起侧栏",
        "expandSidebar": "展开侧栏"
      },
      "assistant": {
        "title": "AI 助手",
        "open": "打开 AI 助手",
        "close": "关闭 AI 助手",
        "send": "发送",
        "placeholder": "输入问题...",
        "welcome": "你好，有什么可以帮助你的吗？",
        "question": "今天有哪些待处理任务？",
        "tasks": "导入导出中有 3 条进行中的导入/导出任务，可在导入导出面板查看进度。",
        "unavailable": "AI 助手服务暂不可用，请稍后再试。"
      },
      "audit": {
        "listTitle": "审计记录",
        "filters": {
          "time": "操作时间",
          "actor": "操作人",
          "actionType": "操作类型",
          "module": "操作模块",
          "result": "结果",
          "keyword": "关键字",
          "keywordPlaceholder": "搜索编号、对象、摘要或操作人",
          "search": "查询",
          "reset": "重置",
          "all": "全部",
          "settings": "筛选设置",
          "show": "显示 ",
          "restore": "恢复默认"
        },
        "columns": {
          "time": "操作时间",
          "actor": "操作人",
          "module": "操作模块",
          "actionType": "操作类型",
          "target": "操作对象",
          "summary": "操作摘要",
          "result": "结果",
          "actions": "操作",
          "settings": "列设置"
        },
        "actions": {
          "detail": "详情",
          "export": "导出",
          "close": "关闭"
        },
        "results": {
          "success": "成功",
          "failure": "失败"
        },
        "actionTypes": {
          "login": "登录",
          "view": "查看",
          "create": "新建",
          "update": "修改",
          "delete": "删除",
          "import": "导入",
          "export": "导出",
          "review": "审核",
          "grant": "授权",
          "config": "配置"
        },
        "modules": {
          "account": "账号与角色",
          "grant": "功能授权",
          "audit": "审计管理",
          "message": "消息中心",
          "system": "系统设置"
        },
        "roles": {
          "admin": "管理员",
          "officer": "专员",
          "owner": "业务负责人"
        },
        "detail": {
          "title": "审计详情",
          "id": "审计编号",
          "time": "操作时间",
          "actor": "操作人",
          "module": "操作模块",
          "actionType": "操作类型",
          "target": "操作对象",
          "summary": "操作摘要",
          "result": "结果"
        },
        "table": {
          "empty": "暂无审计记录",
          "noMatch": "没有符合筛选条件的审计记录",
          "pageSize": "每页条数",
          "navigation": "审计记录分页"
        },
        "pagination": {
          "total": "共 {count} 条记录",
          "perPage": "{count} 条/页",
          "previous": "上一页",
          "next": "下一页",
          "jumpTo": "跳至",
          "totalPages": "/{count} 页"
        },
        "currentUser": "当前用户",
        "export": {
          "empty": "当前筛选没有可导出的审计记录",
          "fail": "导出失败，请重试"
        },
        "exportNotice": {
          "title": "导出提示",
          "line1": "本次将导出当前筛选条件下的所有审计记录",
          "line2": "导出结果可以在「导入导出–导出数据」中查看和下载。",
          "cancel": "取消",
          "confirm": "确认导出",
          "created": "导出任务已创建，请在「导入导出–导出数据」中下载"
        }
      },
      "taskCenter": {
        "title": "导入导出",
        "tabs": {
          "import": "导入数据",
          "download": "导出数据"
        },
        "filters": {
          "module": "任务模块",
          "operator": "操作人",
          "time": "操作时间",
          "all": "全部",
          "startDate": "开始时间",
          "endDate": "结束时间",
          "search": "查询",
          "reset": "重置"
        },
        "note": "说明：导出数据在系统平台内记录最多保留 30 天，30 天后自动清除。",
        "columns": {
          "module": "模块",
          "file": "文件名称",
          "operator": "操作人",
          "time": "操作时间",
          "stage": "任务阶段",
          "actions": "操作"
        },
        "stages": {
          "processing": "处理中 {progress}%",
          "importSuccess": "总数{total}条，成功{ok}条，失败{fail}条",
          "partialFailPrefix": "总数{total}条，成功{ok}条，",
          "partialFailCount": "失败{fail}条",
          "importFailed": "导入失败",
          "exportSuccess": "导出成功",
          "exportFailed": "导出失败",
          "expired": "文件已过期，无法下载"
        },
        "actions": {
          "downloadFile": "下载文件",
          "downloadErrorData": "下载错误数据",
          "noOperation": "——"
        },
        "empty": {
          "noRecord": "暂无数据",
          "noMatch": "搜索不到相关内容"
        },
        "pagination": {
          "navigation": "导入导出分页",
          "total": "共 {count} 条记录",
          "perPage": "{count} 条/页",
          "pageSizeAria": "每页条数",
          "previous": "上一页",
          "next": "下一页",
          "jumpTo": "跳至",
          "totalPages": "/{count} 页",
          "invalidPage": "请输入有效页码"
        },
        "fileNames": {
          "import": "导入数据",
          "export": "导出",
          "importError": "导入错误数据"
        },
        "modules": {
          "batteryDynamic": "电池动态数据",
          "account": "账号与角色",
          "grant": "功能授权",
          "audit": "审计管理",
          "message": "消息中心",
          "system": "系统设置"
        },
        "feedback": {
          "startDownload": "开始下载"
        }
      },
      "nav": {
        "accounts": "账号与角色",
        "grants": "功能授权"
      }
    },
    "en-US": {
      "battery": {
        "title": "Battery Dynamic Data",
        "dataList": "Data list",
        "failures": {
          "tab": "Retrieval failures",
          "type": "Failure type",
          "errorCode": "Error code",
          "errorMessage": "Error message",
          "failedAt": "Failure time",
          "exportScope": "Export all {count} retrieval failure records that match the current filters.",
          "types": { "notFound": "Data not found", "callFailed": "API call failed" },
          "messages": { "timeout": "Request timed out", "network": "Network connection failed", "http": "API returned HTTP {status}", "invalidResponse": "Invalid API response" },
          "empty": "No battery retrieval failures",
          "noMatch": "No retrieval failures match the current filters",
          "pagination": "Retrieval failure pagination"
        },
        "fields": {
          "serialNumber": "Battery serial number",
          "dynamicDataAccessCode": "Dynamic data access code",
          "collectTime": "Collection time",
          "batteryStatus": "Battery status",
          "remainingUsableEnergy": "Remaining usable energy (kWh)",
          "stateOfCertifiedEnergy": "SOCE (%)",
          "numberOfChargingCycles": "Full charging cycles",
          "numberOfDischargingCycles": "Full discharging cycles",
          "overChargeEvents": "Overcharge events",
          "overDischargeEvents": "Overdischarge events",
          "negativeEvents": "Negative events",
          "stateOfChargeHistogram": "State of charge distribution",
          "temperatureHistogram": "Ambient temperature distribution"
        },
        "sheets": {
          "stateOfChargeHistogram": "State of charge distribution",
          "temperatureHistogram": "Temperature distribution"
        },
        "statuses": {
          "original": "Original",
          "reused": "Reused",
          "repurposed": "Repurposed",
          "remanufactured": "Remanufactured",
          "waste": "Waste"
        },
        "groups": {
          "basic": "Basic information",
          "energy": "Energy and cycles",
          "events": "Overcharge, overdischarge and negative events"
        },
        "input": "Enter {field}",
        "detail": "Battery dynamic data details",
        "pagination": "Battery data pagination",
        "empty": "No battery dynamic data yet",
        "noMatch": "No battery data matches the current filters",
        "interval": "Range",
        "lower": "Lower bound",
        "upper": "Upper bound",
        "hours": "Cumulative duration (hours)",
        "noDistribution": "No distribution data available",
        "exportScope": "Export all {count} records that match the current filters.",
        "exported": "Export file created"
      },
      "overview": {
        "notices": {
          "system": {
            "title": "System message",
            "description": "The security check is complete. Review the latest findings."
          },
          "overdue": {
            "title": "Overdue task",
            "description": "A task is past its deadline. Please review it."
          },
          "alert": {
            "title": "Event alert",
            "description": "An event alert was detected. View the details."
          }
        }
      },
      "messageCenter": {
        "filter": "Filter by message type",
        "all": "All messages",
        "empty": "No messages match this filter"
      },
      "pending": {
        "description": "This module is planned and will be available in a future release."
      },
      "shell": {
        "appName": "BDDS",
        "messageCenter": "Message center",
        "accountMenu": "User menu",
        "accountInfo": "Account information",
        "auditManagement": "Audit management",
        "logout": "Sign out",
        "superAdmin": "Super administrator",
        "openDataLogin": "sign-in",
        "openDataPending": "The OpenData {destination} destination is pending.",
        "navigation": "Main navigation",
        "theme": "Theme",
        "light": "Light",
        "dark": "Dark",
        "language": "Language",
        "chinese": "简体中文",
        "english": "English",
        "collapseSidebar": "Collapse sidebar",
        "expandSidebar": "Expand sidebar"
      },
      "assistant": {
        "title": "AI assistant",
        "open": "Open AI assistant",
        "close": "Close AI assistant",
        "send": "Send",
        "placeholder": "Ask a question...",
        "welcome": "Hello, how can I help?",
        "question": "What tasks need attention today?",
        "tasks": "Three import/export tasks are running. Check the Import / Export panel for progress.",
        "unavailable": "The AI assistant is temporarily unavailable. Try again later."
      },
      "audit": {
        "listTitle": "Audit records",
        "filters": {
          "time": "Time",
          "actor": "Operator",
          "actionType": "Action type",
          "module": "Module",
          "result": "Result",
          "keyword": "Keyword",
          "keywordPlaceholder": "Search id, target, summary or operator",
          "search": "Search",
          "reset": "Reset",
          "all": "All",
          "settings": "Filter settings",
          "show": "Show ",
          "restore": "Restore defaults"
        },
        "columns": {
          "time": "Time",
          "actor": "Operator",
          "module": "Module",
          "actionType": "Action type",
          "target": "Target",
          "summary": "Summary",
          "result": "Result",
          "actions": "Actions",
          "settings": "Column settings"
        },
        "actions": {
          "detail": "Details",
          "export": "Export",
          "close": "Close"
        },
        "results": {
          "success": "Success",
          "failure": "Failure"
        },
        "actionTypes": {
          "login": "Sign-in",
          "view": "View",
          "create": "Create",
          "update": "Update",
          "delete": "Delete",
          "import": "Import",
          "export": "Export",
          "review": "Review",
          "grant": "Grant",
          "config": "Configure"
        },
        "modules": {
          "account": "Accounts & roles",
          "grant": "Grants",
          "audit": "Audit",
          "message": "Message center",
          "system": "System settings"
        },
        "roles": {
          "admin": "Administrator",
          "officer": "Officer",
          "owner": "Business owner"
        },
        "detail": {
          "title": "Audit details",
          "id": "Record ID",
          "time": "Time",
          "actor": "Operator",
          "module": "Module",
          "actionType": "Action type",
          "target": "Target",
          "summary": "Summary",
          "result": "Result"
        },
        "table": {
          "empty": "No audit records yet",
          "noMatch": "No audit records match the current filters",
          "pageSize": "Items per page",
          "navigation": "Audit records pagination"
        },
        "pagination": {
          "total": "{count} records in total",
          "perPage": "{count} / page",
          "previous": "Previous page",
          "next": "Next page",
          "jumpTo": "Go to",
          "totalPages": "/{count} pages"
        },
        "currentUser": "Current user",
        "export": {
          "empty": "No filtered audit records to export",
          "fail": "Export failed. Try again."
        },
        "exportNotice": {
          "title": "Export notice",
          "line1": "All audit records matching the current filters will be exported.",
          "line2": "The result can be viewed and downloaded in Import / Export – Export data.",
          "cancel": "Cancel",
          "confirm": "Export",
          "created": "Export task created. Download it in Import / Export – Export data."
        }
      },
      "taskCenter": {
        "title": "Import / Export",
        "tabs": {
          "import": "Import data",
          "download": "Export data"
        },
        "filters": {
          "module": "Module",
          "operator": "Operator",
          "time": "Time",
          "all": "All",
          "startDate": "Start date",
          "endDate": "End date",
          "search": "Search",
          "reset": "Reset"
        },
        "note": "Note: Exported data is kept on the platform for at most 30 days and is removed automatically afterwards.",
        "columns": {
          "module": "Module",
          "file": "File name",
          "operator": "Operator",
          "time": "Time",
          "stage": "Stage",
          "actions": "Actions"
        },
        "stages": {
          "processing": "Processing {progress}%",
          "importSuccess": "Total {total}, succeeded {ok}, failed {fail}",
          "partialFailPrefix": "Total {total}, succeeded {ok}, ",
          "partialFailCount": "{fail} failed",
          "importFailed": "Import failed",
          "exportSuccess": "Export succeeded",
          "exportFailed": "Export failed",
          "expired": "The file has expired and cannot be downloaded"
        },
        "actions": {
          "downloadFile": "Download file",
          "downloadErrorData": "Download error data",
          "noOperation": "——"
        },
        "empty": {
          "noRecord": "No data",
          "noMatch": "No matching content found"
        },
        "pagination": {
          "navigation": "Import / Export pagination",
          "total": "{count} records in total",
          "perPage": "{count} / page",
          "pageSizeAria": "Items per page",
          "previous": "Previous page",
          "next": "Next page",
          "jumpTo": "Go to",
          "totalPages": "/{count} pages",
          "invalidPage": "Enter a valid page number"
        },
        "fileNames": {
          "import": "Import",
          "export": "Export",
          "importError": "Import errors"
        },
        "modules": {
          "batteryDynamic": "Battery Dynamic Data",
          "account": "Accounts & roles",
          "grant": "Grants",
          "audit": "Audit",
          "message": "Message center",
          "system": "System settings"
        },
        "feedback": {
          "startDownload": "Download started"
        }
      },
      "nav": {
        "accounts": "Accounts & roles",
        "grants": "Grants"
      }
    }
  },
});

export default i18n;

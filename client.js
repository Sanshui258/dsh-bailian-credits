window.__ModuleLoader__.load({
  id: 'dsh-bailian-credits',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useRef, useState } = React;

    const API = '/api/bailian-credits';
    const NS = 'bailian-credits';
    const T = {
      text: 'var(--dsw-alias-label-primary, #e8eaed)',
      muted: 'var(--dsw-alias-label-secondary, rgba(235,235,235,.65))',
      weak: 'var(--dsw-alias-label-secondary, rgba(235,235,235,.65))',
      accent: 'var(--dsw-alias-brand-primary, #6ea8ff)',
      warn: 'var(--dsw-alias-state-warn-primary, #f0a020)',
      over: 'var(--dsw-alias-state-error-primary, #e05a5a)',
      ok: 'var(--dsw-alias-state-success-primary, #4ed17e)',
      idle: 'var(--dsw-alias-state-idle-primary, #9aa0a6)',
      border: 'var(--dsw-alias-border-l2, rgba(128,128,128,.25))',
      borderSubtle: 'var(--dsw-alias-border-l1, rgba(128,128,128,.16))',
      bgBase: 'var(--dsw-alias-bg-base, transparent)',
      bgLayer1: 'var(--dsw-alias-bg-layer-1, rgba(127,127,127,.06))',
      bgLayer2: 'var(--dsw-alias-bg-layer-2, rgba(127,127,127,.10))',
    };

    const ZH = {
      'settings.label': '百炼额度',
      'settings.title': '阿里云百炼 Token Plan 额度',
      'settings.desc': '通过百炼官方 CLI 控制台网关读取个人版 Token Plan 的剩余 Credits（带席位的团队版回退到 GetSubscriptionStats 接口）。AccessKey 只保存在 DSH 宿主凭据库，不会回传到浏览器。',
      'settings.hint': '当前配置的 sk-sp- 模型 API Key 不能查询额度；这里需要阿里云 AccessKey。个人版需授予 AliyunTokenPlanReadOnlyAccess、AliyunBSSReadOnlyAccess、modelstudio:GenerateCLIAccessToken，并在百炼控制台分配“订阅套餐”和“智能体-操作”页面权限。',
      'settings.ramLink': '打开阿里云 RAM 控制台',
      'settings.accessKeyId': 'AccessKey ID',
      'settings.accessKeySecret': 'AccessKey Secret',
      'settings.keepBlank': '留空表示保持不变。',
      'settings.save': '保存',
      'settings.clear': '清除',
      'settings.refresh': '立即刷新',
      'settings.saved': '已保存。',
      'settings.savedPartial': '已保存，但 AccessKey 配置不完整。',
      'settings.cleared': '已清除 AccessKey。',
      'settings.clearedEnvStillActive': '已清除插件保存的 AccessKey；当前仍由环境变量提供。',
      'settings.saving': '正在保存…',
      'settings.refreshing': '正在刷新…',
      'settings.configured': 'AccessKey 已配置',
      'settings.notConfigured': 'AccessKey 未配置',
      'settings.partial': 'AccessKey 配置不完整（需要 ID 和 Secret）',
      'settings.maskedId': '已配置：{value}',
      'settings.noData': '还没有查询到数据。配置 AccessKey 后会自动查询。',
      'settings.loading': '正在查询…',
      'settings.confirmClear': '确定清除已保存的阿里云 AccessKey 吗？',
      'settings.enterSomething': '请至少填写 AccessKey ID 或 AccessKey Secret。',
      'settings.bothRequired': '请同时填写 AccessKey ID 和 AccessKey Secret。',
      'settings.bothRequiredShort': '请同时填写 AccessKey ID 和 AccessKey Secret。',
      'settings.modelKeyNotAllowed': '这是模型 API Key，不能查询额度；需要阿里云 AccessKey。',
      'settings.unknown': '无法读取配置状态',
      'settings.envSource': '当前 AccessKey 来自环境变量，插件无法清除；请到设置环境变量的地方移除。',
      'settings.saveFailed': '保存失败：{message}',
      'settings.clearFailed': '清除失败：{message}',
      'settings.remaining': '剩余 Credits',
      'settings.total': '总额度',
      'settings.usedPercent': '已用',
      'settings.resetAt': '本周期重置',
      'settings.subEnd': '订阅结束',
      'settings.updatedAt': '更新时间',
      'settings.degraded': '显示上次成功结果：{message}',
      'widget.label': '百炼',
      'widget.value': '{remaining}/{total}',
      'widget.remainingOnly': '{remaining}',
      'widget.loading': '…',
      'widget.notConfigured': '未配置',
      'widget.partial': '配置不完整',
      'widget.setupCue': '去设置',
      'widget.error': '查询失败',
      'widget.title': '阿里云百炼 Token Plan\n剩余 {remaining} / {total} Credits（已用 {used}）\n本周期重置：{reset}\n更新时间：{updated}',
      'widget.titleRemainingOnly': '阿里云百炼 Token Plan\n剩余 {remaining} Credits\n更新时间：{updated}',
      'widget.titleNotConfigured': '阿里云百炼 Token Plan 额度尚未配置。请到「设置 → 百炼额度」填入阿里云 AccessKey。',
      'widget.titlePartial': '阿里云百炼 Token Plan 的 AccessKey 配置不完整：AccessKey ID 和 AccessKey Secret 都需要。请到「设置 → 百炼额度」补全。',
      'widget.titleLoading': '正在查询阿里云百炼 Token Plan 额度…',
      'widget.titleError': '查询阿里云百炼额度失败：{message}',
      'widget.titleStale': '{title}\n上次查询失败：{message}',
      'widget.popupTitle': '百炼额度详情',
      'widget.popupToday': '今日消耗（Tokens）',
      'widget.popupTodayCredits': '今日 Credits 消耗（估算）',
      'widget.popupTodayCreditsNote': '按本周期官方累计 Credits ÷ Tokens 的平均比例折算，仅供参考',
      'widget.popupTodayCreditsError': '今日 Credits 暂时无法估算：{message}',
      'widget.popupTodayCreditsUnavailable': '今日 Credits 暂时无法估算',
      'widget.popupTodayDate': '统计日期：{date}',
      'widget.popupTodayUnavailable': '今日用量统计暂不可用',
      'widget.popupTodayError': '今日用量查询失败：{message}',
      'widget.popupInput': '输入',
      'widget.popupOutput': '输出',
      'widget.popupCached': '其中缓存',
      'widget.popupPeriod': '本周期 Credits',
      'widget.popupRemaining': '剩余',
      'widget.popupUsed': '已用',
      'widget.popupReset': '下次重置',
      'widget.popupResetIn': '还有 {days} 天',
      'widget.popupEnd': '订阅结束',
      'widget.popupUpdated': '更新于 {time}',
      'widget.popupRefresh': '刷新',
      'widget.popupRefreshing': '刷新中…',
      'widget.popupClose': '关闭',
      'widget.popupFootnote': '今日 Credits 是按本周期官方累计 Credits ÷ 官方 Tokens 的混合平均折算估算，并非官方按日结算值。官方目前只提供本周期累计 Credits，没有按日官方拆分；今日 Tokens 来自官方用量详情，可能有少量延迟。',
      'widget.popupStale': '上次查询失败：{message}',
      'widget.popupNoData': '暂无数据，请先配置 AccessKey。',
      'widget.popupSeeSettings': '去设置',
      'widget.popupDataUnavailable': '暂无今日统计',
      'error.not-configured': '请先配置阿里云 AccessKey。',
      'error.network': '无法连接阿里云接口。',
      'error.auth': 'AccessKey 无效，或缺少 Token Plan 只读权限。',
      'error.auth-invalid': 'AccessKey ID 或 Secret 无效，请检查后重试。',
      'error.auth-permission': 'AccessKey 有效，但缺少查询所需的权限。',
      'error.api': '阿里云接口返回错误。',
      'error.parse': '阿里云接口返回了无法解析的内容。',
      'error.rate-limit': '阿里云接口限流，请稍后再试。',
      'error.http': '阿里云接口返回 HTTP 错误。',
      'error.internal': '查询时发生内部错误。',
      'error.cross-origin': '跨源请求被拒绝。',
      'error.content-type': '请求类型必须是 application/json。',
      'error.method': '请求方法不被允许。',
      'error.request': '请求参数无效。',
      'error.credentials': '无法保存 AccessKey。',
    };

    const EN = {
      'settings.label': 'Bailian credits',
      'settings.title': 'Alibaba Cloud Bailian Token Plan credits',
      'settings.desc': 'Reads remaining Credits for personal Token Plan through the official Bailian CLI console gateway (seat-based Team plans fall back to GetSubscriptionStats). The AccessKey stays in the DSH host credential store and never reaches the browser.',
      'settings.hint': 'The sk-sp- model API key cannot query quota; an Alibaba Cloud AccessKey is required. Personal plans need AliyunTokenPlanReadOnlyAccess, AliyunBSSReadOnlyAccess and modelstudio:GenerateCLIAccessToken, plus the 订阅套餐 and 智能体-操作 page permissions in the Bailian console.',
      'settings.ramLink': 'Open the Alibaba Cloud RAM console',
      'settings.accessKeyId': 'AccessKey ID',
      'settings.accessKeySecret': 'AccessKey secret',
      'settings.keepBlank': 'Leave blank to keep the current value.',
      'settings.save': 'Save',
      'settings.clear': 'Clear',
      'settings.refresh': 'Refresh now',
      'settings.saved': 'Saved.',
      'settings.savedPartial': 'Saved, but the AccessKey is incomplete.',
      'settings.cleared': 'AccessKey cleared.',
      'settings.clearedEnvStillActive': 'Cleared the stored AccessKey, but an environment variable still provides one.',
      'settings.saving': 'Saving…',
      'settings.refreshing': 'Refreshing…',
      'settings.configured': 'AccessKey configured',
      'settings.notConfigured': 'AccessKey not configured',
      'settings.partial': 'AccessKey is incomplete (ID and secret are both required)',
      'settings.maskedId': 'Configured: {value}',
      'settings.noData': 'No data yet. The plugin will query as soon as an AccessKey is configured.',
      'settings.loading': 'Querying…',
      'settings.confirmClear': 'Clear the saved Alibaba Cloud AccessKey?',
      'settings.enterSomething': 'Enter at least an AccessKey ID or AccessKey secret.',
      'settings.bothRequired': 'Enter both the AccessKey ID and AccessKey secret.',
      'settings.bothRequiredShort': 'Enter both the AccessKey ID and AccessKey secret.',
      'settings.modelKeyNotAllowed': 'That is a model API key and cannot query quota; an Alibaba Cloud AccessKey is required.',
      'settings.unknown': 'Could not read the credential state',
      'settings.envSource': 'The current AccessKey comes from environment variables and cannot be cleared by this plugin; remove it where the variable is set.',
      'settings.saveFailed': 'Save failed: {message}',
      'settings.clearFailed': 'Clear failed: {message}',
      'settings.remaining': 'Remaining Credits',
      'settings.total': 'Total Credits',
      'settings.usedPercent': 'Used',
      'settings.resetAt': 'Resets in this period',
      'settings.subEnd': 'Subscription ends',
      'settings.updatedAt': 'Updated',
      'settings.degraded': 'Showing the last good result: {message}',
      'widget.label': 'Bailian',
      'widget.value': '{remaining}/{total}',
      'widget.remainingOnly': '{remaining}',
      'widget.loading': '…',
      'widget.notConfigured': 'not configured',
      'widget.partial': 'incomplete setup',
      'widget.setupCue': 'open settings',
      'widget.error': 'query failed',
      'widget.title': 'Alibaba Cloud Bailian Token Plan\n{remaining} / {total} Credits remaining ({used} used)\nResets in this period: {reset}\nUpdated: {updated}',
      'widget.titleRemainingOnly': 'Alibaba Cloud Bailian Token Plan\n{remaining} Credits remaining\nUpdated: {updated}',
      'widget.titleNotConfigured': 'Alibaba Cloud Bailian Token Plan credits are not configured. Add an Alibaba Cloud AccessKey in Settings → Bailian credits.',
      'widget.titlePartial': 'The Alibaba Cloud Bailian Token Plan AccessKey is incomplete: both the AccessKey ID and AccessKey secret are required. Complete it in Settings → Bailian credits.',
      'widget.titleLoading': 'Querying Alibaba Cloud Bailian Token Plan credits…',
      'widget.titleError': 'Failed to query Bailian credits: {message}',
      'widget.titleStale': '{title}\nLast query failed: {message}',
      'widget.popupTitle': 'Bailian credits details',
      'widget.popupToday': "Today's usage (Tokens)",
      'widget.popupTodayCredits': "Today's Credits (estimated)",
      'widget.popupTodayCreditsNote': "Estimated from this cycle's official Credits ÷ Tokens average; for reference only",
      'widget.popupTodayCreditsError': "Could not estimate today's Credits: {message}",
      'widget.popupTodayCreditsUnavailable': "Today's Credits estimate is unavailable",
      'widget.popupTodayDate': 'Date: {date}',
      'widget.popupTodayUnavailable': "Today's usage is unavailable",
      'widget.popupTodayError': "Failed to query today's usage: {message}",
      'widget.popupInput': 'Input',
      'widget.popupOutput': 'Output',
      'widget.popupCached': 'Cached',
      'widget.popupPeriod': 'Credits this period',
      'widget.popupRemaining': 'Remaining',
      'widget.popupUsed': 'Used',
      'widget.popupReset': 'Next reset',
      'widget.popupResetIn': 'in {days} days',
      'widget.popupEnd': 'Subscription ends',
      'widget.popupUpdated': 'Updated {time}',
      'widget.popupRefresh': 'Refresh',
      'widget.popupRefreshing': 'Refreshing…',
      'widget.popupClose': 'Close',
      'widget.popupFootnote': "Today's Credits figure is an estimate from this cycle's official Credits ÷ official Tokens average; it is not an official daily settlement figure. The official API only exposes cycle-level Credits, not daily Credits. Today's Tokens come from the official usage details and may lag slightly.",
      'widget.popupStale': 'Last query failed: {message}',
      'widget.popupNoData': 'No data yet. Configure an AccessKey first.',
      'widget.popupSeeSettings': 'Open settings',
      'widget.popupDataUnavailable': 'No today statistics yet',
      'error.not-configured': 'Configure an Alibaba Cloud AccessKey first.',
      'error.network': 'Cannot reach the Alibaba Cloud API.',
      'error.auth': 'The AccessKey is invalid or lacks Token Plan read permission.',
      'error.auth-invalid': 'The AccessKey ID or secret is invalid; check and try again.',
      'error.auth-permission': 'The AccessKey is valid but lacks the required permission.',
      'error.api': 'The Alibaba Cloud API returned an error.',
      'error.parse': 'The Alibaba Cloud API returned an unreadable response.',
      'error.rate-limit': 'The Alibaba Cloud API is rate-limiting requests; try again later.',
      'error.http': 'The Alibaba Cloud API returned an HTTP error.',
      'error.internal': 'An internal error occurred while querying.',
      'error.cross-origin': 'Cross-origin request rejected.',
      'error.content-type': 'The request must use application/json.',
      'error.method': 'This request method is not allowed.',
      'error.request': 'The request parameters are invalid.',
      'error.credentials': 'Could not save the AccessKey.',
    };

    const MESSAGES = { zh: ZH, en: EN };
    let localeService = null;
    let activeTranslate = (key, params) => {
      const template = ZH[key] ?? key;
      if (!params) return template;
      return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
    };
    const tr = (key, params) => activeTranslate(key, params);

    const refreshHooks = new Set();
    function notifyRefresh() {
      for (const hook of refreshHooks) {
        try { hook(); } catch { /* ignore */ }
      }
    }

    function clampSeconds(value) {
      const n = Number(value);
      if (!Number.isFinite(n)) return 60;
      return Math.min(3600, Math.max(15, Math.round(n)));
    }

    function fmtNum(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
      try {
        return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
      } catch {
        return String(value);
      }
    }

    function fmtPercent(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
      return `${Math.round(value * 10) / 10}%`;
    }

    function fmtTime(ms) {
      if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return '—';
      try {
        return new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(ms));
      } catch {
        return new Date(ms).toLocaleString();
      }
    }

    function fmtDate(ms) {
      if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return '—';
      try {
        return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(ms));
      } catch {
        return new Date(ms).toLocaleDateString();
      }
    }

    function daysUntil(ms) {
      if (typeof ms !== 'number' || !Number.isFinite(ms)) return null;
      return Math.max(0, Math.ceil((ms - Date.now()) / 86400000));
    }

    function errorKindLabel(kind) {
      const key = `error.${kind}`;
      const label = tr(key);
      return label === key ? tr('error.internal') : label;
    }

    function describeHostError(error) {
      if (!error || typeof error !== 'object') return '';
      const kind = typeof error.kind === 'string' ? error.kind : 'internal';
      const base = errorKindLabel(kind);
      if (kind === 'not-configured') return base;
      const code = typeof error.code === 'string' && error.code !== '' ? ` [${error.code}]` : '';
      const message = typeof error.message === 'string' && error.message !== '' && error.message !== base ? `: ${error.message}` : '';
      return `${base}${code}${message}`;
    }

    function statusErrorText(status, fetchError) {
      if (status?.error) return describeHostError(status.error);
      if (fetchError) return `${errorKindLabel('network')}: ${fetchError}`;
      return '';
    }

    function useLocaleTick() {
      const [, setTick] = useState(0);
      useEffect(() => {
        if (!localeService || typeof localeService.subscribe !== 'function') return undefined;
        return localeService.subscribe(() => setTick((value) => value + 1));
      }, []);
    }

    function useStatus() {
      const [status, setStatus] = useState(null);
      const [fetchError, setFetchError] = useState(null);
      const [loading, setLoading] = useState(false);
      const requestRef = useRef({ seq: 0, controller: null });

      useEffect(() => () => {
        requestRef.current.controller?.abort?.();
      }, []);

      const load = useCallback(async (force = false) => {
        const seq = ++requestRef.current.seq;
        requestRef.current.controller?.abort?.();
        const controller = new AbortController();
        requestRef.current.controller = controller;
        setLoading(true);
        try {
          const response = await fetch(`${API}/status${force ? '?force=1' : ''}`, {
            credentials: 'same-origin',
            cache: 'no-store',
            headers: { accept: 'application/json' },
            signal: controller.signal,
          });
          let body = null;
          try { body = await response.json(); } catch { body = null; }
          if (!response.ok) {
            const message = body?.error?.message ?? body?.error ?? `HTTP ${response.status}`;
            throw new Error(typeof message === 'string' ? message : `HTTP ${response.status}`);
          }
          if (seq !== requestRef.current.seq) return;
          setStatus(body);
          setFetchError(null);
        } catch (error) {
          if (controller.signal.aborted) return;
          if (seq !== requestRef.current.seq) return;
          setFetchError(String(error?.message ?? error));
        } finally {
          if (seq === requestRef.current.seq) setLoading(false);
        }
      }, []);

      return { status, fetchError, loading, load };
    }

    function CreditsDetails({ data, status, loading, errorText, stale, onClose, onRefresh, bottom }) {
      useLocaleTick();
      const today = data?.todayUsage ?? null;
      const todayError = data?.todayError ?? null;
      const resetMs = data?.resetAt;
      const resetDays = daysUntil(resetMs);
      const resetText = typeof resetMs === 'number' && Number.isFinite(resetMs) && resetMs > 0
        ? `${fmtTime(resetMs)}${resetDays === null ? '' : ` · ${tr('widget.popupResetIn', { days: resetDays })}`}`
        : '—';
      const stop = (event) => { event.stopPropagation(); };
      const labelStyle = { fontSize: 11, lineHeight: '16px', color: T.muted };
      const buttonStyle = {
        border: 0,
        borderRadius: 6,
        background: T.bgLayer2,
        color: T.text,
        padding: '4px 8px',
        font: 'inherit',
        fontSize: 11,
        lineHeight: '16px',
        cursor: loading ? 'default' : 'pointer',
        opacity: loading ? 0.55 : 1,
      };
      const gridStyle = {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: 10,
        marginTop: 8,
      };

      const header = h('div', {
        style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 },
      },
        h('strong', { style: { fontSize: 14, lineHeight: '20px' } }, tr('widget.popupTitle')),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
          h('button', {
            type: 'button',
            onClick: onRefresh,
            disabled: loading === true,
            style: buttonStyle,
          }, loading ? tr('widget.popupRefreshing') : tr('widget.popupRefresh')),
          h('button', {
            type: 'button',
            onClick: onClose,
            'aria-label': tr('widget.popupClose'),
            title: tr('widget.popupClose'),
            style: buttonStyle,
          }, '×')));

      if (!data) {
        return h('div', {
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': tr('widget.popupTitle'),
          'data-testid': 'bailian-credits-popover',
          style: {
            position: 'fixed',
            left: '50%',
            bottom,
            transform: 'translateX(-50%)',
            width: 'min(380px, calc(100vw - 24px))',
            maxHeight: 'min(72vh, 560px)',
            overflowY: 'auto',
            padding: '14px 16px 12px',
            border: `1px solid ${T.border}`,
            borderRadius: 12,
            background: 'var(--dsw-alias-bg-overlay, #23252a)',
            color: T.text,
            boxShadow: '0 12px 40px rgba(0, 0, 0, .28)',
            boxSizing: 'border-box',
            font: 'inherit',
            fontSize: 12,
            lineHeight: '18px',
            zIndex: 2147483001,
          },
          onMouseDown: stop,
          onClick: stop,
        },
          header,
          h('p', { style: { margin: '8px 0 0', color: T.muted } }, errorText || tr('widget.popupNoData')));
      }

      const todayValue = today && typeof today.totalTokens === 'number' && Number.isFinite(today.totalTokens)
        ? fmtNum(today.totalTokens)
        : '—';
      const todayCredits = data.todayCredits ?? null;
      const todayCreditsError = data.todayCreditsError ?? null;
      const todayCreditsValue = todayCredits && typeof todayCredits.estimatedCredits === 'number' && Number.isFinite(todayCredits.estimatedCredits)
        ? `≈ ${fmtNum(todayCredits.estimatedCredits)}`
        : '—';
      const todayCreditsNote = todayCreditsError
        ? tr('widget.popupTodayCreditsError', { message: describeHostError(todayCreditsError) })
        : todayCredits && todayCredits.estimatedCredits !== undefined
          ? tr('widget.popupTodayCreditsNote')
          : tr('widget.popupTodayCreditsUnavailable');
      const cacheHit = today && typeof today.cachedTokens === 'number' && typeof today.inputTokens === 'number' && today.inputTokens > 0
        ? ` (${fmtPercent((today.cachedTokens / today.inputTokens) * 100)})`
        : '';
      const todayBlock = today
        ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 12px', borderRadius: 8, background: T.bgLayer2 } },
          h('div', { style: labelStyle }, tr('widget.popupTodayCredits')),
          h('div', { style: { fontSize: 22, fontWeight: 600, lineHeight: '28px', marginTop: -4 } }, todayCreditsValue),
          h('div', { style: { fontSize: 10, lineHeight: '15px', color: T.muted, overflowWrap: 'anywhere' } }, todayCreditsNote),
          h('div', { style: { height: 1, background: T.borderSubtle, margin: '2px 0' } }),
          h('div', { style: labelStyle }, tr('widget.popupToday')),
          h('div', { style: { fontSize: 22, fontWeight: 600, lineHeight: '28px', marginTop: -4 } }, todayValue),
          h('div', { style: labelStyle }, tr('widget.popupTodayDate', { date: fmtDate(today.startTime) })),
          h('div', { style: gridStyle },
            h(Stat, { label: tr('widget.popupInput'), value: fmtNum(today.inputTokens) }),
            h(Stat, { label: tr('widget.popupOutput'), value: fmtNum(today.outputTokens) }),
            h(Stat, { label: tr('widget.popupCached'), value: `${fmtNum(today.cachedTokens)}${cacheHit}` })))
        : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, padding: '10px 12px', borderRadius: 8, background: T.bgLayer2 } },
          h('div', { style: { fontSize: 13, fontWeight: 600, lineHeight: '18px' } }, tr('widget.popupToday')),
          h('div', { style: labelStyle }, todayError
            ? tr('widget.popupTodayError', { message: describeHostError(todayError) })
            : tr('widget.popupTodayUnavailable')));

      return h('div', {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': tr('widget.popupTitle'),
        'data-testid': 'bailian-credits-popover',
        style: {
          position: 'fixed',
          left: '50%',
          bottom,
          transform: 'translateX(-50%)',
          width: 'min(380px, calc(100vw - 24px))',
          maxHeight: 'min(72vh, 560px)',
          overflowY: 'auto',
          padding: '14px 16px 12px',
          border: `1px solid ${T.border}`,
          borderRadius: 12,
          background: 'var(--dsw-alias-bg-overlay, #23252a)',
          color: T.text,
          boxShadow: '0 12px 40px rgba(0, 0, 0, .28)',
          boxSizing: 'border-box',
          font: 'inherit',
          fontSize: 12,
          lineHeight: '18px',
          zIndex: 2147483001,
        },
        onMouseDown: stop,
        onClick: stop,
      },
        header,
        todayBlock,
        h('div', { style: { height: 1, background: T.borderSubtle, margin: '12px 0' } }),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
          h('div', { style: labelStyle }, tr('widget.popupPeriod')),
          h('div', { style: { fontSize: 18, fontWeight: 600, lineHeight: '24px' } },
            `${tr('widget.popupRemaining')} ${fmtNum(data.remainingCredits)} / ${fmtNum(data.totalCredits)}`),
          h('div', { style: labelStyle }, `${tr('widget.popupUsed')} ${fmtNum(data.usedCredits)} · ${fmtPercent(data.usedPercent)}`)),
        h('div', {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginTop: 10,
            padding: '8px 10px',
            borderRadius: 8,
            background: T.bgLayer2,
          },
        },
          h('span', { style: labelStyle }, tr('widget.popupReset')),
          h('strong', { style: { fontSize: 13, fontWeight: 600, textAlign: 'right' } }, resetText)),
        h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 8 } },
          h('span', { style: labelStyle }, tr('widget.popupEnd')),
          h('span', { style: { fontSize: 11, color: T.muted } }, fmtTime(data.subscriptionEndTime))),
        stale && errorText
          ? h('div', { style: { marginTop: 8, color: T.over, fontSize: 11, overflowWrap: 'anywhere' } },
            tr('widget.popupStale', { message: errorText }))
          : null,
        h('div', {
          style: {
            marginTop: 10,
            paddingTop: 8,
            borderTop: `1px solid ${T.borderSubtle}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          },
        },
          h('div', { style: { fontSize: 10, lineHeight: '15px', color: T.muted, overflowWrap: 'anywhere' } },
            tr('widget.popupFootnote')),
          status?.fetchedAt
            ? h('div', { style: { fontSize: 10, lineHeight: '15px', color: T.muted } },
              tr('widget.popupUpdated', { time: fmtTime(status.fetchedAt) }))
            : null));
    }

    function CreditsWidget({ useDocumentPortal }) {
      useLocaleTick();
      const { status, fetchError, loading, load } = useStatus();
      const [hover, setHover] = useState(false);
      const [open, setOpen] = useState(false);
      const [anchor, setAnchor] = useState(null);
      const Portal = typeof useDocumentPortal === 'function' ? useDocumentPortal() : null;

      useEffect(() => {
        void load(false);
      }, [load]);

      useEffect(() => {
        refreshHooks.add(load);
        return () => { refreshHooks.delete(load); };
      }, [load]);

      useEffect(() => {
        const seconds = clampSeconds(status?.refreshSeconds);
        const timer = window.setInterval(() => {
          if (!document.hidden) void load(false);
        }, seconds * 1000);
        const onVisibility = () => {
          if (!document.hidden) void load(false);
        };
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
          window.clearInterval(timer);
          document.removeEventListener('visibilitychange', onVisibility);
        };
      }, [load, status?.refreshSeconds]);

      useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => { window.removeEventListener('keydown', onKeyDown); };
      }, [open]);

      const hasId = Boolean(status?.configured?.accessKeyId);
      const hasSecret = Boolean(status?.configured?.accessKeySecret);
      const configured = hasId && hasSecret;
      const anyConfigured = hasId || hasSecret;
      const data = status?.data ?? null;
      const stale = Boolean(status?.stale) || Boolean(fetchError);
      const errorText = statusErrorText(status, fetchError);
      let label;
      let title;
      let dotColor = T.idle;

      if (status === null && fetchError) {
        label = tr('widget.error');
        title = tr('widget.titleError', { message: errorText });
        dotColor = T.over;
      } else if (status === null) {
        label = tr('widget.loading');
        title = tr('widget.titleLoading');
        dotColor = T.accent;
      } else if (!configured) {
        label = anyConfigured ? tr('widget.partial') : tr('widget.notConfigured');
        title = anyConfigured ? tr('widget.titlePartial') : tr('widget.titleNotConfigured');
        dotColor = anyConfigured ? T.warn : T.idle;
      } else if (data) {
        const remaining = fmtNum(data.remainingCredits);
        const total = fmtNum(data.totalCredits);
        const hasTotal = typeof data.totalCredits === 'number' && Number.isFinite(data.totalCredits);
        label = hasTotal
          ? tr('widget.value', { remaining, total })
          : tr('widget.remainingOnly', { remaining });
        const baseTitle = hasTotal
          ? tr('widget.title', {
            remaining,
            total,
            used: fmtPercent(data.usedPercent),
            reset: fmtTime(data.resetAt),
            updated: fmtTime(status?.fetchedAt),
          })
          : tr('widget.titleRemainingOnly', { remaining, updated: fmtTime(status?.fetchedAt) });
        title = stale && errorText ? tr('widget.titleStale', { title: baseTitle, message: errorText }) : baseTitle;
        dotColor = stale ? T.over : T.ok;
      } else if (loading) {
        label = tr('widget.loading');
        title = tr('widget.titleLoading');
        dotColor = T.accent;
      } else {
        label = tr('widget.error');
        title = tr('widget.titleError', { message: errorText || errorKindLabel('internal') });
        dotColor = T.over;
      }

      if (status !== null && !configured) {
        label = `${label} · ${tr('widget.setupCue')}`;
      }
      if (loading) {
        dotColor = T.accent;
        if (data) label = `${label} …`;
      }

      const buttonStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        height: 32,
        maxWidth: 220,
        padding: '0 8px',
        border: 0,
        borderRadius: 8,
        background: hover ? 'color-mix(in srgb, var(--dsw-alias-label-primary, currentColor) 6%, transparent)' : 'transparent',
        color: T.text,
        font: 'inherit',
        fontSize: 12,
        lineHeight: '16px',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        flex: '0 1 auto',
        minWidth: 0,
        overflow: 'hidden',
      };

      const button = h('button', {
        type: 'button',
        title,
        'aria-label': title,
        'aria-haspopup': 'dialog',
        'aria-expanded': open ? 'true' : 'false',
        'data-testid': 'bailian-credits-widget',
        onClick: (event) => {
          if (open) {
            setOpen(false);
            return;
          }
          const rect = event.currentTarget.getBoundingClientRect();
          setAnchor({ top: rect.top });
          setOpen(true);
          void load(true);
        },
        onMouseEnter: () => setHover(true),
        onMouseLeave: () => setHover(false),
        style: buttonStyle,
      },
        h('span', {
          'aria-hidden': true,
          style: {
            width: 6,
            height: 6,
            borderRadius: '50%',
            flex: '0 0 auto',
            background: dotColor,
          },
        }),
        h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis' } }, `${tr('widget.label')} ${label}`),
        h('span', { 'aria-hidden': true, style: { flex: '0 0 auto', fontSize: 10, color: T.muted } }, '▾'));

      if (!open) return button;

      const viewportHeight = typeof window === 'object' && window !== null && typeof window.innerHeight === 'number'
        ? window.innerHeight
        : 0;
      const bottom = anchor && viewportHeight > 0 ? Math.max(12, viewportHeight - anchor.top + 8) : 64;
      const close = () => setOpen(false);
      const overlay = h('div', {
        role: 'presentation',
        onClick: close,
        style: { position: 'fixed', inset: 0, zIndex: 2147483000 },
      }, h(CreditsDetails, {
        data,
        status,
        loading,
        errorText,
        stale,
        onClose: close,
        onRefresh: () => { void load(true); },
        bottom,
      }));

      return h(React.Fragment, null, button, Portal ? h(Portal, null, overlay) : overlay);
    }

    function Stat({ label, value }) {
      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 } },
        h('span', { style: { fontSize: 11, lineHeight: '16px', color: T.muted } }, label),
        h('span', { style: { fontSize: 14, lineHeight: '20px', color: T.text, overflowWrap: 'anywhere' } }, value));
    }

    function SettingsPage() {
      useLocaleTick();
      const { status, fetchError, loading, load } = useStatus();
      const [accessKeyId, setAccessKeyId] = useState('');
      const [accessKeySecret, setAccessKeySecret] = useState('');
      const [saving, setSaving] = useState(false);
      const [message, setMessage] = useState('');
      const [messageKind, setMessageKind] = useState('ok');

      useEffect(() => { void load(false); }, [load]);

      const hasId = Boolean(status?.configured?.accessKeyId);
      const hasSecret = Boolean(status?.configured?.accessKeySecret);
      const configured = hasId && hasSecret;
      const anyConfigured = hasId || hasSecret;
      const source = status?.configured?.source ?? null;
      const requireBoth = source !== 'plugin' || !configured;
      const canClear = anyConfigured && source === 'plugin';
      const statusKnown = status !== null;
      const statusLabel = !statusKnown
        ? (fetchError ? tr('settings.unknown') : tr('settings.loading'))
        : configured
          ? tr('settings.configured')
          : anyConfigured
            ? tr('settings.partial')
            : tr('settings.notConfigured');
      const statusDot = !statusKnown
        ? (fetchError ? T.over : T.accent)
        : configured
          ? T.ok
          : anyConfigured
            ? T.warn
            : T.idle;
      const data = status?.data ?? null;
      const errorText = statusErrorText(status, fetchError);
      const idValue = accessKeyId.trim();
      const secretValue = accessKeySecret.trim();
      const saveDisabled = saving
        || (idValue === '' && secretValue === '')
        || (requireBoth && (idValue === '' || secretValue === ''));

      const save = async () => {
        if (saving) return;
        const id = accessKeyId.trim();
        const secret = accessKeySecret.trim();
        if (id === '' && secret === '') {
          setMessageKind('error');
          setMessage(tr('settings.enterSomething'));
          return;
        }
        if (id.startsWith('sk-') || secret.startsWith('sk-')) {
          setMessageKind('error');
          setMessage(tr('settings.modelKeyNotAllowed'));
          return;
        }
        if (requireBoth && (id === '' || secret === '')) {
          setMessageKind('error');
          setMessage(tr('settings.bothRequired'));
          return;
        }
        setSaving(true);
        setMessage('');
        try {
          const body = {};
          if (id !== '') body.accessKeyId = id;
          if (secret !== '') body.accessKeySecret = secret;
          const response = await fetch(`${API}/credentials`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body),
          });
          const result = await response.json().catch(() => null);
          if (!response.ok || !result?.ok) {
            throw new Error(result?.error?.message || `HTTP ${response.status}`);
          }
          const complete = Boolean(result.configured?.accessKeyId && result.configured?.accessKeySecret);
          setAccessKeyId('');
          setAccessKeySecret('');
          setMessageKind('ok');
          setMessage(complete ? tr('settings.saved') : tr('settings.savedPartial'));
          notifyRefresh();
          await load(true);
        } catch (error) {
          setMessageKind('error');
          setMessage(tr('settings.saveFailed', { message: String(error?.message ?? error) }));
        } finally {
          setSaving(false);
        }
      };

      const clear = async () => {
        if (saving || !canClear) return;
        if (!window.confirm(tr('settings.confirmClear'))) return;
        setSaving(true);
        setMessage('');
        try {
          const response = await fetch(`${API}/credentials`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ clear: true }),
          });
          const result = await response.json().catch(() => null);
          if (!response.ok || !result?.ok) {
            throw new Error(result?.error?.message || `HTTP ${response.status}`);
          }
          const still = Boolean(result.configured?.accessKeyId && result.configured?.accessKeySecret);
          setMessageKind('ok');
          setMessage(still ? tr('settings.clearedEnvStillActive') : tr('settings.cleared'));
          notifyRefresh();
          await load(true);
        } catch (error) {
          setMessageKind('error');
          setMessage(tr('settings.clearFailed', { message: String(error?.message ?? error) }));
        } finally {
          setSaving(false);
        }
      };

      const pageStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: '4px 0 24px',
        color: T.text,
        maxWidth: 720,
      };
      const titleStyle = { fontSize: 16, fontWeight: 600, lineHeight: '22px' };
      const paragraphStyle = { margin: 0, fontSize: 13, lineHeight: '20px', color: T.muted };
      const hintStyle = { margin: 0, fontSize: 12, lineHeight: '18px', color: T.weak };
      const cardStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: 12,
        border: `1px solid ${T.borderSubtle}`,
        borderRadius: 10,
        background: T.bgLayer1,
      };
      const statusRowStyle = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: 13, lineHeight: '20px' };
      const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 };
      const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 5 };
      const labelStyle = { fontSize: 12, lineHeight: '16px', color: T.muted };
      const inputStyle = {
        width: '100%',
        boxSizing: 'border-box',
        height: 34,
        padding: '0 10px',
        borderRadius: 8,
        border: `1px solid ${T.border}`,
        background: T.bgBase,
        color: T.text,
        font: 'inherit',
        fontSize: 13,
      };
      const actionsStyle = { display: 'flex', flexWrap: 'wrap', gap: 8 };
      const buttonBase = {
        height: 32,
        padding: '0 12px',
        borderRadius: 8,
        border: `1px solid ${T.border}`,
        background: T.bgLayer2,
        color: T.text,
        font: 'inherit',
        fontSize: 13,
        cursor: 'pointer',
      };
      const messageStyle = { margin: 0, fontSize: 12, lineHeight: '18px', color: T.muted };
      const errorStyle = { margin: 0, fontSize: 12, lineHeight: '18px', color: T.over };

      return h('section', { 'data-testid': 'bailian-credits-settings', style: pageStyle },
        h('h2', { style: { ...titleStyle, margin: 0 } }, tr('settings.title')),
        h('p', { style: paragraphStyle }, tr('settings.desc')),
        h('p', { style: hintStyle }, tr('settings.hint')),
        h('p', { style: hintStyle },
          h('a', {
            href: 'https://ram.console.aliyun.com/users',
            target: '_blank',
            rel: 'noreferrer',
            style: { color: T.accent },
          }, tr('settings.ramLink'))),
        h('div', { style: cardStyle },
          h('div', { style: statusRowStyle },
            h('span', {
              'aria-hidden': true,
              style: { width: 8, height: 8, borderRadius: '50%', background: statusDot, flex: '0 0 auto' },
            }),
            h('span', null, statusLabel),
            status?.configured?.maskedAccessKeyId
              ? h('span', { style: { color: T.muted, fontSize: 12 } }, tr('settings.maskedId', { value: status.configured.maskedAccessKeyId }))
              : null),
          source === 'environment' && configured
            ? h('p', { style: hintStyle }, tr('settings.envSource'))
            : null,
          data
            ? h('div', { style: gridStyle },
              h(Stat, { label: tr('settings.remaining'), value: fmtNum(data.remainingCredits) }),
              h(Stat, { label: tr('settings.total'), value: fmtNum(data.totalCredits) }),
              h(Stat, { label: tr('settings.usedPercent'), value: fmtPercent(data.usedPercent) }),
              h(Stat, { label: tr('settings.resetAt'), value: fmtTime(data.resetAt) }),
              h(Stat, { label: tr('settings.subEnd'), value: fmtTime(data.subscriptionEndTime) }),
              h(Stat, { label: tr('settings.updatedAt'), value: fmtTime(status?.fetchedAt) }))
            : h('p', { style: { ...paragraphStyle, color: T.weak } }, loading ? tr('settings.loading') : tr('settings.noData')),
          errorText
            ? h('p', { role: 'alert', style: errorStyle }, data ? tr('settings.degraded', { message: errorText }) : errorText)
            : null),
        h('div', { style: fieldStyle },
          h('label', { htmlFor: 'bailian-credits-access-key-id', style: labelStyle }, tr('settings.accessKeyId')),
          h('input', {
            id: 'bailian-credits-access-key-id',
            type: 'text',
            value: accessKeyId,
            autoComplete: 'off',
            spellCheck: false,
            onChange: (event) => setAccessKeyId(event.target.value),
            style: inputStyle,
          })),
        h('div', { style: fieldStyle },
          h('label', { htmlFor: 'bailian-credits-access-key-secret', style: labelStyle }, tr('settings.accessKeySecret')),
          h('input', {
            id: 'bailian-credits-access-key-secret',
            type: 'password',
            value: accessKeySecret,
            autoComplete: 'new-password',
            spellCheck: false,
            onChange: (event) => setAccessKeySecret(event.target.value),
            style: inputStyle,
          })),
        h('p', { style: hintStyle }, requireBoth ? tr('settings.bothRequiredShort') : tr('settings.keepBlank')),
        h('div', { style: actionsStyle },
          h('button', {
            type: 'button',
            onClick: () => { void save(); },
            disabled: saveDisabled,
            style: { ...buttonBase, opacity: saveDisabled ? 0.5 : 1 },
          }, saving ? tr('settings.saving') : tr('settings.save')),
          h('button', {
            type: 'button',
            onClick: () => { void clear(); },
            disabled: saving || !canClear,
            style: { ...buttonBase, color: T.over, opacity: saving || !canClear ? 0.5 : 1 },
          }, tr('settings.clear')),
          h('button', {
            type: 'button',
            onClick: () => { void load(true); },
            disabled: loading,
            style: { ...buttonBase, opacity: loading ? 0.5 : 1 },
          }, loading ? tr('settings.refreshing') : tr('settings.refresh'))),
        message
          ? h('p', {
            role: messageKind === 'error' ? 'alert' : 'status',
            style: { ...messageStyle, color: messageKind === 'error' ? T.over : T.muted },
          }, message)
          : null);
    }

    function apply(ctx) {
      const locale = ctx.locale ?? (typeof ctx.get === 'function' ? ctx.get('locale') : undefined);
      if (locale !== undefined) {
        localeService = locale;
        try {
          if (typeof ctx.effect === 'function') {
            ctx.effect(() => locale.register(NS, MESSAGES), 'bailian-credits: locale');
          } else {
            locale.register(NS, MESSAGES);
          }
          if (typeof locale.bind === 'function') activeTranslate = locale.bind(NS);
        } catch { /* keep the built-in Chinese fallback */ }
      }

      const slots = typeof ctx.get === 'function' ? ctx.get('slots') : ctx.slots;
      if (slots === undefined || typeof slots.inject !== 'function') return;

      slots.inject('conversation.composer.dock', () => slots.register({
        name: 'conversation.composer.dock',
        id: 'bailian-credits',
        order: 2,
        label: () => tr('widget.label'),
      }, CreditsWidget));

      slots.inject('settings.section', () => slots.register({
        name: 'settings.section',
        id: 'bailian-credits',
        order: 41,
        label: () => tr('settings.label'),
      }, SettingsPage));
    }

    return {
      name: 'dsh-bailian-credits',
      inject: ['slots', 'locale'],
      apply,
    };
  },
});

import crypto from 'node:crypto';

export const name = 'bailian-credits';
export const inject = ['credentials', 'webServer'];

const STORE_ACCESS_KEY_ID_REF = 'BAILIAN_CREDITS_ACCESS_KEY_ID';
const STORE_ACCESS_KEY_SECRET_REF = 'BAILIAN_CREDITS_ACCESS_KEY_SECRET';
const ENV_ACCESS_KEY_ID_REF = 'ALIBABA_CLOUD_ACCESS_KEY_ID';
const ENV_ACCESS_KEY_SECRET_REF = 'ALIBABA_CLOUD_ACCESS_KEY_SECRET';
const API_HOST = 'modelstudio.cn-beijing.aliyuncs.com';
const API_PATH = '/tokenplan/subscription/stats';
const API_ACTION = 'GetSubscriptionStats';
const API_VERSION = '2026-02-10';
const CLI_TOKEN_PATH = '/modelstudio/cli/generateAccessToken';
const CLI_TOKEN_ACTION = 'GenerateCLIAccessToken';
const CLI_TOKEN_CACHE_MS = 20 * 60_000;
const GATEWAY_ORIGIN = 'https://bailian-cs.console.aliyun.com';
const GATEWAY_ACTION = 'BroadScopeAspnGateway';
const GATEWAY_API_PREFIX = 'zeldaHttp.apikeyMgr./tokenplan/personal/api/v2';
const TELEMETRY_TODAY_API = 'zeldaEasy.bailian-telemetry.platform-model.getModelStatistic';
const GATEWAY_REGION = 'cn-beijing';
const ROUTE_PREFIX = '/api/bailian-credits';
const DEFAULT_REFRESH_SECONDS = 60;
const CACHE_MS = 25_000;
const REQUEST_TIMEOUT_MS = 15_000;

function clampRefreshSeconds(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_REFRESH_SECONDS;
  return Math.min(3600, Math.max(15, Math.round(n)));
}

function sha256Hex(input) {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

function hmacSha256Hex(key, input) {
  return crypto.createHmac('sha256', key).update(input, 'utf8').digest('hex');
}

function encodeRfc3986(value) {
  return encodeURIComponent(String(value ?? '')).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
}

/**
 * ACS3-HMAC-SHA256 signer for the Alibaba Cloud Model Studio OpenAPI.
 * GET requests (GetSubscriptionStats) sign no content-type; POST requests
 * (GenerateCLIAccessToken) include the application/json content-type header.
 */
export function signAcs3Request({
  accessKeyId,
  accessKeySecret,
  securityToken = '',
  action,
  version,
  host,
  pathname = '/',
  method = 'GET',
  query = {},
  body = '',
  now = new Date(),
  nonce = crypto.randomUUID(),
}) {
  if (!accessKeyId || !accessKeySecret) throw new Error('missing AccessKey');
  const upperMethod = String(method || 'GET').toUpperCase();
  const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
  const xDate = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const payloadHash = sha256Hex(bodyStr);

  const headers = {
    host,
    'x-acs-action': action,
    'x-acs-version': version,
    'x-acs-date': xDate,
    'x-acs-signature-nonce': nonce,
    'x-acs-content-sha256': payloadHash,
  };
  if (bodyStr !== '' || upperMethod !== 'GET') headers['content-type'] = 'application/json';
  if (securityToken) headers['x-acs-security-token'] = securityToken;

  const signedHeaderNames = Object.keys(headers)
    .filter((key) => key === 'host' || key === 'content-type' || key.startsWith('x-acs-'))
    .sort();
  const canonicalHeaders = `${signedHeaderNames.map((key) => `${key}:${headers[key]}`).join('\n')}\n`;
  const signedHeaders = signedHeaderNames.join(';');

  const queryString = Object.entries(query ?? {})
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => [encodeRfc3986(key), encodeRfc3986(value)])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  const canonicalRequest = [
    upperMethod,
    pathname || '/',
    queryString,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const algorithm = 'ACS3-HMAC-SHA256';
  const stringToSign = `${algorithm}\n${sha256Hex(canonicalRequest)}`;
  const signature = hmacSha256Hex(accessKeySecret, stringToSign);
  headers.authorization = `${algorithm} Credential=${accessKeyId},SignedHeaders=${signedHeaders},Signature=${signature}`;

  return {
    url: `https://${host}${pathname || '/'}${queryString ? `?${queryString}` : ''}`,
    headers,
  };
}

function numberOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function sumOrNull(items, key) {
  if (items.length === 0) return null;
  let total = 0;
  for (const item of items) {
    const value = item[key];
    if (value === null) return null;
    total += value;
  }
  return total;
}

export function normalizeStats(payload) {
  const data = payload?.Data ?? {};
  const rawItems = Array.isArray(data.Items) ? data.Items : [];
  const items = rawItems.map((raw) => ({
    seatType: typeof raw?.SeatType === 'string' ? raw.SeatType : null,
    seatRefreshTime: numberOrNull(raw?.SeatRefreshTime),
    totalSeats: numberOrNull(raw?.TotalSeats),
    assignedSeats: numberOrNull(raw?.AssignedSeats),
    seatCredits: numberOrNull(raw?.SeatCredits),
    seatRemainingCredits: numberOrNull(raw?.SeatRemainingCredits),
  }));
  const totalCredits = sumOrNull(items, 'seatCredits');
  const remainingCredits = sumOrNull(items, 'seatRemainingCredits');
  const usedCredits = totalCredits !== null && remainingCredits !== null ? totalCredits - remainingCredits : null;
  const rawUsedPercent = totalCredits !== null && totalCredits > 0 && usedCredits !== null
    ? (usedCredits / totalCredits) * 100
    : null;
  const usedPercent = rawUsedPercent === null ? null : Math.min(100, Math.max(0, rawUsedPercent));
  const rawRemainingPercent = totalCredits !== null && totalCredits > 0 && remainingCredits !== null
    ? (remainingCredits / totalCredits) * 100
    : null;
  const remainingPercent = rawRemainingPercent === null ? null : Math.min(100, Math.max(0, rawRemainingPercent));
  const resetTimes = items.map((item) => item.seatRefreshTime).filter((value) => value !== null);

  return {
    totalCredits,
    remainingCredits,
    usedCredits: usedCredits === null ? null : Math.max(0, usedCredits),
    usedPercent,
    remainingPercent,
    totalSeats: sumOrNull(items, 'totalSeats'),
    assignedSeats: sumOrNull(items, 'assignedSeats'),
    subscriptionStartTime: numberOrNull(data.SubscriptionStartTime),
    subscriptionEndTime: numberOrNull(data.SubscriptionEndTime),
    resetAt: resetTimes.length > 0 ? Math.max(...resetTimes) : null,
    items,
  };
}

function clampPercent(value) {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(100, Math.max(0, n));
}

/**
 * Normalize the personal Token Plan usage returned by the Bailian CLI console
 * gateway. Usage percentages in that response are fractions (0.27 = 27%).
 */
export function normalizeGatewayStats(usage, quotaConfig = null, subscription = null) {
  const data = usage && typeof usage === 'object' ? usage : {};
  const rawFraction = numberOrNull(data.per1MonthPercentage);
  let usedPercent = rawFraction === null ? null : clampPercent(rawFraction * 100);
  const promoTotal = numberOrNull(data.promoTotalCredits) ?? 0;
  const promoUsed = numberOrNull(data.promoUsedCredits) ?? 0;
  let monthlyTotal = numberOrNull(data.per1MonthTotalCredits);
  if (monthlyTotal === null) {
    const spec = typeof subscription?.specCode === 'string' ? subscription.specCode : '';
    monthlyTotal = numberOrNull(quotaConfig?.[spec]?.monthly);
  }
  const totalCredits = monthlyTotal === null ? null : monthlyTotal + promoTotal;
  let usedCredits = numberOrNull(data.per1MonthUsedCredits);
  if (usedCredits !== null) usedCredits += promoUsed;
  if (usedPercent === null && totalCredits !== null && totalCredits > 0 && usedCredits !== null) {
    usedPercent = clampPercent((usedCredits / totalCredits) * 100);
  }
  if (usedCredits === null && totalCredits !== null && usedPercent !== null) {
    usedCredits = (totalCredits * usedPercent) / 100;
  }
  const remainingCredits = totalCredits !== null && usedCredits !== null
    ? Math.max(0, totalCredits - usedCredits)
    : null;
  const remainingPercent = usedPercent === null ? null : clampPercent(100 - usedPercent);

  return {
    totalCredits,
    remainingCredits,
    usedCredits: usedCredits === null ? null : Math.max(0, usedCredits),
    usedPercent,
    remainingPercent,
    totalSeats: null,
    assignedSeats: null,
    subscriptionStartTime: numberOrNull(subscription?.startTime),
    subscriptionEndTime: numberOrNull(subscription?.endTime),
    resetAt: numberOrNull(data.per1MonthResetTime),
    items: [],
    planType: 'personal',
    planSpec: typeof subscription?.specCode === 'string' ? subscription.specCode : null,
    source: 'console-gateway',
  };
}

function localDateKey(ms) {
  const date = new Date(ms);
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Normalize the official Token Plan telemetry statistic for the local calendar
 * day. The gateway exposes token counts for this window, not a daily Credits
 * breakdown.
 */
export function normalizeTodayUsage(statistic, startTime, endTime) {
  if (!statistic || !Array.isArray(statistic.usages)) return null;
  const values = new Map();
  for (const entry of statistic.usages) {
    if (typeof entry?.key !== 'string') continue;
    const value = numberOrNull(entry.value);
    if (value !== null) values.set(entry.key, value);
  }
  const inputTokens = values.has('input_tokens') ? values.get('input_tokens') : null;
  const outputTokens = values.has('output_tokens') ? values.get('output_tokens') : null;
  const cachedTokens = values.has('cached_tokens') ? values.get('cached_tokens') : null;
  let totalTokens = values.has('total_tokens') ? values.get('total_tokens') : null;
  if (totalTokens === null && (inputTokens !== null || outputTokens !== null)) {
    totalTokens = (inputTokens ?? 0) + (outputTokens ?? 0);
  }
  if (values.size === 0) {
    return {
      dateKey: localDateKey(startTime),
      startTime,
      endTime,
      totalTokens: 0,
      inputTokens: 0,
      outputTokens: 0,
      cachedTokens: 0,
      fetchedAt: Date.now(),
    };
  }
  return {
    dateKey: localDateKey(startTime),
    startTime,
    endTime,
    totalTokens,
    inputTokens,
    outputTokens,
    cachedTokens,
    fetchedAt: Date.now(),
  };
}

function readableGatewayMessage(rawMessage, code) {
  let message = rawMessage;
  if (message && typeof message === 'object') {
    if (Array.isArray(message.authorityPolicies) && message.authorityPolicies.length > 0) {
      return `缺少百炼控制台页面权限：${message.authorityPolicies.join('、')}`;
    }
    message = JSON.stringify(message);
  }
  if (typeof message !== 'string') message = '';
  try {
    const parsed = JSON.parse(message);
    if (Array.isArray(parsed?.authorityPolicies) && parsed.authorityPolicies.length > 0) {
      return `缺少百炼控制台页面权限：${parsed.authorityPolicies.join('、')}`;
    }
  } catch { /* not a JSON message */ }
  if (message === '') return code ? `百炼控制台网关返回 ${code}` : '百炼控制台网关返回错误';
  return message;
}

function isCliTokenExpiryError(error) {
  const text = `${error?.code ?? ''} ${error?.message ?? ''}`;
  return /NotLogined|InvalidToken|TokenExpired|Token\.Expired|Login\.Expired/i.test(text);
}

async function generateCliAccessToken(accessKeyId, accessKeySecret) {
  const signed = signAcs3Request({
    accessKeyId,
    accessKeySecret,
    action: CLI_TOKEN_ACTION,
    version: API_VERSION,
    host: API_HOST,
    pathname: CLI_TOKEN_PATH,
    method: 'POST',
    body: '',
  });
  const headers = { ...signed.headers };
  delete headers.host;

  let response;
  try {
    response = await fetch(signed.url, {
      method: 'POST',
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    return { error: { kind: 'network', message: String(error?.message ?? error) } };
  }
  const text = await response.text().catch(() => '');
  let payload = null;
  if (text !== '') {
    try { payload = JSON.parse(text); } catch { payload = null; }
  }
  if (!response.ok) {
    const code = payload?.Code ?? payload?.code ?? null;
    let message = payload?.Message ?? payload?.message ?? (text.slice(0, 200) || `HTTP ${response.status}`);
    if (code === 'NoPermission' || /NoPermission/i.test(message)) {
      message = '需要为 RAM 用户授予 modelstudio:GenerateCLIAccessToken 权限（可用仅含该 action 的自定义策略）。';
    }
    return {
      error: {
        kind: classifyApiError(code, message, response.status),
        code,
        message,
        status: response.status,
      },
    };
  }
  const token = typeof payload?.cliAccessToken === 'string'
    ? payload.cliAccessToken
    : (typeof payload?.Data?.cliAccessToken === 'string' ? payload.Data.cliAccessToken : '');
  if (token === '') {
    return { error: { kind: 'parse', message: 'GenerateCLIAccessToken 响应缺少 cliAccessToken' } };
  }
  return { token };
}

async function getCliAccessToken(accessKeyId, accessKeySecret, state) {
  const cached = state.cliToken;
  if (cached && cached.accessKeyId === accessKeyId && cached.expiresAt > Date.now() + 60_000) {
    return { token: cached.token };
  }
  const result = await generateCliAccessToken(accessKeyId, accessKeySecret);
  if (result.error) return result;
  state.cliToken = {
    accessKeyId,
    token: result.token,
    expiresAt: Date.now() + CLI_TOKEN_CACHE_MS,
  };
  return result;
}

async function postGatewayApi(apiPath, token, extraData = null) {
  const params = {
    Api: apiPath,
    V: '1.0',
    Data: {
      ...(extraData ?? {}),
      cornerstoneParam: {
        protocol: 'V2',
        console: 'ONE_CONSOLE',
        productCode: 'p_efm',
        switchUserType: 3,
        consoleSite: 'BAILIAN_ALIYUN',
      },
    },
  };
  const query = new URLSearchParams({
    action: GATEWAY_ACTION,
    product: 'sfm_bailian',
    api: apiPath,
  });
  const body = new URLSearchParams({ params: JSON.stringify(params), region: GATEWAY_REGION });

  let response;
  try {
    response = await fetch(`${GATEWAY_ORIGIN}/cli/api.json?${query.toString()}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        accept: '*/*',
        authorization: `Bearer ${token}`,
      },
      body: body.toString(),
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    return { error: { kind: 'network', message: String(error?.message ?? error) } };
  }
  const text = await response.text().catch(() => '');
  let outer = null;
  if (text !== '') {
    try { outer = JSON.parse(text); } catch { outer = null; }
  }
  if (!response.ok) {
    const code = outer?.code ?? outer?.errorCode ?? null;
    const message = readableGatewayMessage(outer?.data?.errorMsg ?? outer?.message ?? text.slice(0, 200), code);
    return {
      error: {
        kind: classifyApiError(code, message, response.status),
        code,
        message,
        status: response.status,
      },
    };
  }
  if (!outer || typeof outer !== 'object') {
    return { error: { kind: 'parse', message: '百炼控制台网关返回的不是 JSON' } };
  }

  const payload = outer?.data?.DataV2?.data;
  if (payload && payload.success === true && (payload.code === undefined || payload.code === null || payload.code === 'SUCCESS')) {
    return { data: payload.data ?? null };
  }
  if (!payload) {
    const code = outer?.code ?? null;
    const message = readableGatewayMessage(outer?.data?.errorMsg ?? outer?.message ?? text.slice(0, 200), code);
    return {
      error: {
        kind: classifyApiError(code, message, response.status),
        code,
        message,
        status: response.status,
      },
    };
  }
  const code = payload.errorCode ?? payload.code ?? outer?.code ?? null;
  const message = readableGatewayMessage(payload.errorMsg ?? payload.msg ?? outer?.data?.errorMsg, code);
  return {
    error: {
      kind: classifyApiError(code, message, response.status),
      code,
      message,
      status: response.status,
    },
  };
}

async function queryPersonalGateway(accessKeyId, accessKeySecret, state) {
  let tokenResult = await getCliAccessToken(accessKeyId, accessKeySecret, state);
  if (tokenResult.error) return { error: tokenResult.error };

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = Date.now();
  const todayRequest = {
    reqDTO: {
      productMode: 'TokenPlanPersonal',
      startTime: todayStart.getTime(),
      endTime: todayEnd,
      usageMetricFilters: [{ aggMethod: 'sum', metricName: 'model_usage' }],
      statisticFields: ['none'],
    },
  };
  const runQueries = (token) => Promise.allSettled([
    postGatewayApi(`${GATEWAY_API_PREFIX}/usage`, token),
    postGatewayApi(`${GATEWAY_API_PREFIX}/quota-config`, token),
    postGatewayApi(`${GATEWAY_API_PREFIX}/subscription`, token),
    postGatewayApi(TELEMETRY_TODAY_API, token, todayRequest),
  ]);
  let results = await runQueries(tokenResult.token);
  const firstFailure = results
    .filter((item) => item.status === 'fulfilled' && item.value?.error)
    .map((item) => item.value.error)
    .find((error) => isCliTokenExpiryError(error));
  if (firstFailure) {
    state.cliToken = null;
    tokenResult = await getCliAccessToken(accessKeyId, accessKeySecret, state);
    if (tokenResult.error) return { error: tokenResult.error };
    results = await runQueries(tokenResult.token);
  }

  const [usageResult, quotaResult, subscriptionResult, todayResult] = results;
  if (usageResult.status !== 'fulfilled' || usageResult.value?.error) {
    if (usageResult.status === 'fulfilled') return { error: usageResult.value.error };
    return { error: { kind: 'internal', message: String(usageResult.reason?.message ?? usageResult.reason) } };
  }
  const usage = usageResult.value.data;
  if (!usage || typeof usage !== 'object') {
    return { error: { kind: 'parse', message: '百炼控制台账单网关没有返回 usage 数据' } };
  }
  const quotaConfig = quotaResult.status === 'fulfilled' && quotaResult.value?.error === undefined
    ? quotaResult.value.data
    : null;
  const subscription = subscriptionResult.status === 'fulfilled' && subscriptionResult.value?.error === undefined
    ? subscriptionResult.value.data
    : null;
  const data = normalizeGatewayStats(usage, quotaConfig, subscription);
  if (data.totalCredits === null && data.usedPercent === null) {
    return { error: { kind: 'api', message: '百炼控制台网关返回的 usage 数据缺少额度字段' } };
  }
  let todayUsage = null;
  if (todayResult?.status === 'fulfilled' && todayResult.value?.data) {
    todayUsage = normalizeTodayUsage(todayResult.value.data, todayStart.getTime(), todayEnd);
    if (todayUsage) data.todayUsage = todayUsage;
    else data.todayError = { kind: 'parse', message: '官方每日用量接口返回格式无法识别' };
  } else if (todayResult?.status === 'fulfilled' && todayResult.value?.error) {
    data.todayError = todayResult.value.error;
  } else {
    data.todayError = {
      kind: 'internal',
      message: String(todayResult?.reason?.message ?? todayResult?.reason ?? '今日用量查询失败'),
    };
  }
  if (todayUsage) {
    const totalTokens = todayUsage.totalTokens;
    if (typeof totalTokens !== 'number' || !Number.isFinite(totalTokens) || totalTokens < 0) {
      data.todayCreditsError = { kind: 'parse', message: '官方今日 Tokens 数据不完整，无法估算 Credits' };
    } else if (totalTokens === 0) {
      data.todayCredits = {
        estimatedCredits: 0,
        estimated: true,
        method: 'zero-usage',
        cycleCreditsUsed: data.usedCredits,
        cycleTokens: null,
        cycleStartTime: data.subscriptionStartTime,
        cycleEndTime: todayEnd,
        fetchedAt: Date.now(),
      };
    } else if (data.usedCredits === null) {
      data.todayCreditsError = { kind: 'request', message: '本周期已用 Credits 数据不完整，无法估算今日 Credits' };
    } else if (data.subscriptionStartTime === null || data.subscriptionStartTime <= 0) {
      data.todayCreditsError = { kind: 'request', message: '缺少本周期起始时间，无法估算今日 Credits' };
    } else {
      const cycleRequest = {
        reqDTO: {
          ...todayRequest.reqDTO,
          startTime: data.subscriptionStartTime,
          endTime: todayEnd,
        },
      };
      let cycleResult = await postGatewayApi(TELEMETRY_TODAY_API, tokenResult.token, cycleRequest);
      if (cycleResult.error && isCliTokenExpiryError(cycleResult.error)) {
        state.cliToken = null;
        const renewed = await getCliAccessToken(accessKeyId, accessKeySecret, state);
        cycleResult = renewed.error
          ? { error: renewed.error }
          : await postGatewayApi(TELEMETRY_TODAY_API, renewed.token, cycleRequest);
      }
      if (cycleResult.error) {
        data.todayCreditsError = cycleResult.error;
      } else {
        const cycleUsage = normalizeTodayUsage(cycleResult.data, data.subscriptionStartTime, todayEnd);
        if (cycleUsage && typeof cycleUsage.totalTokens === 'number' && cycleUsage.totalTokens > 0) {
          data.todayCredits = {
            estimatedCredits: (data.usedCredits * totalTokens) / cycleUsage.totalTokens,
            estimated: true,
            method: 'cycle-average',
            cycleCreditsUsed: data.usedCredits,
            cycleTokens: cycleUsage.totalTokens,
            cycleStartTime: data.subscriptionStartTime,
            cycleEndTime: todayEnd,
            fetchedAt: Date.now(),
          };
        } else {
          data.todayCreditsError = { kind: 'api', message: '无法取得本周期 Tokens 作为估算基准' };
        }
      }
    }
  }
  return { data };
}

async function queryCredits(accessKeyId, accessKeySecret, state) {
  const personal = await queryPersonalGateway(accessKeyId, accessKeySecret, state);
  if (!personal.error) return personal;

  const team = await querySubscriptionStats(accessKeyId, accessKeySecret);
  if (!team.error && (team.data.totalCredits !== null || team.data.items.length > 0)) return team;
  if (personal.error) return { error: personal.error };
  if (team.error) return { error: team.error };
  return {
    error: {
      kind: 'api',
      message: '接口调用成功，但没有返回 Token Plan 权益数据。请确认账号拥有订阅，并完成 RAM 与百炼控制台授权。',
    },
  };
}

function classifyApiError(code, message, status) {
  const text = `${code ?? ''} ${message ?? ''}`;
  if (status === 429 || /Throttling|TooManyRequests|rate.?limit/i.test(text)) return 'rate-limit';
  if (/InvalidAccessKeyId|InvalidAccessKeySecret|SignatureDoesNotMatch|InvalidSecurityToken/i.test(text)) return 'auth-invalid';
  if (/Forbidden|NoPermission|RAM|permission/i.test(text)) return 'auth-permission';
  if (status === 401) return 'auth';
  if (/InvalidParameter|MissingParameter|Validate|BadRequest/i.test(text)) return 'request';
  return status >= 400 ? 'http' : 'api';
}

async function querySubscriptionStats(accessKeyId, accessKeySecret) {
  const signed = signAcs3Request({
    accessKeyId,
    accessKeySecret,
    action: API_ACTION,
    version: API_VERSION,
    host: API_HOST,
    pathname: API_PATH,
    method: 'GET',
  });
  const headers = { ...signed.headers };
  delete headers.host;

  let response;
  try {
    response = await fetch(signed.url, {
      method: 'GET',
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    return { error: { kind: 'network', message: String(error?.message ?? error) } };
  }

  const text = await response.text().catch(() => '');
  let payload = null;
  if (text !== '') {
    try { payload = JSON.parse(text); } catch { payload = null; }
  }

  if (!response.ok) {
    const code = payload?.Code ?? payload?.code ?? null;
    const message = payload?.Message ?? payload?.message ?? (text.slice(0, 200) || `HTTP ${response.status}`);
    return { error: { kind: classifyApiError(code, message, response.status), code, message, status: response.status } };
  }

  if (!payload || typeof payload !== 'object') {
    return { error: { kind: 'parse', message: '响应不是 JSON' } };
  }
  if (payload.Success === false || (payload.Success !== true && (payload.Code || payload.Message))) {
    const code = payload.Code ?? payload.code ?? null;
    const message = payload.Message ?? payload.message ?? '阿里云接口返回失败';
    return {
      error: {
        kind: classifyApiError(code, message, response.status),
        code,
        message,
      },
    };
  }
  return { data: normalizeStats(payload) };
}

function responseJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}

function writeGuard(req, res) {
  const origin = req.headers?.origin;
  const host = req.headers?.host;
  if (origin !== undefined) {
    let originHost = null;
    try { originHost = new URL(String(origin)).host; } catch { originHost = null; }
    if (originHost === null || typeof host !== 'string' || originHost.toLowerCase() !== host.toLowerCase()) {
      responseJson(res, 403, { error: { kind: 'cross-origin', message: '跨源请求被拒绝' } });
      return false;
    }
  }
  const essence = String(req.headers?.['content-type'] ?? '').split(';', 1)[0].trim().toLowerCase();
  if (essence !== 'application/json') {
    responseJson(res, 400, { error: { kind: 'content-type', message: 'Content-Type must be application/json' } });
    return false;
  }
  return true;
}

function readJsonBody(req, limit = 8192) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('请求体过大'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (size === 0) { resolve({}); return; }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function describeKeys(ctx) {
  const describe = async (ref) => {
    try {
      const info = await ctx.credentials.describe(ref);
      return info ?? {};
    } catch {
      return {};
    }
  };
  const [storeId, storeSecret] = await Promise.all([
    describe(STORE_ACCESS_KEY_ID_REF),
    describe(STORE_ACCESS_KEY_SECRET_REF),
  ]);
  const storePresent = storeId.configured === true || storeSecret.configured === true;
  const [id, secret] = storePresent
    ? [storeId, storeSecret]
    : await Promise.all([
      describe(ENV_ACCESS_KEY_ID_REF),
      describe(ENV_ACCESS_KEY_SECRET_REF),
    ]);
  const configuredAny = id.configured === true || secret.configured === true;
  return {
    accessKeyId: id.configured === true,
    accessKeySecret: secret.configured === true,
    accessKeyIdWritable: id.writable === true,
    accessKeySecretWritable: secret.writable === true,
    accessKeyIdSource: typeof id.source === 'string' ? id.source : null,
    accessKeySecretSource: typeof secret.source === 'string' ? secret.source : null,
    source: storePresent ? 'plugin' : configuredAny ? 'environment' : null,
    ...(typeof id.masked === 'string' && id.masked !== '' ? { maskedAccessKeyId: id.masked } : {}),
  };
}

async function resolveActiveCredentials(ctx) {
  const [storeId, storeSecret] = await Promise.all([
    ctx.credentials.resolve(STORE_ACCESS_KEY_ID_REF),
    ctx.credentials.resolve(STORE_ACCESS_KEY_SECRET_REF),
  ]);
  if (storeId !== undefined || storeSecret !== undefined) {
    return { id: storeId, secret: storeSecret, source: 'plugin' };
  }
  const [envId, envSecret] = await Promise.all([
    ctx.credentials.resolve(ENV_ACCESS_KEY_ID_REF),
    ctx.credentials.resolve(ENV_ACCESS_KEY_SECRET_REF),
  ]);
  return { id: envId, secret: envSecret, source: 'environment' };
}

async function getStatus(ctx, state, force) {
  const configured = await describeKeys(ctx);
  if (!configured.accessKeyId || !configured.accessKeySecret) {
    return {
      ok: false,
      configured,
      data: null,
      fetchedAt: null,
      stale: false,
      error: { kind: 'not-configured', message: '请先配置阿里云 AccessKey' },
      refreshSeconds: state.refreshSeconds,
    };
  }

  const now = Date.now();
  const signature = `${configured.source ?? ''}:${configured.accessKeyId ? '1' : '0'}:${configured.accessKeySecret ? '1' : '0'}:${configured.maskedAccessKeyId ?? ''}`;
  if (!force && state.cache !== null && state.cache.signature === signature && now - state.cache.at < CACHE_MS) {
    return { ...state.cache.payload, configured };
  }

  const epoch = state.epoch;
  if (state.inflight !== null && state.inflight.epoch === epoch && state.inflight.signature === signature) {
    return state.inflight.promise;
  }

  const run = { epoch, signature, promise: null };
  run.promise = (async () => {
    try {
      const active = await resolveActiveCredentials(ctx);
      if (active.id === undefined || active.secret === undefined) {
        return {
          ok: false,
          configured: await describeKeys(ctx),
          data: null,
          fetchedAt: null,
          stale: false,
          error: { kind: 'not-configured', message: '请先配置阿里云 AccessKey' },
          refreshSeconds: state.refreshSeconds,
        };
      }
      const result = await queryCredits(active.id.value, active.secret.value, state);
      const fetchedAt = Date.now();
      const payload = result.error
        ? {
          ok: false,
          configured: await describeKeys(ctx),
          data: state.lastGood?.data ?? null,
          fetchedAt: state.lastGood?.at ?? null,
          stale: state.lastGood !== null,
          error: result.error,
          refreshSeconds: state.refreshSeconds,
        }
        : {
          ok: true,
          configured: await describeKeys(ctx),
          data: result.data,
          fetchedAt,
          stale: false,
          error: null,
          refreshSeconds: state.refreshSeconds,
        };
      if (state.epoch === epoch) {
        state.cache = { at: now, signature, payload };
        if (!result.error) state.lastGood = { data: result.data, at: fetchedAt };
      }
      return payload;
    } catch (error) {
      const payload = {
        ok: false,
        configured: await describeKeys(ctx),
        data: state.lastGood?.data ?? null,
        fetchedAt: state.lastGood?.at ?? null,
        stale: state.lastGood !== null,
        error: { kind: 'internal', message: String(error?.message ?? error) },
        refreshSeconds: state.refreshSeconds,
      };
      if (state.epoch === epoch) state.cache = { at: now, signature, payload };
      return payload;
    } finally {
      if (state.inflight === run) state.inflight = null;
    }
  })();
  state.inflight = run;
  return run.promise;
}

function makeStatusHandler(ctx, state) {
  return async (req, res) => {
    if (String(req.method ?? '').toUpperCase() !== 'GET') {
      responseJson(res, 405, { error: { kind: 'method', message: 'GET only' } });
      return;
    }
    try {
      const url = new URL(req.url ?? '/', 'http://dsh.invalid');
      const force = url.searchParams.get('force') === '1';
      responseJson(res, 200, await getStatus(ctx, state, force));
    } catch (error) {
      responseJson(res, 500, { error: { kind: 'internal', message: String(error?.message ?? error) } });
    }
  };
}

function makeCredentialsHandler(ctx, state) {
  return async (req, res) => {
    if (String(req.method ?? '').toUpperCase() !== 'POST') {
      responseJson(res, 405, { error: { kind: 'method', message: 'POST only' } });
      return;
    }
    if (!writeGuard(req, res)) return;
    let body;
    try {
      body = await readJsonBody(req);
    } catch (error) {
      responseJson(res, 400, { error: { kind: 'request', message: String(error?.message ?? error) } });
      return;
    }
    try {
      if (body?.clear === true) {
        try { await ctx.credentials.unset(STORE_ACCESS_KEY_ID_REF); } catch { /* already absent */ }
        try { await ctx.credentials.unset(STORE_ACCESS_KEY_SECRET_REF); } catch { /* already absent */ }
        invalidateState(state);
        responseJson(res, 200, { ok: true, configured: await describeKeys(ctx) });
        return;
      }
      const id = typeof body?.accessKeyId === 'string' ? body.accessKeyId.trim() : '';
      const secret = typeof body?.accessKeySecret === 'string' ? body.accessKeySecret.trim() : '';
      if (id === '' && secret === '') {
        responseJson(res, 400, { error: { kind: 'request', message: '至少填写 AccessKey ID 或 AccessKey Secret' } });
        return;
      }
      if (id.startsWith('sk-') || secret.startsWith('sk-')) {
        responseJson(res, 400, { error: { kind: 'request', message: '这是模型 API Key，不能查询额度；需要阿里云 AccessKey' } });
        return;
      }
      if (id.length > 256 || secret.length > 1024) {
        responseJson(res, 400, { error: { kind: 'request', message: '凭据长度超出限制' } });
        return;
      }
      const [storeId, storeSecret] = await Promise.all([
        ctx.credentials.describe(STORE_ACCESS_KEY_ID_REF),
        ctx.credentials.describe(STORE_ACCESS_KEY_SECRET_REF),
      ]);
      const storeComplete = storeId?.configured === true && storeSecret?.configured === true;
      if (!storeComplete && (id === '' || secret === '')) {
        responseJson(res, 400, { error: { kind: 'request', message: '首次配置需要同时填写 AccessKey ID 和 AccessKey Secret' } });
        return;
      }
      if (id !== '') await ctx.credentials.set(STORE_ACCESS_KEY_ID_REF, id);
      if (secret !== '') await ctx.credentials.set(STORE_ACCESS_KEY_SECRET_REF, secret);
      invalidateState(state);
      responseJson(res, 200, { ok: true, configured: await describeKeys(ctx) });
    } catch (error) {
      responseJson(res, 400, { error: { kind: 'credentials', message: String(error?.message ?? error) } });
    }
  };
}

function invalidateState(state) {
  state.epoch += 1;
  state.cache = null;
  state.lastGood = null;
  state.inflight = null;
  state.cliToken = null;
}

export function apply(ctx, config) {
  const refreshSeconds = clampRefreshSeconds(config?.refreshSeconds);
  const state = { refreshSeconds, epoch: 0, cache: null, lastGood: null, inflight: null, cliToken: null };
  const statusHandler = makeStatusHandler(ctx, state);
  const credentialsHandler = makeCredentialsHandler(ctx, state);

  ctx.effect(() => {
    const disposeStatus = ctx.webServer.register({
      kind: 'exact',
      path: `${ROUTE_PREFIX}/status`,
      auth: 'required',
      handler: statusHandler,
    });
    const disposeCredentials = ctx.webServer.register({
      kind: 'exact',
      path: `${ROUTE_PREFIX}/credentials`,
      auth: 'required',
      handler: credentialsHandler,
    });
    return () => {
      try { disposeStatus(); } catch { /* already disposed */ }
      try { disposeCredentials(); } catch { /* already disposed */ }
    };
  }, 'bailian-credits routes');
}

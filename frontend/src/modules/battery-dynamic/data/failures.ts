import { records, statuses, type BatteryRecord } from './records';

type Identifiers = { serialNumber?: string; dynamicDataAccessCode?: string };
type SuccessItem = Identifiers & Pick<BatteryRecord, 'collectTime' | 'batteryStatus' | 'stateOfCertifiedEnergy'>;
type ErrorItem = Identifiers & { errorCode: string; errorMessage: string };

type QueryResult =
  | { kind: 'response'; httpStatus: number; body?: { code: number; msg: string; data: SuccessItem[] | null; errors: ErrorItem[] } }
  | { kind: 'timeout' | 'network' };

interface QueryAttempt {
  id: string;
  requested: Identifiers;
  battery?: Identifiers;
  finishedAt: string;
  result: QueryResult;
}

type FailureType = 'notFound' | 'callFailed';
type FailureMessage = 'timeout' | 'network' | 'http' | 'invalidResponse';

export interface FailureRecord extends Identifiers {
  id: string;
  failedAt: string;
  type: FailureType;
  errorCode: string;
  errorMessage?: string;
  messageKey?: FailureMessage;
  httpStatus?: number;
}

function findRequestedBattery<T extends Identifiers>(items: readonly T[], requested: Identifiers) {
  return items.find((item) => requested.dynamicDataAccessCode && item?.dynamicDataAccessCode === requested.dynamicDataAccessCode)
    ?? items.find((item) => requested.serialNumber && item?.serialNumber === requested.serialNumber);
}

function toFailure(attempt: QueryAttempt): FailureRecord | undefined {
  const { id, requested, battery, finishedAt, result } = attempt;
  const response = result.kind === 'response' && result.httpStatus === 200 ? result.body : undefined;
  const body = response && Number.isInteger(response.code) && typeof response.msg === 'string'
    ? response
    : undefined;
  const hasErrors = Array.isArray(body?.errors);
  const success = Array.isArray(body?.data) && body.data.length === 1 ? findRequestedBattery(body.data, requested) : undefined;
  if (body?.code === 200 && hasErrors && body.errors.length === 0 && success
    && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(success.collectTime)
    && statuses.includes(success.batteryStatus) && Number.isFinite(success.stateOfCertifiedEnergy)) return;

  const item = hasErrors ? findRequestedBattery(body.errors, requested) : undefined;
  const base = {
    id,
    failedAt: finishedAt,
    serialNumber: item?.serialNumber || requested.serialNumber || battery?.serialNumber,
    dynamicDataAccessCode: item?.dynamicDataAccessCode || requested.dynamicDataAccessCode || battery?.dynamicDataAccessCode,
  };

  if (body?.code === 10002 && Array.isArray(body.data) && body.data.length === 0 && hasErrors && body.errors.length === 1
    && typeof item?.errorCode === 'string' && item.errorCode.trim()
    && typeof item.errorMessage === 'string' && item.errorMessage.trim()) return {
    ...base,
    type: 'notFound',
    errorCode: item.errorCode,
    errorMessage: item.errorMessage,
  };
  if (body && body.code !== 200 && body.code !== 10002 && body.data === null && hasErrors) return {
    ...base,
    type: 'callFailed',
    errorCode: item?.errorCode || String(body.code),
    errorMessage: item?.errorMessage || body.msg,
  };
  if (result.kind !== 'response') return {
    ...base,
    type: 'callFailed',
    errorCode: result.kind === 'timeout' ? 'TIMEOUT' : 'NETWORK_ERROR',
    messageKey: result.kind,
  };
  return {
    ...base,
    type: 'callFailed',
    errorCode: result.httpStatus === 200 ? 'INVALID_RESPONSE' : `HTTP_${result.httpStatus}`,
    messageKey: result.httpStatus === 200 ? 'invalidResponse' : 'http',
    httpStatus: result.httpStatus,
  };
}

export function getFailures(attempts: readonly QueryAttempt[]): FailureRecord[] {
  return attempts.flatMap((attempt) => {
    const failure = toFailure(attempt);
    return failure ? [failure] : [];
  }).sort((left, right) => right.failedAt.localeCompare(left.failedAt));
}

// Representative outcomes. The retrieval service must persist each attempt.
const [first, recoveredBattery] = records;
const firstRequest = { serialNumber: first.serialNumber };
const recoveredRequest = { serialNumber: 'CELL-2026-000237' };
const codeRequest = { dynamicDataAccessCode: 'EV-2026-••••-0239' };
const notFound = (requested: Identifiers): QueryResult => ({
  kind: 'response', httpStatus: 200,
  body: {
    code: 10002, msg: '未查询到动态数据', data: [],
    errors: [{ ...requested, errorCode: 'BATTERY_NOT_FOUND', errorMessage: '未查询到电池动态数据' }],
  },
});

export const failures = getFailures([
  { id: 'attempt-1', requested: firstRequest, battery: first, finishedAt: '2026-11-24 10:12:30', result: notFound(firstRequest) },
  { id: 'attempt-2', requested: codeRequest, finishedAt: '2026-11-24 10:13:05', result: notFound(codeRequest) },
  { id: 'attempt-3', requested: { serialNumber: 'CELL-2026-000251' }, finishedAt: '2026-11-24 10:14:11',
    result: { kind: 'response', httpStatus: 200, body: { code: 429, msg: '接口频率调用限制', data: null, errors: [] } } },
  { id: 'attempt-4', requested: { serialNumber: 'CELL-2026-000252' }, finishedAt: '2026-11-24 10:15:03',
    result: { kind: 'timeout' } },
  { id: 'attempt-5', requested: { serialNumber: 'CELL-2026-000253' }, finishedAt: '2026-11-24 10:16:32',
    result: { kind: 'response', httpStatus: 503 } },
  { id: 'attempt-6', requested: recoveredRequest, finishedAt: '2026-11-09 10:00:00',
    result: { kind: 'timeout' } },
  { id: 'attempt-7', requested: recoveredRequest, finishedAt: '2026-11-09 16:21:00',
    result: { kind: 'response', httpStatus: 200, body: { code: 200, msg: '接口调用成功', data: [recoveredBattery], errors: [] } } },
  { id: 'attempt-8', requested: firstRequest, battery: first, finishedAt: '2026-11-21 08:15:00',
    result: { kind: 'network' } },
]);

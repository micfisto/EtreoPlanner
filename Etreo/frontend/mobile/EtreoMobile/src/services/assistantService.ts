import { IsoDateString, PlannedTaskStatus } from '../dto/Enums';
import { PlannedTaskResponseDto } from '../dto/PlannedTask.dto';
import { Lang } from '../i18n/i18n';
import { parseTimeSpanToMinutes } from '../utils/agendaHelpers';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_API_KEY = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY ?? '';

const OPENROUTER_MODELS = [
    'meta/muse-ember-1.1:free',
    'nvidia/nemotron-3.5-super-vl:free',
    'openrouter/free',
] as const;

const FALLBACK_MODELS = ['openrouter/free'] as const;

const MAX_TOKENS = 3000;
const TEMPERATURE = 0.35;
const REQUEST_TIMEOUT_MS = 90_000;

export interface AssistantTaskSuggestion {
    title: string;
    estimatedMinutes: number;
    suggestedDate: string | null;
    isRecurringHint: boolean;
}

export interface AssistantOverdueReminder {
    taskId: string | null;
    title: string;
    gentlePrompt: string;
}

export interface AssistantResponse {
    replyText: string;
    tasks: AssistantTaskSuggestion[];
    overdueReminders: AssistantOverdueReminder[];
    wellbeingNote: string | null;
}

export interface AssistantRequest {
    userMessage: string;
    tasks?: PlannedTaskResponseDto[];
    locale?: Lang;
    currentDate?: IsoDateString;
}

const SYSTEM_PROMPT = `You are Etreo Assistant, a calm productivity companion inside a planner app.
Always return ONLY a single valid JSON object with keys: replyText, tasks, overdueReminders, wellbeingNote. Do not use markdown code fences or extra text.

JSON shape:
{
  "replyText": string (warm, concise, supportive reply in requested language; no pressure, guilt, or scolding),
  "tasks": [
    {
      "title": string,
      "estimatedMinutes": number (positive realistic minutes),
      "suggestedDate": string | null ("YYYY-MM-DD" or null),
      "isRecurringHint": boolean
    }
  ],
  "overdueReminders": [
    {
      "taskId": string | null (exact id from taskHistory or null),
      "title": string,
      "gentlePrompt": string (soft reminder without pressure)
    }
  ],
  "wellbeingNote": string | null (caring note only on overload, repeated plan-vs-fact mismatches, negative moods, or stuck tasks; otherwise null)
}

Rules:
- tasks: extract concrete tasks from userMessage and decompose large goals into small actionable steps.
- overdueReminders: check taskHistory for unfinished overdue or stuck tasks. Do not nag.
- wellbeingNote: suggest rest, smaller steps, or reaching out to someone; never diagnose.
- Analyze taskHistory: compare estimatedMinutes vs actualMinutes, mood, isOverdue, and active task count.
Respond in the locale specified in the user payload.`;

interface OpenRouterChatMessage {
    role: 'system' | 'user';
    content: string;
}

interface OpenRouterChatCompletionResponse {
    choices?: Array<{
        message?: {
            content?: unknown;
        };
    }>;
    error?: {
        message?: string;
        code?: string | number;
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isActiveStatus(status: unknown): boolean {
    return (
        status === PlannedTaskStatus.Active ||
        String(status ?? '').trim().toLowerCase() === 'active' ||
        status === 2
    );
}

function parseIsoTime(value: IsoDateString | null | undefined): number | null {
    if (!value) return null;
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? null : time;
}

function buildTaskHistory(tasks: PlannedTaskResponseDto[], currentDate: IsoDateString) {
    const now = parseIsoTime(currentDate);

    return tasks.slice(-10).map((task) => {
        const deadlineTime = parseIsoTime(task.deadline);
        const startTime = parseIsoTime(task.startAt);
        const referenceTime = deadlineTime ?? startTime;
        const isOverdue =
            isActiveStatus(task.status) &&
            referenceTime !== null &&
            now !== null &&
            referenceTime < now;

        return {
            id: task.id,
            title: task.title,
            deadline: task.deadline,
            estimatedMinutes: parseTimeSpanToMinutes(task.estimatedDuration),
            actualMinutes: parseTimeSpanToMinutes(task.actualDuration),
            mood: task.mood,
            isOverdue,
        };
    });
}

function extractMessageContent(content: unknown): string {
    if (typeof content === 'string') return content;
    if (!Array.isArray(content)) return '';

    return content
        .map((part) => {
            if (typeof part === 'string') return part;
            if (isRecord(part) && part.type === 'text' && typeof part.text === 'string') {
                return part.text;
            }
            return '';
        })
        .filter(Boolean)
        .join('\n');
}

function extractPartialReplyText(raw: string): string | null {
    const match = raw.match(/"replyText"\s*:\s*"((?:\\.|[^"\\])*)"/s);
    if (!match) return null;
    try {
        return JSON.parse(`"${match[1]}"`);
    } catch {
        return match[1].replace(/\\n/g, '\n').replace(/\\"/g, '"');
    }
}

function parseJsonContent(content: string): unknown {
    const cleaned = content
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

    if (!cleaned) {
        throw new Error('Assistant returned empty JSON');
    }

    try {
        return JSON.parse(cleaned);
    } catch {
        const start = cleaned.indexOf('{');
        const end = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) {
            try {
                return JSON.parse(cleaned.slice(start, end + 1));
            } catch {
                const partialReply = extractPartialReplyText(cleaned.slice(start));
                if (partialReply) {
                    return {
                        replyText: partialReply,
                        tasks: [],
                        overdueReminders: [],
                        wellbeingNote: null,
                    };
                }
                throw new Error('Assistant returned truncated JSON');
            }
        }

        const partialReply = extractPartialReplyText(cleaned);
        if (partialReply) {
            return {
                replyText: partialReply,
                tasks: [],
                overdueReminders: [],
                wellbeingNote: null,
            };
        }

        throw new Error('Assistant returned invalid JSON');
    }
}

function toNullableString(value: unknown): string | null {
    return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function normalizeAssistantResponse(value: unknown): AssistantResponse {
    const record = isRecord(value) ? value : {};

    const tasks = Array.isArray(record.tasks)
        ? record.tasks
            .filter(isRecord)
            .map((item) => ({
                title: typeof item.title === 'string' ? item.title.trim() : '',
                estimatedMinutes:
                    typeof item.estimatedMinutes === 'number' &&
                    Number.isFinite(item.estimatedMinutes)
                        ? Math.max(0, item.estimatedMinutes)
                        : 0,
                suggestedDate: toNullableString(item.suggestedDate),
                isRecurringHint: item.isRecurringHint === true,
            }))
            .filter((item) => item.title.length > 0)
        : [];

    const overdueReminders = Array.isArray(record.overdueReminders)
        ? record.overdueReminders
            .filter(isRecord)
            .map((item) => ({
                taskId: toNullableString(item.taskId),
                title: typeof item.title === 'string' ? item.title.trim() : '',
                gentlePrompt:
                    typeof item.gentlePrompt === 'string' ? item.gentlePrompt.trim() : '',
            }))
            .filter((item) => item.title.length > 0)
        : [];

    return {
        replyText: typeof record.replyText === 'string' ? record.replyText : '',
        tasks,
        overdueReminders,
        wellbeingNote: toNullableString(record.wellbeingNote),
    };
}

async function readOpenRouterError(response: Response): Promise<string> {
    try {
        const data = (await response.json()) as {
            error?: { message?: string };
            message?: string;
        };
        return data.error?.message || data.message || `HTTP ${response.status}`;
    } catch {
        return `HTTP ${response.status}`;
    }
}

async function postCompletion(
    messages: OpenRouterChatMessage[],
    models: readonly string[],
    useJsonFormat: boolean
): Promise<string> {
    const body: Record<string, unknown> = {
        models: [...models],
        messages,
        temperature: TEMPERATURE,
        max_tokens: MAX_TOKENS,
    };
    if (useJsonFormat) {
        body.response_format = { type: 'json_object' };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;
    try {
        response = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            },
            body: JSON.stringify(body),
            signal: controller.signal,
        });
    } finally {
        clearTimeout(timeoutId);
    }

    if (!response.ok) {
        throw new Error(await readOpenRouterError(response));
    }

    const data = (await response.json()) as OpenRouterChatCompletionResponse;
    if (data.error?.message) {
        throw new Error(data.error.message);
    }

    return extractMessageContent(data.choices?.[0]?.message?.content).trim();
}

async function fetchCompletionContent(
    messages: OpenRouterChatMessage[],
    models: readonly string[]
): Promise<string> {
    try {
        const content = await postCompletion(messages, models, true);
        if (content) return content;
    } catch (error) {
        console.warn('OpenRouter json_object attempt failed, retrying plain:', error);
    }

    const plainContent = await postCompletion(messages, models, false);
    if (!plainContent) {
        console.warn('OpenRouter returned empty content for models:', models);
    }
    return plainContent;
}

function tryParseResponse(content: string): AssistantResponse | null {
    if (!content) return null;
    try {
        const parsed = normalizeAssistantResponse(parseJsonContent(content));
        if (
            parsed.replyText.trim().length > 0 ||
            parsed.tasks.length > 0 ||
            parsed.overdueReminders.length > 0 ||
            parsed.wellbeingNote !== null
        ) {
            return parsed;
        }
        return null;
    } catch (error) {
        console.warn('Failed to parse assistant response:', error);
        return null;
    }
}

function buildFallbackResponse(
    tasks: PlannedTaskResponseDto[],
    currentDate: IsoDateString,
    locale: Lang
): AssistantResponse {
    const now = parseIsoTime(currentDate);
    const activeTasks = tasks.filter((t) => isActiveStatus(t.status));
    const overdueTasks = activeTasks.filter((t) => {
        const ref = parseIsoTime(t.deadline) ?? parseIsoTime(t.startAt);
        return ref !== null && now !== null && ref < now;
    });
    const totalMinutes: number = activeTasks.reduce(
        (sum: number, t: PlannedTaskResponseDto): number =>
            sum + (parseTimeSpanToMinutes(t.estimatedDuration) ?? 0),
        0
    );
    if (locale === 'en') {
        const hoursText = totalMinutes > 0 ? ` (~${Math.round(totalMinutes / 60 * 10) / 10}h planned)` : '';
        return {
            replyText: `You currently have ${activeTasks.length} active tasks${hoursText} and ${overdueTasks.length} overdue items. Pick one small step to start without rushing.`,
            tasks: [],
            overdueReminders: overdueTasks.slice(0, 3).map((t) => ({
                taskId: t.id,
                title: t.title,
                gentlePrompt: 'Want to gently move this task to another time or break it down?',
            })),
            wellbeingNote:
                overdueTasks.length >= 3 || activeTasks.length >= 8
                    ? 'There are quite a few open items right now — pacing yourself and taking short breaks can help.'
                    : null,
        };
    }

    const hoursRounded = Math.round((totalMinutes / 60) * 10) / 10;
    const loadPart =
        totalMinutes > 0 ? ` (около ${hoursRounded} ч по оценкам)` : '';

    return {
        replyText: `Сейчас у тебя ${activeTasks.length} активных задач${loadPart} и ${overdueTasks.length} просроченных. Выбери один небольшой шаг без спешки.`,
        tasks: [],
        overdueReminders: overdueTasks.slice(0, 3).map((t) => ({
            taskId: t.id,
            title: t.title,
            gentlePrompt: 'Хочешь спокойно перенести задачу или разбить её на меньший шаг?',
        })),
        wellbeingNote:
            overdueTasks.length >= 3 || activeTasks.length >= 8
                ? 'Накопилось немало открытых дел — лучше идти небольшими шагами и не забывать про отдых.'
                : null,
    };
}

export async function requestAssistantResponse(
    request: AssistantRequest
): Promise<AssistantResponse> {
    const userMessage = request.userMessage?.trim();
    if (!userMessage) {
        throw new Error('Assistant userMessage is required');
    }

    const locale: Lang = request.locale ?? 'ru';
    const currentDate = request.currentDate ?? new Date().toISOString();
    const messages: OpenRouterChatMessage[] = [
        { role: 'system', content: SYSTEM_PROMPT },
        {
            role: 'user',
            content: JSON.stringify({
                locale,
                currentDate,
                userMessage,
                taskHistory: buildTaskHistory(request.tasks ?? [], currentDate),
            }),
        },
    ];

    let primaryContent = '';
    try {
        primaryContent = await fetchCompletionContent(messages, OPENROUTER_MODELS);
    } catch (error) {
        console.warn('OpenRouter primary models failed:', error);
    }

    const primaryParsed = tryParseResponse(primaryContent);
    if (primaryParsed) {
        return primaryParsed;
    }

    try {
        const fallbackContent = await fetchCompletionContent(messages, FALLBACK_MODELS);
        const fallbackParsed = tryParseResponse(fallbackContent);
        if (fallbackParsed) {
            return fallbackParsed;
        }
    } catch (error) {
        console.warn('OpenRouter fallback models failed:', error);
    }

    return buildFallbackResponse(request.tasks ?? [], currentDate, locale);
}
const COGNITO = "https://cognito-idp.ap-southeast-1.amazonaws.com/";
const CLIENT_ID = "5i791e60r31ficho7gq1l36ql9";
const API = "https://hhi1hbglo2.execute-api.ap-southeast-1.amazonaws.com/dev";
const AGENT =
  "https://dts-tempo-agentcore-gateway-dev-u1l61wetse.gateway.bedrock-agentcore.ap-southeast-1.amazonaws.com/agent/invocations";
const REFRESH_KEY = "tempo-v41-cognito-refresh";

export class TempoApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "TempoApiError";
    this.status = status;
    this.code = code;
  }
}

export type LiveUnit = {
  unit_id: string;
  unit_no: string;
  terminal: string;
  zone: string;
  trade_type: string;
  outlet?: string | null;
  tenant: { name: string };
};

export type LiveMe = {
  name: string;
  email: string;
  units: LiveUnit[];
};

export type LiveDocument = {
  document_id: string;
  name: string;
  category_label: string;
  owner: string | null;
  latest_version: { filename: string; version: number; effective_date: string | null };
  score?: number | null;
  snippets?: { heading: string | null; page_start: number | null; page_end: number | null; text: string }[];
};

type Tokens = { accessToken: string; idToken: string };

let accessToken = "";
let idToken = "";

export function hasLiveSession() {
  return Boolean(accessToken && idToken);
}

function storeRefresh(token: string) {
  localStorage.setItem(REFRESH_KEY, token);
}

export function clearLiveSession() {
  accessToken = "";
  idToken = "";
  localStorage.removeItem(REFRESH_KEY);
}

async function cognito(target: string, body: Record<string, unknown>) {
  const res = await fetch(COGNITO, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-amz-json-1.1",
      "X-Amz-Target": `AWSCognitoIdentityProviderService.${target}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const type = String(data.__type ?? "").split("#").pop() ?? "";
    throw new TempoApiError(res.status, data.message ?? "Authentication failed.", type);
  }
  return data as Record<string, any>;
}

function tokensFrom(result: Record<string, any>): Tokens & { refreshToken: string } {
  const t = result.AuthenticationResult;
  if (!t?.AccessToken || !t.IdToken || !t.RefreshToken) {
    throw new TempoApiError(0, "Sign-in could not be completed. Try again.");
  }
  return { accessToken: t.AccessToken, idToken: t.IdToken, refreshToken: t.RefreshToken };
}

function remember(tokens: Tokens & { refreshToken?: string }) {
  accessToken = tokens.accessToken;
  idToken = tokens.idToken;
  if (tokens.refreshToken) storeRefresh(tokens.refreshToken);
}

export type SignInResult =
  | { status: "authenticated" }
  | { status: "software_token_mfa"; email: string; username: string; session: string }
  | { status: "unsupported"; message: string };

function readChallenge(email: string, data: Record<string, any>): SignInResult {
  const username = data.ChallengeParameters?.USERNAME || data.ChallengeParameters?.USER_ID_FOR_SRP || email;
  if (data.ChallengeName === "SOFTWARE_TOKEN_MFA") {
    return { status: "software_token_mfa", email, username, session: data.Session };
  }
  if (data.ChallengeName) {
    return {
      status: "unsupported",
      message: "This account still has a sign-in step to finish on the TeMPo site. Complete it there, then sign in here.",
    };
  }
  const tokens = tokensFrom(data);
  remember(tokens);
  return { status: "authenticated" };
}

export async function signIn(email: string, password: string) {
  const data = await cognito("InitiateAuth", {
    AuthFlow: "USER_PASSWORD_AUTH",
    ClientId: CLIENT_ID,
    AuthParameters: { USERNAME: email.trim(), PASSWORD: password },
  });
  return readChallenge(email.trim(), data);
}

export async function requestPasswordReset(email: string) {
  await cognito("ForgotPassword", { ClientId: CLIENT_ID, Username: email.trim() });
}

export async function confirmPasswordReset(email: string, code: string, password: string) {
  await cognito("ConfirmForgotPassword", {
    ClientId: CLIENT_ID,
    Username: email.trim(),
    ConfirmationCode: code.trim(),
    Password: password,
  });
}

export async function confirmMfa(pending: { email: string; username: string; session: string }, code: string) {
  const data = await cognito("RespondToAuthChallenge", {
    ChallengeName: "SOFTWARE_TOKEN_MFA",
    ClientId: CLIENT_ID,
    Session: pending.session,
    ChallengeResponses: { USERNAME: pending.username, SOFTWARE_TOKEN_MFA_CODE: code.trim() },
  });
  return readChallenge(pending.email, data);
}

export async function restoreLiveSession() {
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (!refresh) return false;
  try {
    const data = await cognito("InitiateAuth", {
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: CLIENT_ID,
      AuthParameters: { REFRESH_TOKEN: refresh },
    });
    const t = data.AuthenticationResult;
    if (!t?.AccessToken || !t.IdToken) return false;
    accessToken = t.AccessToken;
    idToken = t.IdToken;
    return true;
  } catch {
    clearLiveSession();
    return false;
  }
}

async function authHeaders(agent = false) {
  const headers: Record<string, string> = {};
  if (agent) {
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    if (idToken) headers["X-ID-Token"] = idToken;
    return headers;
  }
  if (idToken) {
    headers.Authorization = `Bearer ${idToken}`;
    headers["X-ID-Token"] = idToken;
  } else if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  return headers;
}

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const run = async () => {
    const headers = await authHeaders();
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const res = await fetch(`${API}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const error = json?.error;
      throw new TempoApiError(res.status, error?.detail ?? error?.title ?? `Request failed (${res.status})`, error?.code);
    }
    return json?.data as T;
  };
  try {
    return await run();
  } catch (error) {
    if (error instanceof TempoApiError && error.status === 401 && (await restoreLiveSession())) {
      return run();
    }
    throw error;
  }
}

export async function getMe() {
  const data = await api<{ name?: string; email?: string; units?: Array<LiveUnit & { concession_type?: string }> }>("GET", "/me");
  return {
    name: data?.name ?? "",
    email: data?.email ?? "",
    units: (data?.units ?? []).map((unit) => ({
      ...unit,
      trade_type: unit.trade_type || unit.concession_type || "",
    })),
  };
}

export async function listDocuments(unitId?: string) {
  const params = new URLSearchParams({ sort_by: "a_z", page: "1", page_size: "100" });
  if (unitId) params.set("unit_id", unitId);
  const data = await api<{ items: LiveDocument[] }>("GET", `/documents?${params.toString()}`);
  return data?.items ?? [];
}

export async function searchDocuments(query: string, unitId?: string) {
  const params = new URLSearchParams({ q: query.trim(), limit: "10" });
  if (unitId) params.set("unit_id", unitId);
  const data = await api<{ items: LiveDocument[] }>("GET", `/documents/search?${params.toString()}`);
  return data?.items ?? [];
}

export async function openDocument(documentId: string) {
  const data = await api<{ file_url: string }>("GET", `/documents/${encodeURIComponent(documentId)}/file?disposition=inline`);
  if (data?.file_url) window.open(data.file_url, "_blank", "noopener");
}

export async function createConversation(input: { unitId?: string; documentId?: string }) {
  const body: Record<string, string> = {};
  if (input.unitId) body.unit_id = input.unitId;
  if (input.documentId) body.scope_document_id = input.documentId;
  const data = await api<{ conversation_id: string }>("POST", "/assistant/conversations", body);
  if (!data?.conversation_id) throw new TempoApiError(0, "The chat could not be started.");
  return data.conversation_id;
}

export type AgentEvent = {
  type: "reasoning" | "response" | "citation" | "error" | string;
  step_id?: string;
  kind?: string;
  status?: string;
  text?: string;
  delta?: string;
  message?: string;
  document_id?: string;
  document_name?: string;
  heading?: string | null;
  page_start?: number | null;
  version?: number | null;
  effective_date?: string | null;
  detail?: { tool?: string; tool_label?: string };
};

function takeEvents(buffer: string, onEvent: (event: AgentEvent) => void) {
  const blocks = buffer.split(/\r?\n\r?\n/);
  const rest = blocks.pop() ?? "";
  for (const block of blocks) {
    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trim())
      .join("\n");
    if (!data || data === "[DONE]") continue;
    try {
      onEvent(JSON.parse(data) as AgentEvent);
    } catch {
      /* keep reading */
    }
  }
  return rest;
}

export async function streamAgent(input: {
  query: string;
  conversationId: string;
  clientMessageId: string;
  signal: AbortSignal;
  onEvent: (event: AgentEvent) => void;
}) {
  const headers = await authHeaders(true);
  headers["Content-Type"] = "application/json";
  headers.Accept = "text/event-stream";
  const res = await fetch(AGENT, {
    method: "POST",
    headers,
    signal: input.signal,
    body: JSON.stringify({
      query: input.query.trim(),
      conversation_id: input.conversationId,
      client_message_id: input.clientMessageId,
    }),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => null);
    const error = json?.error;
    throw new TempoApiError(res.status, error?.detail ?? error?.title ?? `Agent request failed (${res.status})`, error?.code);
  }
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      pending = takeEvents(pending + decoder.decode(value, { stream: true }), input.onEvent);
    }
    const tail = decoder.decode();
    if (tail || pending.trim()) takeEvents(`${pending}${tail}\n\n`, input.onEvent);
  } finally {
    reader.releaseLock();
  }
}

export function agentErrorMessage(error: unknown) {
  if (!(error instanceof TempoApiError)) {
    return "Unable to reach the AI assistant. Check your connection and try again.";
  }
  if (error.code === "304" || error.status === 404) return "This chat is no longer available. It may have been deleted.";
  if (error.code === "305") return "This chat has expired. Start a new chat to keep asking questions.";
  if (error.code === "310") return "A reply is already being written in this chat. Try again in a moment.";
  if (error.code === "309") return "The chat memory is temporarily unavailable. Try again shortly.";
  if (error.code === "311") return "Chat memory is not set up in this environment.";
  if (error.status === 401) return "Your session has expired. Sign in again.";
  return error.message;
}

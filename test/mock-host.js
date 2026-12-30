// Mock-host harness: loads init.js with service stubs, renders every surface and asserts
// the new A/B features. Run: node test/mock-host.js
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const update = process.argv.includes("--auto") ? require("./update")() : null;
const now = 1_700_000_000_000;
let clock = now;
let failures = 0;
function check(name, ok, detail) {
	if (!ok) {
		failures++;
		console.error("FAIL " + name + (detail ? " :: " + detail : ""));
	} else {
		console.log("ok   " + name);
	}
}

function signal() {
	const fns = new Set();
	return {
		Connect(fn) { fns.add(fn); return () => fns.delete(fn); },
		Fire(...args) { for (const fn of fns) fn(...args); },
	};
}

function builder(kind) {
	return (props, children) => ({
		kind,
		props: props || {},
		children: Array.isArray(children) ? children : children ? [children] : [],
	});
}

const ui = new Proxy(
	{},
	{
		get(_target, key) {
			if (key === "text") return (value, props) => ({ kind: "text", value: String(value == null ? "" : value), props: props || {} });
			if (key === "spacer") return () => ({ kind: "spacer", props: {}, children: [] });
			if (key === "icon") return (name, props) => ({ kind: "icon", name: String(name), props: props || {}, children: [] });
			return builder(String(key));
		},
	},
);

function collect(node, out) {
	const list = out || [];
	if (!node || typeof node !== "object") return list;
	if (node.kind === "text") list.push(node.value);
	if (node.props) {
		if (typeof node.props.title === "string") list.push(node.props.title);
		if (typeof node.props.description === "string") list.push(node.props.description);
		if (typeof node.props.label === "string") list.push(node.props.label);
		if (typeof node.props.text === "string") list.push(node.props.text);
	}
	if (Array.isArray(node.children)) for (const child of node.children) collect(child, list);
	return list;
}

function walk(node, visit) {
	if (!node || typeof node !== "object") return;
	visit(node);
	if (Array.isArray(node.children)) for (const child of node.children) walk(child, visit);
}

const texts = (node) => collect(node).join(" ");

// The host hands a panel render a view; Memo rebuilds only when the version changes.
function viewStub() {
	const cache = new Map();
	const view = {
		dark: true,
		reducedMotion: false,
		builds: 0,
		Memo(key, version, build) {
			const hit = cache.get(key);
			if (hit && hit.version === version) return hit.node;
			view.builds++;
			const node = build();
			cache.set(key, { version, node });
			return node;
		},
		Handler: (fn) => fn,
	};
	return view;
}

function hashPixels(pixels) {
	let h = 2166136261;
	for (let i = 0; i < pixels.length; i += 7) h = Math.imul(h ^ pixels[i], 16777619) >>> 0;
	return h;
}

// ---- fixtures ----------------------------------------------------------------
const t0 = now - 60_000;
const session = {
	id: "ses_1",
	serverId: "local",
	title: "Mock session",
	directory: "/tmp/project",
	projectId: "proj_cloud",
	status: "busy",
	busy: true,
	updated: now - 1000,
	created: now - 3_600_000,
	messages: 3,
	messagesVersion: 4,
	cost: 0.12,
	providerId: "deepseek",
	modelId: "v4",
	usage: { input: 10_000, output: 4_000, reasoning: 1_000 },
};
const child = Object.assign({}, session, { id: "ses_kid", title: "Child", parentId: "ses_1", busy: false, status: "idle" });
const idleSession = Object.assign({}, session, { id: "ses_idle", title: "Idle session", busy: false, status: "idle", updated: now - 5000 });
const errorSession = Object.assign({}, session, { id: "ses_error", title: "Error session", busy: false, status: "error", updated: now - 7000 });
const waitSession = Object.assign({}, session, { id: "ses_wait", title: "Wait session", busy: true, status: "waiting-permission", updated: now - 3000 });
const stormSession = Object.assign({}, session, { id: "ses_storm", title: "Storm session", updated: now - 200 });
// Two worktrees of one project, and a folder that belongs to none. The host has no project or
// worktree list, so these are only visible through the directories their sessions carry.
const worktreeRoot = "/Users/me/.local/share/opencode/worktree/0656d9";
const worktreeA = Object.assign({}, session, { id: "ses_wt_a", title: "Worktree A", directory: worktreeRoot + "/agentscope-merge-web", projectId: "proj_cloud", busy: false, status: "idle", updated: now - 2000 });
const worktreeB = Object.assign({}, session, { id: "ses_wt_b", title: "Worktree B", directory: worktreeRoot + "/chassis-control", projectId: "proj_cloud", busy: false, status: "idle", updated: now - 9000 });
const goneWorktree = worktreeRoot + "/open-platform";
const goneSession = Object.assign({}, session, { id: "ses_wt_gone", title: "Gone worktree", directory: goneWorktree, projectId: "proj_cloud", busy: false, status: "idle", updated: now - 4000 });
const looseSession = Object.assign({}, session, { id: "ses_loose", title: "Loose", directory: "/tmp/loose", projectId: null, busy: false, status: "idle", updated: now - 12000 });
// A different repository that still carries the old shared projectId. A fresh /api/location
// resolves it to its own canonical folder, so it must not enter this project's picker.
const otherRepo = "/tmp/other-repo/cloud-server";
const otherRepoSession = Object.assign({}, session, { id: "ses_other_repo", title: "Other cloud-server", directory: otherRepo, projectId: "proj_cloud", busy: false, status: "idle", updated: now - 8000 });
const tabFixtures = [{ id: "tab_1", kind: "session", title: "Mock session", server: "local", directory: "/tmp/project", sessionId: "ses_1", active: true }];
const workspaceLocations = new Map([
	["/tmp/project", { id: "proj_current", canonical: "/tmp/project" }],
	[worktreeRoot + "/agentscope-merge-web", { id: "proj_current", canonical: "/tmp/project" }],
	[worktreeRoot + "/chassis-control", { id: "proj_current", canonical: "/tmp/project" }],
	["/tmp/loose", { id: "proj_loose", canonical: "/tmp/loose" }],
	[otherRepo, { id: "proj_other", canonical: otherRepo }],
]);

const workflowRows = [
	{
		id: "msg_w3",
		type: "assistant",
		time: { created: t0 + 3000 },
		content: [
			{ type: "tool", name: "todowrite", state: { status: "completed", input: { todos: [
				{ content: "Ship the diff strip", status: "completed" },
				{ content: "Mirror todos", status: "in_progress" },
				{ content: "Write harness", status: "pending" },
			] } }, time: { ran: t0 + 3100, completed: t0 + 3200 } },
			{ type: "tool", name: "execute", state: { status: "running", input: { command: "sleep 20" }, metadata: { toolCalls: [
				{ tool: "shell", status: "completed", input: { command: "npm run build" } },
				{ tool: "skill", status: "completed", input: { name: "guizang-ppt-skill" } },
				{ tool: "magpie.call_tool", status: "completed", input: { name: "agentmemory__memory_recall" } },
			] } }, time: { ran: t0 + 3150 } },
		],
	},
	{
		id: "msg_w2",
		type: "assistant",
		time: { created: t0 + 2000 },
		content: [
			{ type: "tool", name: "edit", state: { status: "completed", input: { filePath: "/tmp/project/src/panel.jsx" }, metadata: { files: [{ path: "src/panel.jsx", additions: 8, deletions: 6 }] } }, time: { ran: t0 + 2100, completed: t0 + 2200 } },
			{ type: "tool", name: "grep", state: { status: "error", input: { pattern: "trace" }, error: { message: "No files matched" } }, time: { ran: t0 + 2050, completed: t0 + 2150 } },
		],
	},
	{
		id: "msg_w1",
		type: "assistant",
		time: { created: t0 + 1000 },
		content: [
			{ type: "tool", name: "read", state: { status: "completed", input: { filePath: "/tmp/project/init.js" } }, time: { ran: t0 + 1100, completed: t0 + 1500 } },
			{ type: "tool", name: "bash", state: { status: "completed", input: { command: "npm test" } }, time: { ran: t0 + 1150, completed: t0 + 1600 } },
		],
	},
	{ id: "msg_u1", type: "user", text: "first request", time: { created: t0 } },
];

const idleRows = [
	{ id: "msg_i2", type: "assistant", time: { created: t0 + 2000 }, content: [
		{ type: "tool", name: "edit", state: { status: "completed", input: { filePath: "/tmp/project/README.md" } }, time: { ran: t0 + 2100, completed: t0 + 2400 } },
	] },
	{ id: "msg_i1", type: "assistant", time: { created: t0 + 1000 }, content: [
		{ type: "tool", name: "read", state: { status: "completed", input: { filePath: "/tmp/project/init.js" } }, time: { ran: t0 + 1100, completed: t0 + 1400 } },
	] },
	{ id: "msg_iu", type: "user", text: "idle request", time: { created: t0 } },
];

const errorRows = [
	{ id: "msg_e2", type: "assistant", time: { created: t0 + 2000 }, content: [
		{ type: "tool", name: "execute", state: { status: "error", input: { command: "npm test" }, error: { message: "Command failed: exit 1" } }, time: { ran: t0 + 2100, completed: t0 + 2600 } },
	] },
	{ id: "msg_e1", type: "assistant", time: { created: t0 + 1000 }, content: [
		{ type: "tool", name: "read", state: { status: "completed", input: { filePath: "/tmp/project/init.js" } }, time: { ran: t0 + 1100, completed: t0 + 1400 } },
	] },
	{ id: "msg_eu", type: "user", text: "broken request", time: { created: t0 } },
];

const waitRows = [
	{ id: "msg_p2", type: "assistant", time: { created: t0 + 2000 }, content: [
		{ type: "tool", name: "bash", state: { status: "pending", input: { command: "rm -rf build" } }, time: { created: t0 + 2100 } },
	] },
	{ id: "msg_p1", type: "assistant", time: { created: t0 + 1000 }, content: [
		{ type: "tool", name: "read", state: { status: "completed", input: { filePath: "/tmp/project/init.js" } }, time: { ran: t0 + 1100, completed: t0 + 1400 } },
	] },
	{ id: "msg_pu", type: "user", text: "permission request", time: { created: t0 } },
];

const workflowBySession = { ses_idle: idleRows, ses_error: errorRows, ses_wait: waitRows };

const assistantRows = [
	{
		id: "msg_a1",
		type: "assistant",
		tokens: { output: 800, reasoning: 200 },
		time: { created: t0 + 2000, firstToken: t0 + 2100, streamed: t0 + 4000, completed: t0 + 5000 },
		content: [{ type: "tool", name: "bash" }, { type: "tool", name: "edit" }, { type: "text", text: "done" }],
	},
	{
		id: "msg_a2",
		parentID: "msg_u2",
		type: "assistant",
		tokens: { output: 300, reasoning: 50 },
		time: { created: t0 + 6000, firstToken: t0 + 6100, streamed: t0 + 8000, completed: t0 + 9000 },
		content: [{ type: "text", text: "second" }],
	},
];
const userRows = [
	{ id: "msg_u2", type: "user", text: "second request", time: { created: t0 + 5500 } },
	{ id: "msg_u1", type: "user", text: "first request", time: { created: t0 } },
];
// 60 requests, newest first; the server hands them over in pages of 20.
const manyUserRows = Array.from({ length: 60 }, (_, i) => {
	const n = 60 - i;
	return { id: "msg_m" + n, type: "user", text: "request " + n, time: { created: t0 + n * 1000 } };
});
// 240 newer replies fill eight pages; the oldest displayed request needs page nine.
const manyAssistantRows = Array.from({ length: 241 }, (_, i) => {
	const created = t0 + (i < 240 ? 60240 - i : 31000);
	return {
		id: "msg_ma" + i,
		type: "assistant",
		tokens: { output: 1, reasoning: 0 },
		time: { created, firstToken: created, streamed: created + 1, completed: created + 1 },
		content: [],
	};
});
const manySession = Object.assign({}, session, { id: "ses_many", title: "Many turns", busy: false, status: "idle", updated: now - 2000 });

const diffFiles = [
	{ path: "init.js", status: "modified", added: 40, removed: 2 },
	{ path: "src/panel.jsx", status: "modified", added: 8, removed: 6 },
];
const diffSummary = { status: "ready", source: "git", files: 2, added: 48, removed: 8, dirty: true };
const diffDoc = {
	Totals: () => ({ files: 2, added: 48, removed: 8 }),
	Files: () => diffFiles,
	Status: () => "ready",
	Changed: signal(),
	Close() { this.closed = true; },
};

const calls = { panes: [], slots: [], dialogs: [], dialogSpecs: {}, dialogCloses: 0, commands: [], notifications: [], chimes: [], locks: 0, released: 0, copied: [], scrolled: [], toasts: [], refreshes: 0, refreshLog: [], prefsGets: 0, userFetches: 0, runs: [], surfaces: [], uploads: [], releases: [], drafts: [], projects: [], tabFocus: [], revealed: [], editor: null, editorFocus: 0, locationChecks: [], confirms: [], worktreeDeletes: [] };
let routed = session;
let confirmResult = true;
let composerDir = "";
let failUser = false;
let panelState = "closed";
let allowSurface = true;
let surfaceSeq = 0;
let onUpload = null;
let processResult = { ok: true, code: 0, stdout: "updated /tmp/plugins/opencode-hub", stderr: "", timedOut: false };

const defaultTurns = [
	{ role: "user", messageId: "msg_u1", timestamp: t0, text: "first request" },
	{ role: "assistant", messageId: "msg_a1", timestamp: t0 + 2000, text: "done" },
	{ role: "user", messageId: "msg_u2", timestamp: t0 + 5500, text: "second request" },
	{ role: "assistant", messageId: "msg_a2", timestamp: t0 + 6000, text: "second" },
];
let timelineTurns = defaultTurns;

const deletedEvent = signal();
const services = {
	Sessions: {
		Changed: signal(),
		RoutedChanged: signal(),
		Routed: () => routed,
		Get: (id) => ({ ses_kid: child, ses_idle: idleSession, ses_error: errorSession, ses_wait: waitSession, ses_storm: stormSession, ses_many: manySession }[id] || session),
		List: () => [session, child, worktreeA, worktreeB, goneSession, looseSession, otherRepoSession],
	},
	Tabs: {
		List: () => tabFixtures,
		Focus: (id) => calls.tabFocus.push(id),
	},
	Servers: { Current: () => "local" },
	Composer: { Directory: () => composerDir },
	Models: { Get: () => ({ modelName: "deepseek-v4", contextLimit: 100_000 }) },
	Timeline: {
		Changed: signal(),
		ActiveMessageChanged: signal(),
		Turns: () => timelineTurns,
		ActiveMessage: () => null,
		ScrollToMessage: (...a) => calls.scrolled.push(a),
	},
	Layout: {
		OpenPanel: (...a) => calls.panes.push(a),
		PanelState: () => panelState,
		OpenSettings: (...a) => calls.panes.push(a),
		OpenDraft: (...a) => calls.drafts.push(a),
		OpenProject: (...a) => calls.projects.push(a),
	},
	Server: {
		OnEvent: (name, opts) => name === "session.deleted" && opts.server === "*" ? deletedEvent : signal(),
		RequestAsync: async (method, url, body) => {
			if (method === "DELETE" && url === "/api/worktree") {
				calls.worktreeDeletes.push(body);
				return { ok: true, status: 204 };
			}
			if (url.startsWith("/api/location?")) {
				const path = new URLSearchParams(url.split("?")[1] || "").get("location[directory]");
				calls.locationChecks.push(path);
				const location = workspaceLocations.get(path);
				return location
					? { ok: true, status: 200, json: { directory: path, project: { id: location.id, directory: path, canonical: location.canonical } } }
					: { ok: false, status: 404 };
			}
			if (url.includes("type=assistant")) {
				if (url.includes("/ses_many/")) {
					const query = new URLSearchParams(url.split("?")[1]);
					const cursor = query.get("cursor");
					const start = cursor === null ? 0 : Number(cursor);
					if ((cursor !== null && query.has("order")) || !Number.isInteger(start) || start < 0 || start % 30) return { ok: false, status: 400 };
					const next = start + 30 < manyAssistantRows.length ? String(start + 30) : null;
					return { ok: true, json: { data: manyAssistantRows.slice(start, start + 30), cursor: { previous: null, next } } };
				}
				return { ok: true, json: { data: assistantRows } };
			}
			if (url.includes("type=user")) {
				calls.userFetches++;
				if (failUser) return { ok: false, status: 500, error: "offline" };
				if (url.includes("/ses_many/")) {
					const query = new URLSearchParams(url.split("?")[1]);
					const page = (a, b, next) => ({ ok: true, json: { data: manyUserRows.slice(a, b), cursor: { previous: null, next } } });
					const cur = query.get("cursor");
					if (!cur) return page(0, 20, "older+user=");
					if (query.has("order")) return { ok: false, status: 400 };
					if (cur === "older+user=") return page(20, 40, "older+user2=");
					if (cur === "older+user2=") return page(40, 60, null);
					return { ok: false, status: 400 };
				}
				return { ok: true, json: { data: userRows, cursor: null } };
			}
			if (url.startsWith("/api/session/ses_1/message?")) {
				const query = new URLSearchParams(url.split("?")[1]);
				if (!query.has("cursor")) {
					return { ok: true, json: { data: workflowRows.slice(0, 2), cursor: { previous: null, next: "older+page=" } } };
				}
				if (query.has("order") || query.get("cursor") !== "older+page=") return { ok: false, status: 400 };
				return { ok: true, json: { data: workflowRows.slice(2), cursor: { previous: "newer", next: null } } };
			}
			const match = url.match(/\/api\/session\/([^/]+)\/message/);
			const rows = match && workflowBySession[decodeURIComponent(match[1])] ? workflowBySession[decodeURIComponent(match[1])] : workflowRows;
			return {
				ok: true,
				json: {
					data: rows,
					cursor: null,
				},
			};
		},
	},
	Http: { FetchAsync: async () => ({ ok: true, json: { version: "9.9.9", dist: { integrity: update?.integrity || "sha512-" + "A".repeat(86) + "==" } } }) },
	Process: {
		RunAsync: async (spec) => {
			calls.runs.push(spec);
			return processResult;
		},
	},
	Images: {
		FromSvg: () => "img-1",
		CreateSurface: (w, h) => {
			if (!allowSurface) return null;
			const id = "surf-" + ++surfaceSeq;
			calls.surfaces.push({ id, w, h });
			return id;
		},
		UpdateRgba: (id, pixels, w, h) => {
			if (!allowSurface) return false;
			const hash = hashPixels(pixels);
			// Track the pet outline separately from the moving landscape.
			let outline = 0;
			for (let i = 0; i < pixels.length; i += 16) {
				if (pixels[i] === 72 && pixels[i + 1] === 46 && pixels[i + 2] === 41) outline = Math.imul(outline, 31) + i;
			}
			calls.uploads.push({ id, w, h, hash, outline });
			// Only the newest picture is kept: a check that counts a colour reads it right away.
			calls.lastUpload = { hash, w, pixels: pixels.slice() };
			// The host redraws the panel on the next frame after a surface upload, never inside it.
			if (onUpload) setTimeout(() => { try { onUpload(id); } catch (_) {} }, 0);
			return true;
		},
		Release: (id) => calls.releases.push(id),
	},
	Embeds: { Available: () => false, Changed: signal(), Message: signal() },
	Theme: { IsDark: () => true, Resolve: () => "#202020", Changed: signal() },
	App: { ReducedMotion: () => false, ReducedMotionChanged: signal() },
	System: {
		Now: () => clock,
		CopyText: (v) => calls.copied.push(v),
		Reveal: (v) => calls.revealed.push(v),
		OpenExternal: () => {},
	},
	I18n: {
		Locale: () => ({ tag: "en" }),
		Number: (value, opts) => {
			const f = opts && opts.maxFraction != null ? opts.maxFraction : 0;
			return Number(value).toFixed(f).replace(/\.0$/, "");
		},
	},
	Store: { Value: () => ({ Get: prefs.Get, Set: prefs.Set, Changed: prefs.Changed }) },
	Diff: {
		Summary: () => diffSummary,
		Files: () => diffFiles,
		Open: () => diffDoc,
	},
	Dialog: {
		Open: (id, data) => calls.dialogs.push({ id, data }),
		Close: () => { calls.dialogCloses++; },
		ConfirmAsync: (opts) => { calls.confirms.push(opts); return Promise.resolve(confirmResult); },
	},
	Notifications: { Notify: (spec) => calls.notifications.push(spec) },
	Audio: { PlayBytesAsync: (bytes, mime) => { calls.chimes.push({ bytes: bytes.length, mime }); return Promise.resolve(true); } },
	Power: { KeepAwake: () => { calls.locks++; return { Release() { calls.released++; } }; } },
	Toast: { Show: (spec) => calls.toasts.push(spec) },
};

const prefs = (() => {
	let value = {};
	const changed = signal();
	return {
		Changed: changed,
		Get: () => { calls.prefsGets++; return Object.assign({}, value); },
		Set: (next) => { value = next; changed.Fire(next); },
	};
})();

function handle(tag) {
	return { Refresh() { calls.refreshes++; calls.refreshLog.push(tag); }, Withdraw() {} };
}

// The host owns text editing; the mock keeps the same Editor surface plus its change signal.
function editorStub(initial) {
	let text = String(initial || "");
	let version = 0;
	const changed = signal();
	const submitted = signal();
	const focusChanged = signal();
	const keyPressed = signal();
	const editor = {
		Text: () => text,
		SetText(value) { text = String(value == null ? "" : value); version++; changed.Fire(text); },
		Version: () => version,
		Focus() { calls.editorFocus++; focusChanged.Fire(true); },
		Blur() { focusChanged.Fire(false); },
		SelectAll() {},
		Focused: () => false,
		Selection: () => ({ start: 0, stop: text.length }),
		SetSelection() {},
		Insert(value) { text += String(value == null ? "" : value); version++; changed.Fire(text); },
		Undo() {}, Redo() {},
		Changed: changed,
		Submitted: submitted,
		FocusChanged: focusChanged,
		KeyPressed: keyPressed,
	};
	calls.editor = editor;
	return editor;
}

const ctx = {
	GetService: (name) => services[name],
	CreateEditor: (initial) => editorStub(initial),
	AddSlot: (spec) => { calls.slots.push(spec); return handle(spec.at); },
	AddPanel: (spec) => { calls.panes.push(spec); return handle("panel:" + spec.id); },
	AddSettingsPage: (spec) => { calls.settings = spec; return handle("settings"); },
	AddDialog: (spec) => { calls.dialogSpecs[spec.id] = spec; return handle("dialog:" + spec.id); },
	AddTitlebarItem: (spec) => { calls.title = spec; return handle("title"); },
	AddComposerPill: (spec) => { calls.pill = spec; return handle("pill"); },
	AddCommand: (spec) => calls.commands.push(spec),
	Disposing: signal(),
};

// ---- load the plugin ---------------------------------------------------------
const pending = new Set();
const waits = [];
const task = {
	spawn(fn) {
		const p = Promise.resolve()
			.then(fn)
			.catch((err) => { console.error("task error", err && err.message); })
			.finally(() => pending.delete(p));
		pending.add(p);
		return p;
	},
	wait(seconds) {
		const ms = Number(seconds) * 1000;
		if (!Number.isFinite(ms) || ms <= 0) return Promise.resolve();
		return new Promise((resolve) => waits.push({ at: clock + ms, resolve }));
	},
};
globalThis.task = task;

const src = fs.readFileSync(path.join(__dirname, "..", "init.js"), "utf8");
let windowFactory = null;
const pluginStub = { defineWindow: (fn) => { windowFactory = fn; return { plugin: true }; } };
const requireStub = (name) => {
	if (name === "@opencode/plugin") return pluginStub;
	if (name === "@opencode/ui") return ui;
	throw new Error("unexpected require: " + name);
};
const mod = { exports: {} };
const wrapper = vm.runInThisContext("(function(require, module, exports, __filename, __dirname){" + src + "\n})", { filename: "init.js" });
wrapper(requireStub, mod, mod.exports, "init.js", __dirname);
check("defineWindow called", typeof windowFactory === "function");
windowFactory(ctx);

async function settle(rounds, stepMs) {
	const step = stepMs || 50;
	for (let i = 0; i < (rounds || 3); i++) {
		await new Promise((r) => setTimeout(r, 10));
		clock += step;
		while (waits.length) {
			const due = waits.reduce((a, b) => (a.at <= b.at ? a : b));
			if (due.at > clock) break;
			waits.splice(waits.indexOf(due), 1);
			due.resolve();
			await new Promise((r) => setTimeout(r, 0));
		}
		await Promise.race([
			Promise.allSettled(Array.from(pending)),
			new Promise((r) => setTimeout(r, 40)),
		]);
	}
}

(async () => {
	if (update) {
		await settle(5, 1000);
		require("node:assert/strict").equal(calls.runs.length, 1, "expected one automatic update");
		update.verify(calls.runs[0]);
		console.log("automatic update checks passed");
		return;
	}
	// The startup check sees 9.9.9 available; with the pref off it must announce, not install.
	prefs.Set({ autoUpdate: false });
	await settle(5);
	const barSpec = calls.slots.find((s) => s.at === "window.bottom");
	check("bar slot registered", !!barSpec);
	const bar = barSpec.render(null, { sessionId: "ses_1", width: 300 });
	check("bar renders", !!bar);
	check("bar shows change totals", texts(bar).includes("+48") && texts(bar).includes("−8"), texts(bar));
	check("bar drops vanity counters", !texts(bar).includes("messages") && !texts(bar).includes("hours"), texts(bar));
	check("bar shows turn timing", texts(bar).includes("this turn"), texts(bar));
	check("bar draws the status dot", walkFind(bar, (n) => n.kind === "box" && String(n.props?.key || "").indexOf("dot-") === 0 && n.props.fill === "status-success"));

	// The workspace chip opens a large picker for this project's folders: folders whose
	// sessions carry the routed session's project id, plus the current folder. The host
	// exposes no project or worktree list, so a worktree with neither a session nor a tab
	// stays invisible here, and nothing here deletes one.
	const chip = (() => {
		let hit = null;
		walk(bar, (n) => { if (!hit && String(n.props?.key || "") === "hub-bar-ws") hit = n; });
		return hit;
	})();
	check("bar shows the current folder", !!chip && texts(chip).includes("project"), texts(bar));
	const wsIcon = (() => {
		let hit = null;
		walk(chip, (n) => { if (!hit && n.kind === "icon" && n.props?.key === "hub-ws-icon") hit = n; });
		return hit;
	})();
	const wsIconBox = (() => {
		let hit = null;
		walk(chip, (n) => { if (!hit && n.props?.key === "hub-ws-iconbox") hit = n; });
		return hit;
	})();
	check("the workspace chip starts with a centered plugin worktree icon", !!wsIcon && wsIcon.name === "workspace-pulse" && chip.children[0] === wsIconBox && wsIconBox.children[0] === wsIcon && wsIconBox.props.w === 16 && wsIconBox.props.h === 16, wsIcon && wsIcon.name);
	check("the chip icon is driven by the host loop", !!wsIconBox && wsIconBox.props.loop === "blink:3:0.55", wsIconBox && String(wsIconBox.props.loop));
	const wsSvg = fs.readFileSync(path.join(__dirname, "..", "icons", "workspace-pulse.svg"), "utf8");
	check("the worktree icon is animated SVG in currentColor", /<animate\b/.test(wsSvg) && /repeatCount="indefinite"/.test(wsSvg) && wsSvg.includes("currentColor"), wsSvg.slice(0, 200));
	check("the worktree icon is an original 16px graph", /viewBox="0 0 16 16"/.test(wsSvg) && (wsSvg.match(/<circle\b/g) || []).length === 4 && (wsSvg.match(/<path\b/g) || []).length === 1 && !wsSvg.includes("M26.666") && !/#[0-9a-f]{3,8}/i.test(wsSvg), wsSvg.slice(0, 120));
	check("the worktree icon keeps a still first frame", /values="0.8;1.45;0.8"/.test(wsSvg) && /values="1;0.35;1"/.test(wsSvg));
	const barOrder = bar.children.map((child) => {
		if (walkFind(child, (n) => String(n.props?.key || "") === "hub-bar-status")) return "status";
		if (walkFind(child, (n) => String(n.props?.key || "") === "hub-bar-ws")) return "chip";
		if (child.kind === "text" && child.value === "deepseek-v4") return "model";
		return "";
	}).filter(Boolean);
	check("the chip sits between the status and the model", barOrder.join() === "status,chip,model", barOrder.join());
	const wsSpec = calls.dialogSpecs["hub-workspaces"];
	check("the workspace dialog is registered", !!wsSpec && wsSpec.title === "Workspaces" && typeof wsSpec.render === "function");
	check("the workspace dialog is a large picker", wsSpec.size === "large");
	const wsEditor = calls.editor;
	check("the workspace dialog owns its search editor", !!wsEditor && typeof wsEditor.SetText === "function");
	const focusBefore = calls.editorFocus;
	const openWorkspaces = async () => {
		chip.props.onPress();
		await settle(2);
		return wsSpec ? wsSpec.render(viewStub(), {}) : null;
	};
	const rowOf = (tree, name) => {
		let hit = null;
		walk(tree, (n) => { if (!hit && String(n.props?.key || "").indexOf("hub-ws-row-") === 0 && texts(n).includes(name)) hit = n; });
		return hit;
	};
	const findNode = (root, match) => {
		let hit = null;
		walk(root, (n) => { if (!hit && match(n)) hit = n; });
		return hit;
	};
	const rowAction = (row, label) => {
		let hit = null;
		walk(row, (n) => {
			if (hit || (n.kind !== "button" && n.kind !== "iconButton" && n.kind !== "pill") || !n.props) return;
			if (n.props.text === label || n.props.label === label) hit = n;
		});
		return hit;
	};
	const wsRows = (tree) => {
		const rows = [];
		walk(tree, (n) => { if (String(n.props?.key || "").indexOf("hub-ws-row-") === 0) rows.push(n); });
		return rows;
	};
	let tree = await openWorkspaces();
	const opened = calls.dialogs[calls.dialogs.length - 1];
	check("the chip opens the workspace dialog", !!opened && opened.id === "hub-workspaces", JSON.stringify(opened));
	check("opening the dialog focuses its search field", calls.editorFocus === focusBefore + 1, String(calls.editorFocus - focusBefore));
	const header = findNode(tree, (n) => n.props?.key === "hub-ws-header");
	check("the dialog has a heading and a description", !!header && header.props.title === "Workspaces" && header.props.description === "Main repo is the root. Pick a node to open a session.", header && header.props.description);
	check("the dialog fills the large picker and returns focus to the chip", tree.kind === "frame" && tree.props.h === "full" && tree.props.focusReturn === "hub-bar-ws", tree.kind + " / " + tree.props.focusReturn);
	const fieldNode = findNode(tree, (n) => n.props?.key === "hub-ws-search");
	check("the search field leads into the workspace list", !!fieldNode && fieldNode.kind === "field" && fieldNode.props.icon === "magnifying-glass" && fieldNode.props.focusDown === "hub-ws-list", fieldNode && fieldNode.props.focusDown);
	const rows = wsRows(tree);
	const rowNames = rows.map((r) => texts(r));
	check("the dialog lists only folders canonically in the current workspace", rows.length === 3 && !rowNames.some((x) => x.includes("loose") || x.includes("open-platform") || x.includes("other-repo")), JSON.stringify(rowNames));
	check("the current folder comes first and is marked", texts(rows[0]).includes("project") && texts(rows[0]).includes("Current") && rows.filter((r) => texts(r).includes("Current")).length === 1, JSON.stringify(rowNames));
	check("the main repository is the root node", texts(rows[0]).includes("Main repo"), texts(rows[0]));
	const treeCol = findNode(tree, (n) => n.props?.key === "hub-ws-tree");
	check("worktrees sit on a file-tree rail under the main repo", !!treeCol && treeCol.kind === "col" && treeCol.children.length === rows.length - 1 && treeCol.children.every((c) => String(c.props?.key || "").indexOf("hub-ws-branch-") === 0), JSON.stringify(treeCol && treeCol.props));
	const firstBranch = treeCol && treeCol.children[0];
	const firstGutter = firstBranch && firstBranch.children[0];
	check("each worktree has an indent stub, then an indented node", !!firstBranch && firstBranch.children.length === 2 && firstBranch.children[1].children[0] === rowOf(tree, "agentscope-merge-web"), JSON.stringify(firstBranch && firstBranch.children.map((c) => c.props?.key)));
	check("the rail is visible and the row gap is larger", !!firstGutter && firstGutter.props.border === "border-strong" && firstGutter.props.borderSides?.[3] === 1 && firstBranch.props.py === 7 && findNode(tree, (n) => n.props?.key === "hub-ws-list").props.gap === 10, JSON.stringify(firstGutter && firstGutter.props));
	const lastBranch = treeCol && treeCol.children[treeCol.children.length - 1];
	const lastGutter = lastBranch && lastBranch.children[0];
	check("the last branch stops at the stub instead of running down", !!lastGutter && lastGutter.kind === "col" && lastGutter.children[0].props?.h === "50%" && lastGutter.children[0].props?.borderSides?.[3] === 1 && lastGutter.children[1].props?.key === "hub-ws-branch-stub-1", JSON.stringify(lastGutter && lastGutter.children.map((c) => c.props)));
	check("the tree has no full-width margin overflow", !!treeCol && treeCol.props.ml === undefined && treeCol.props.w === "full");
	check("the old chevron chain is gone", !walkFind(tree, (n) => /^hub-ws-edge-[0-9]+$/.test(String(n.props?.key || ""))));
	check("the row reads avatar, text, then actions left to right", rows.every((r) => r.props.direction === "row") && rows.every((r) => {
		const keys = (r.children || []).map((c) => String(c.props?.key || ""));
		return keys.length === 3 && keys[0].indexOf("hub-ws-avatar-") === 0 && keys[1].indexOf("hub-ws-text-") === 0 && keys[2].indexOf("hub-ws-actions-") === 0;
	}), JSON.stringify(rows[0].children && rows[0].children.map((c) => c.props?.key)));
	const wsFooter = findNode(tree, (n) => n.props?.key === "hub-ws-footer");
	check("the dialog footer is left aligned", !!wsFooter && wsFooter.props.justify === "start", wsFooter && wsFooter.props.justify);
	check("folders are checked through the host location resolver", calls.locationChecks.includes(worktreeRoot + "/agentscope-merge-web") && calls.locationChecks.includes(goneWorktree) && calls.locationChecks.includes(otherRepo), JSON.stringify(calls.locationChecks));
	check("a different repository with the same stored projectId is excluded", !rowNames.some((x) => x.includes("other-repo")), JSON.stringify(rowNames));
	check("a missing workspace is hidden instead of remaining clickable", !rowNames.some((x) => x.includes("open-platform")), JSON.stringify(rowNames));
	check("the dialog states how many missing folders were hidden", texts(tree).includes("1 missing folder hidden"), texts(tree));
	const avatar = findNode(rows[0], (n) => String(n.props?.key || "").indexOf("hub-ws-avatar-") === 0);
	check("each workspace starts with an initial tile", !!avatar && String(avatar.props.fill || "").indexOf("avatar-") === 0 && texts(avatar).length === 1, avatar && avatar.props.fill);
	check("a folder offers copy and reveal actions", !!rowAction(rowOf(tree, "agentscope-merge-web"), "Copy path") && !!rowAction(rowOf(tree, "agentscope-merge-web"), "Open containing folder"));
	const copyPill = rowAction(rowOf(tree, "agentscope-merge-web"), "Copy path");
	const revealAction = rowAction(rowOf(tree, "agentscope-merge-web"), "Open containing folder");
	const rootAction = rowAction(rows[0], "Main repo");
	const currentAction = rowAction(rows[0], "Current workspace");
	check("all four controls are icon-only buttons with hover help", !!copyPill && copyPill.kind === "iconButton" && revealAction.kind === "iconButton" && rootAction.kind === "iconButton" && currentAction.kind === "iconButton" && [copyPill, revealAction, rootAction, currentAction].every((b) => b.props.help && b.props.icon && b.props.label), copyPill && copyPill.kind);
	const rootActions = findNode(rows[0], (n) => String(n.props?.key || "").indexOf("hub-ws-actions-") === 0);
	const actionButtons = (rootActions && rootActions.children || []).filter((n) => n && n.kind === "iconButton");
	check("all four controls share one centered row", !!rootActions && rootActions.props.align === "center" && actionButtons.length === 4 && actionButtons.map((n) => n.props.icon).join(",") === "line-md-home,line-md-check,line-md-clipboard,line-md-folder", JSON.stringify(actionButtons.map((n) => n.props.icon)));
	for (const name of ["line-md-home", "line-md-check", "line-md-clipboard", "line-md-folder", "line-md-close"]) {
		const svg = fs.readFileSync(path.join(__dirname, "..", "icons", name + ".svg"), "utf8");
		check("line-md icon is animated and monochrome: " + name, /<animate\b/.test(svg) && svg.includes("currentColor") && !/#[0-9a-f]{3,8}/i.test(svg) && !/<mask\b/.test(svg), svg.slice(0, 80));
	}
	check("the edit/new-session icon is gone from every node", !walkFind(tree, (n) => n.kind === "iconButton" && String(n.props?.icon || "").indexOf("new-session") === 0), "edit icon still present");
	check("the dialog no longer offers to add a workspace", !walkFind(tree, (n) => String(n.props?.key || "") === "hub-ws-add" || /Add workspace/i.test(n.props?.text || "")), "add button still present");

	wsEditor.SetText("chassis");
	await settle(1);
	tree = wsSpec.render(viewStub(), {});
	const filtered = wsRows(tree);
	check("typing narrows the list by name", filtered.length === 1 && texts(filtered[0]).includes("chassis-control"), JSON.stringify(filtered.map(texts)));
	check("the section count follows the filter", texts(tree).includes("1 of 3 workspaces"), texts(tree));
	wsEditor.SetText("open-platform");
	await settle(1);
	tree = wsSpec.render(viewStub(), {});
	check("search cannot bring back a hidden folder", wsRows(tree).length === 0, texts(tree));

	wsEditor.SetText("no-such-folder");
	await settle(1);
	tree = wsSpec.render(viewStub(), {});
	check("a filter with no matches explains itself", texts(tree).includes("No folder matches this filter."), texts(tree));
	check("an empty result renders no workspace rows", wsRows(tree).length === 0);
	const clearFilter = findNode(tree, (n) => n.props?.key === "hub-ws-clear");
	check("an empty result offers to clear the filter", !!clearFilter && clearFilter.kind === "button" && clearFilter.props.text === "Clear filter");
	if (clearFilter) clearFilter.props.onPress();
	await settle(1);
	check("clearing the filter brings the list back", wsEditor.Text() === "" && texts(wsSpec.render(viewStub(), {})).includes("chassis-control"));

	wsEditor.SetText("chassis");
	await settle(1);
	tree = wsSpec.render(viewStub(), {});
	const submitField = findNode(tree, (n) => n.props?.key === "hub-ws-search");
	const confirmsBeforeEnter = calls.confirms.length;
	const draftsBeforeEnter = calls.drafts.length;
	if (submitField && submitField.props.onSubmit) submitField.props.onSubmit({ text: "chassis" });
	check("Enter in the search asks before opening the first match", calls.confirms.length === confirmsBeforeEnter + 1, JSON.stringify(calls.confirms.at(-1)));
	await settle(2);
	check("Enter in the search opens the first match", calls.drafts.length === draftsBeforeEnter + 1 && calls.drafts[draftsBeforeEnter][0].directory === worktreeRoot + "/chassis-control", JSON.stringify(calls.drafts.slice(draftsBeforeEnter)));

	tree = await openWorkspaces();
	const closesBefore = calls.dialogCloses;
	rowAction(rowOf(tree, "agentscope-merge-web"), "Copy path").props.onPress();
	await settle(2);
	check("a folder copies its path", calls.copied.includes(worktreeRoot + "/agentscope-merge-web"), JSON.stringify(calls.copied));
	check("an action closes the dialog", calls.dialogCloses === closesBefore + 1 && wsSpec.render(viewStub(), {}) === null, String(calls.dialogCloses - closesBefore));

	tree = await openWorkspaces();
	const guardedRow = rowOf(tree, "agentscope-merge-web");
	const childKey = rowAction(guardedRow, "Copy path").props.key;
	const beforeGuard = { drafts: calls.drafts.length, closes: calls.dialogCloses, confirms: calls.confirms.length };
	guardedRow.props.onPress({ key: childKey });
	await settle(1);
	check("a bubbled child press does not run the row's switch action", calls.drafts.length === beforeGuard.drafts && calls.dialogCloses === beforeGuard.closes && calls.confirms.length === beforeGuard.confirms, JSON.stringify(beforeGuard) + " -> " + calls.drafts.length + "/" + calls.dialogCloses + "/" + calls.confirms.length);

	tree = await openWorkspaces();
	rowAction(rowOf(tree, "chassis-control"), "Open containing folder").props.onPress();
	await settle(2);
	check("a folder can be revealed", calls.revealed.includes(worktreeRoot + "/chassis-control"), JSON.stringify(calls.revealed));

	tree = await openWorkspaces();
	const confirmsBeforeClick = calls.confirms.length;
	const draftsBeforeClick = calls.drafts.length;
	const closesBeforeClick = calls.dialogCloses;
	rowOf(tree, "agentscope-merge-web").props.onPress();
	check("clicking a node asks whether to open its session first", calls.confirms.length === confirmsBeforeClick + 1, JSON.stringify(calls.confirms.at(-1)));
	const ask = calls.confirms.at(-1) || {};
	check("the confirmation names the node directory", String(ask.body || "").includes(worktreeRoot + "/agentscope-merge-web") && ask.title === "Open session?" && ask.confirmLabel === "Open" && ask.cancelLabel === "Cancel", JSON.stringify(ask));
	check("nothing opens before the confirmation resolves", calls.drafts.length === draftsBeforeClick && calls.dialogCloses === closesBeforeClick);
	await settle(2);
	check("confirming a folder without a tab opens a draft there", calls.drafts.length === draftsBeforeClick + 1 && calls.drafts[draftsBeforeClick][0].directory === worktreeRoot + "/agentscope-merge-web" && calls.drafts[draftsBeforeClick][0].serverKey === "local", JSON.stringify(calls.drafts.slice(draftsBeforeClick)));

	tree = await openWorkspaces();
	const beforeCancel = { drafts: calls.drafts.length, closes: calls.dialogCloses, confirms: calls.confirms.length };
	confirmResult = false;
	rowOf(tree, "chassis-control").props.onPress();
	await settle(2);
	check("cancelling the confirmation keeps the graph open and opens nothing", calls.confirms.length === beforeCancel.confirms + 1 && calls.drafts.length === beforeCancel.drafts && calls.dialogCloses === beforeCancel.closes && !!wsSpec.render(viewStub(), {}), JSON.stringify(beforeCancel));
	confirmResult = true;

	tree = await openWorkspaces();
	rowOf(tree, "project").props.onPress();
	await settle(2);
	check("confirming a folder with an open tab focuses it", calls.tabFocus.join() === "tab_1", JSON.stringify(calls.tabFocus));
	check("the add-workspace path is gone", calls.projects.length === 0, JSON.stringify(calls.projects));

	tree = await openWorkspaces();
	const rootDelete = rowAction(wsRows(tree)[0], "Delete folder");
	check("the main repo has no delete button", !rootDelete);
	const deleteButton = rowAction(rowOf(tree, "agentscope-merge-web"), "Delete folder");
	check("a non-main worktree has a delete icon button", !!deleteButton && deleteButton.kind === "iconButton" && deleteButton.props.icon === "line-md-close", deleteButton && deleteButton.props.icon);
	const deletesBefore = calls.worktreeDeletes.length;
	const confirmsBeforeDelete = calls.confirms.length;
	deleteButton.props.onPress();
	check("delete asks for confirmation first", calls.confirms.length === confirmsBeforeDelete + 1 && calls.confirms.at(-1).destructive === true && calls.confirms.at(-1).title === "Delete this folder?", JSON.stringify(calls.confirms.at(-1)));
	await settle(2);
	check("confirming delete calls the worktree DELETE API", calls.worktreeDeletes.length === deletesBefore + 1 && calls.worktreeDeletes[deletesBefore].projectID === "proj_current" && calls.worktreeDeletes[deletesBefore].directory === worktreeRoot + "/agentscope-merge-web" && calls.worktreeDeletes[deletesBefore].force === true, JSON.stringify(calls.worktreeDeletes.slice(deletesBefore)));
	const afterDelete = wsSpec.render(viewStub(), {});
	check("the deleted worktree disappears from the graph", !texts(afterDelete).includes("agentscope-merge-web") && wsRows(afterDelete).length === 2, JSON.stringify(wsRows(afterDelete).map(texts)));

	tree = await openWorkspaces();
	confirmResult = false;
	const beforeCancelDelete = calls.worktreeDeletes.length;
	rowAction(rowOf(tree, "chassis-control"), "Delete folder").props.onPress();
	await settle(2);
	check("cancelling delete keeps the worktree", calls.worktreeDeletes.length === beforeCancelDelete && !!wsSpec.render(viewStub(), {}), JSON.stringify(calls.worktreeDeletes.slice(beforeCancelDelete)));
	confirmResult = true;

	// A full snapshot counts child work without mixing servers or trusting stale project IDs.
	const listSessions = services.Sessions.List;
	const wsOriginal = listSessions();
	const wsExtra = [errorSession, waitSession,
		{ ...worktreeA, id: "question", status: "waiting-question", busy: true },
		{ ...worktreeB, id: "runner", parentId: worktreeB.id, busy: true },
		{ ...session, id: "unknown", busy: false, status: undefined },
		{ ...errorSession, id: "foreign", serverId: "remote" },
		{ ...otherRepoSession, id: "outside", status: "error" }];
	let wsReads = 0;
	services.Sessions.List = () => { wsReads++; return wsOriginal.concat(wsExtra); };
	const wsBar = () => findNode(barSpec.render(null, { sessionId: session.id, width: 300 }), n => n.props?.key === "hub-bar-ws");
	const wsRender = () => wsSpec.render(viewStub(), {});
	const wsNode = key => findNode(wsRender(), n => n.props?.key === key);
	let releaseLocation;
	const request = services.Server.RequestAsync;
	services.Server.RequestAsync = (...args) => args[1].startsWith("/api/location?") && !releaseLocation
		? new Promise(resolve => { releaseLocation = () => resolve(request(...args)); }) : request(...args);
	chip.props.onPress();
	await settle(1);
	const pendingCounts = !findNode(wsBar(), n => n.props?.key === "hub-ws-badge") && !wsNode("hub-ws-summary");
	releaseLocation?.();
	await settle(2);
	services.Server.RequestAsync = request;
	const wsSummary = "Attention 3 · Errors 1 · Waiting 2 · Running 2";
	const wsReady = texts(wsBar()).includes("● 3") && wsBar().props.label?.includes(wsSummary) && texts(wsRender()).includes(wsSummary);
	wsExtra.length = 0;
	wsReads = 0;
	const checksBeforeStorm = calls.locationChecks.length;
	for (let i = 0; i < 10; i++) services.Sessions.Changed.Fire(worktreeB);
	await settle(2);
	check("workspace snapshot gates counts, scopes child work and coalesces removal events", pendingCounts && wsReady && wsReads === 1 && calls.locationChecks.length === checksBeforeStorm && wsBar().props.help?.includes("Attention 0 · Errors 0 · Waiting 0 · Running 1"), JSON.stringify({ pendingCounts, wsReady, wsReads, help: wsBar().props.help }));
	wsExtra.push(errorSession);
	services.Sessions.Changed.Fire(errorSession);
	await settle(1);
	const hadError = wsBar().props.help.includes("Errors 1");
	wsExtra.pop();
	wsReads = 0;
	deletedEvent.Fire({ type: "session.deleted", serverId: "local-service-key", data: { sessionID: errorSession.id } });
	await settle(1);
	check("official deletion event removes counts without a Sessions.Changed", hadError && wsReads === 1 && wsBar().props.help.includes("Errors 0"), wsReads);
	services.Sessions.List = listSessions;

	const failedList = () => { throw new Error("mock session read failed"); };
	services.Sessions.List = failedList;
	await openWorkspaces();
	const retry = wsNode("hub-ws-retry");
	const failedState = texts(wsBar()).includes("?") && texts(wsRender()).includes("Session status unavailable") && !wsNode("hub-ws-summary") && !wsNode("hub-ws-empty");
	services.Sessions.List = listSessions;
	retry?.props.onPress();
	await settle(2);
	const recovered = !!wsNode("hub-ws-summary");
	let finishOld;
	services.Server.RequestAsync = (...args) => args[1].startsWith("/api/location?") && !finishOld
		? new Promise(resolve => { finishOld = () => resolve({ ok: false, status: 500 }); }) : request(...args);
	chip.props.onPress();
	await settle(1);
	services.Server.RequestAsync = request;
	await openWorkspaces();
	finishOld();
	await settle(1);
	check("workspace retry replaces unavailable state and ignores a late location failure", failedState && recovered && !!wsNode("hub-ws-summary") && wsRows(wsRender()).length === 3, JSON.stringify({ failedState, recovered }));

	const history = Array.from({ length: 5 }, (_, i) => ({ ...idleSession, id: "history-" + i, title: "Old history " + i, updated: i + 1 }));
	const active = Array.from({ length: 51 }, (_, i) => ({ ...worktreeA, id: "active-" + i, title: "Active " + i, busy: true }));
	services.Sessions.List = () => [...wsOriginal, ...history, ...active, { ...child, busy: true }];
	await openWorkspaces();
	const mainExpand = findNode(rowOf(wsRender(), "project"), n => n.props?.key?.startsWith("hub-ws-expand-"));
	const opensBeforeExpand = calls.confirms.length;
	mainExpand?.props.onPress();
	const mainText = texts(wsRender());
	const mainReady = mainText.includes("Old history 4") && !mainText.includes("Old history 0") && !mainText.includes("Child") && mainText.includes("1 active subagent");
	services.Sessions.Changed.Fire(session);
	await settle(2);
	const stillExpanded = texts(wsRender()).includes("Old history 4") && calls.confirms.length === opensBeforeExpand;
	wsEditor.SetText("old history 0");
	const searchReady = texts(wsRender()).includes("Old history 0") && !texts(wsRender()).includes("Old history 4") && wsRows(wsRender()).length === 1;
	services.Sessions.Changed.Fire(session);
	await settle(2);
	const searchRetained = texts(wsRender()).includes("Old history 0");
	wsEditor.SetText("");
	findNode(rowOf(wsRender(), "agentscope-merge-web"), n => n.props?.key?.startsWith("hub-ws-expand-"))?.props.onPress();
	let worktreeSessions = 0;
	walk(wsRender(), n => { if (n.props?.key?.startsWith("hub-ws-session-") && n.props.key.includes("active-")) worktreeSessions++; });
	check("workspace session lists preserve expansion, search hidden titles, and cap active rows", mainReady && stillExpanded && searchReady && searchRetained && worktreeSessions === 50 && texts(wsRender()).includes("2 more sessions"), JSON.stringify({ mainReady, stillExpanded, searchReady, searchRetained, worktreeSessions }));
	services.Sessions.List = listSessions;

	const getTurns = services.Timeline.Turns, scroll = services.Timeline.ScrollToMessage;
	// Routing an already-open Hub panel must not exercise the separate startup test.
	const previousPanelState = panelState; panelState = "open";
	const jumps = [];
	services.Timeline.Turns = id => { jumps.push(["turns", id]); return timelineTurns; };
	let jumpOk = true;
	services.Timeline.ScrollToMessage = (id, anchor, opts) => {
		jumps.push(["scroll", id, anchor, opts.highlight, !wsRender()]);
		services.Sessions.RoutedChanged.Fire(worktreeA);
		return jumpOk;
	};
	async function targetSession() {
		await openWorkspaces();
		wsEditor.SetText(worktreeA.title);
		return wsNode("hub-ws-session-" + worktreeA.id)?.props.onPress;
	}
	const currentTarget = async () => { routed = session; const press = await targetSession(); routed = worktreeA; return press; };
	const destination = await currentTarget();
	destination?.(); destination?.();
	await settle(1);
	const navigated = !wsRender() && JSON.stringify(jumps) === JSON.stringify([["turns", worktreeA.id], ["scroll", worktreeA.id, "msg_u2", true, true]]);
	const fallbackBefore = calls.drafts.length, noticesBefore = calls.toasts.length;
	jumpOk = false;
	(await currentTarget())?.();
	await settle(1);
	timelineTurns = [];
	(await currentTarget())?.();
	await settle(1);
	check("workspace jump closes before switching and falls back once per missing anchor", navigated && calls.drafts.length === fallbackBefore && calls.toasts.length === noticesBefore + 2 && jumps.filter(j => j[0] === "scroll").length === 2, JSON.stringify(jumps));
	routed = session;
	panelState = previousPanelState;
	timelineTurns = defaultTurns; services.Timeline.Turns = getTurns; services.Timeline.ScrollToMessage = scroll;

	services.Server.RequestAsync = async (...args) => {
		const result = await request(...args);
		if (args[1].startsWith("/api/location?") && result.status === 404) throw new Error("Location not found: /gone: http status: 404");
		return result;
	};
	await openWorkspaces();
	check("workspace ignores rejected location 404 without losing valid sessions", !!wsNode("hub-ws-summary") && texts(wsRender()).includes("1 missing folder hidden"), texts(wsRender()).slice(0, 160));
	services.Server.RequestAsync = request;

	services.Server.RequestAsync = async (...args) => {
		const result = await request(...args);
		if (args[1].startsWith("/api/location?") && result.status === 404) return { ok: false, status: 0, error: "GET /api/location: Location not found: /gone: http status: 404" };
		return result;
	};
	await openWorkspaces();
	check("workspace handles 404 encoded in a host error response", !!wsNode("hub-ws-summary") && texts(wsRender()).includes("1 missing folder hidden"), texts(wsRender()).slice(0, 160));
	services.Server.RequestAsync = request;

	const tabOpens = [];
	services.Tabs.Open = spec => { tabOpens.push(spec); return "target-tab"; };
	timelineTurns = [];
	panelState = "open";
	const beforeCold = calls.drafts.length, coldNotices = calls.toasts.length, priorScrolls = calls.scrolled.length;
	(await targetSession())?.();
	services.Timeline.Changed.Fire();
	const untouched = calls.scrolled.length === priorScrolls;
	routed = worktreeA;
	services.Sessions.RoutedChanged.Fire(routed);
	timelineTurns = defaultTurns;
	services.Timeline.Changed.Fire(); services.Timeline.Changed.Fire();
	const landed = calls.scrolled[priorScrolls];
	check("cold session highlights once only after its route and turns arrive", untouched && tabOpens.length === 1 && tabOpens[0].server === worktreeA.serverId && tabOpens[0].sessionId === worktreeA.id && !wsRender() && calls.drafts.length === beforeCold && calls.toasts.length === coldNotices && calls.scrolled.length === priorScrolls + 1 && landed[0] === worktreeA.id && landed[1] === "msg_u2" && landed[2].highlight, JSON.stringify({ tabOpens, landed }));
	panelState = previousPanelState; routed = session;
	delete services.Tabs.Open;

	services.Sessions.List = () => [...wsOriginal, ...history];
	await openWorkspaces();
	wsEditor.SetText("old history");
	const selected = calls.scrolled.length;
	services.Tabs.Open = spec => { routed = history.find(s => s.id === spec.sessionId); return "history-tab"; };
	findNode(wsRender(), n => n.props?.onSubmit)?.props.onSubmit({ text: "old history" });
	check("workspace title search Enter navigates to the first visible sorted session", calls.scrolled[selected]?.[0] === "history-4", JSON.stringify(calls.scrolled[selected]));
	delete services.Tabs.Open; routed = session;
	services.Sessions.List = listSessions;

	const beforeSameScope = calls.locationChecks.length;
	panelState = "open";
	services.Sessions.RoutedChanged.Fire(session);
	await settle(2);
	panelState = previousPanelState;
	check("workspace route within the same checkout reuses verified locations", calls.locationChecks.length === beforeSameScope, String(calls.locationChecks.length - beforeSameScope));

	const realDirectory = session.directory;
	session.directory = "";
	composerDir = "/tmp/draft-folder";
	const draftBar = barSpec.render(null, { sessionId: "ses_1", width: 300 });
	check("a session without a folder falls back to the composer", texts(draftBar).includes("draft-folder"), texts(draftBar));
	session.directory = realDirectory;
	composerDir = "";
	prefs.Set({ autoUpdate: false, showWorkspace: false });
	const barWithoutChip = barSpec.render(null, { sessionId: "ses_1", width: 300 });
	check("the chip follows its preference", !walkFind(barWithoutChip, (n) => String(n.props?.key || "") === "hub-bar-ws"));
	prefs.Set({ autoUpdate: false });
	// The panel starts closed: the startup ensure must open it exactly once, and must not
	// keep reopening one the user closed afterwards.
	panelState = "closed";
	const opensBefore = calls.panes.filter((e) => Array.isArray(e) && e[0] === "hub").length;
	check("startup opens a closed panel exactly once", opensBefore === 1, String(opensBefore));
	await settle(6, 500);
	const opensAfter = calls.panes.filter((e) => Array.isArray(e) && e[0] === "hub").length;
	check("startup does not reopen a panel the user closed", opensAfter === opensBefore, opensBefore + " -> " + opensAfter);
	panelState = "visible";

	const panelSpec = calls.panes.find((p) => p.id === "hub" && p.render);
	check("panel registered", !!panelSpec);
	const panelView = viewStub();
	const panelRender = (sessionId, width) => panelSpec.render(panelView, { sessionId, width: width || 320 });
	let panel = panelRender("ses_1");
	await settle(6);
	panel = panelRender("ses_1");
	check("panel renders", !!panel);
	const getsBefore = calls.prefsGets;
	panelRender("ses_1");
	check("panel reads stored preferences once, not per lookup", calls.prefsGets - getsBefore <= 1, String(calls.prefsGets - getsBefore));
	await settle(3, 1000);
	panel = panelRender("ses_1");
	check("startup version check surfaces the published version", texts(panel).includes("9.9.9"), texts(panel));
	check("panel shows workflow", texts(panel).includes("Workflow") || texts(panel).includes("任务工作流"), texts(panel));
	const workflowTicks = [];
	let workflowPrompt = null;
	let workflowToggle = null;
	let workflowHero = null;
	walk(panel, (node) => {
		const key = String(node.props?.key || "");
		if (key.indexOf("hub-trace-tick-") === 0) workflowTicks.push(node);
		if (key === "hub-workflow-prompt") workflowPrompt = node;
		if (key === "hub-trace-toggle") workflowToggle = node;
		if (key === "hub-trace-hero") workflowHero = node;
	});
	const tickOutline = (node) => node && node.children && node.children[0] && node.children[0].props && node.children[0].props.outlineWidth;
	check("workflow renders tool steps across message pages", workflowTicks.length === 3, workflowTicks.length ? String(workflowTicks.length) : texts(panel));
	if (!workflowTicks.length) { process.exitCode = 1; return; }
	check("workflow drops the conversation row", workflowPrompt === null);
	check("workflow starts with nothing selected", workflowTicks.every((node) => tickOutline(node) === 0), JSON.stringify(workflowTicks.map(tickOutline)));
	check("workflow points the hero at the latest step", !!workflowHero && texts(workflowHero).includes("Step 03"), workflowHero && texts(workflowHero));
	check("workflow hero is unstyled by default", !!workflowHero && !workflowHero.props.fill && workflowHero.props.outlineWidth === 0, workflowHero && JSON.stringify([workflowHero.props.fill, workflowHero.props.outlineWidth]));
	check("workflow does not fail a running step whose nested calls succeeded", !!workflowHero && texts(workflowHero).includes("Running") && !texts(workflowHero).includes("Failed"), workflowHero && texts(workflowHero));
	const scrollBefore = calls.scrolled.length;
	workflowTicks[0].props.onPress();
	check("workflow selection does not jump the conversation", calls.scrolled.length === scrollBefore, JSON.stringify(calls.scrolled.slice(scrollBefore)));
	panel = panelRender("ses_1");
	let pickedHero = null;
	const pickedTicks = [];
	walk(panel, (node) => {
		const key = String(node.props?.key || "");
		if (key === "hub-trace-hero") pickedHero = node;
		if (key.indexOf("hub-trace-tick-") === 0) pickedTicks.push(node);
	});
	check("clicking a step selects it", !!pickedHero && texts(pickedHero).includes("Step 01") && pickedHero.props.fill === "surface-2" && tickOutline(pickedTicks[0]) === 1, (pickedHero && texts(pickedHero)) + " / " + (pickedHero && pickedHero.props.fill) + " / " + tickOutline(pickedTicks[0]));
	const pickedRecentKeys = [];
	walk(panel, (node) => {
		const key = String(node.props?.key || "");
		if (key.indexOf("hub-trace-recent-") === 0) pickedRecentKeys.push(key);
	});
	check("selected step is not repeated in the recent list", !pickedRecentKeys.includes("hub-trace-recent-msg_w1"), JSON.stringify(pickedRecentKeys));
	pickedTicks[0].props.onPress();
	panel = panelRender("ses_1");
	let clearedHero = null;
	const clearedTicks = [];
	walk(panel, (node) => {
		const key = String(node.props?.key || "");
		if (key === "hub-trace-hero") clearedHero = node;
		if (key.indexOf("hub-trace-tick-") === 0) clearedTicks.push(node);
	});
	check("clicking the selected step clears it", !!clearedHero && texts(clearedHero).includes("Step 03") && !clearedHero.props.fill && clearedTicks.every((node) => tickOutline(node) === 0), (clearedHero && texts(clearedHero)) + " / " + (clearedHero && clearedHero.props.fill) + " / " + JSON.stringify(clearedTicks.map(tickOutline)));
	check("workflow labels calls by their target", texts(panel).includes("init.js") && texts(panel).includes("npm test") && texts(panel).includes("panel.jsx"), texts(panel));
	check("workflow shows nested shell, skill and MCP calls", texts(panel).includes("npm run build") && texts(panel).includes("guizang-ppt-skill") && texts(panel).includes("agentmemory__memory_recall"), texts(panel));
	check("workflow shows parallel calls", texts(panel).includes("parallel 2"), texts(panel));
	check("workflow surfaces tool errors", texts(panel).includes("No files matched"), texts(panel));
	check("workflow surfaces file diffs", texts(panel).includes("+8") && texts(panel).includes("−6"), texts(panel));
	check("workflow keeps every call in the header", texts(panel).includes("6 calls"), texts(panel));
	check("workflow can open the whole turn", !!workflowToggle && typeof workflowToggle.props.onPress === "function");
	workflowToggle.props.onPress();
	panel = panelRender("ses_1");
	const expandedSteps = [];
	let expandedScroll = null;
	walk(panel, (node) => {
		const key = String(node.props?.key || "");
		if (key.indexOf("hub-trace-step-") === 0) expandedSteps.push(node);
		if (key === "hub-trace-expanded-scroll") expandedScroll = node;
	});
	check("workflow expands every step", expandedSteps.length === 3, String(expandedSteps.length));
	check("expanded workflow starts unselected", expandedSteps.every((node) => !node.props.fill), JSON.stringify(expandedSteps.map((node) => node.props.fill)));
	check("expanded workflow keeps the current step in view", !!expandedScroll && expandedScroll.props.stickBottom === true);
	check("expanded workflow keeps every call", texts(panel).includes("todowrite") && texts(panel).includes("execute") && texts(panel).includes("grep") && texts(panel).includes("magpie.call_tool"), texts(panel));
	expandedSteps[1].props.onPress();
	panel = panelRender("ses_1");
	let expandedPickedHero = null;
	const pickedRows = [];
	walk(panel, (node) => {
		const key = String(node.props?.key || "");
		if (key === "hub-trace-hero") expandedPickedHero = node;
		if (key.indexOf("hub-trace-step-") === 0) pickedRows.push(node);
	});
	check("clicking an expanded step selects it", pickedRows[1].props.key === "hub-trace-step-msg_w2" && pickedRows[1].props.fill === "surface-2", JSON.stringify(pickedRows.map((node) => [node.props.key, node.props.fill])));
	pickedRows[1].props.onPress();
	panel = panelRender("ses_1");
	const clearedRows = [];
	walk(panel, (node) => { if (String(node.props?.key || "").indexOf("hub-trace-step-") === 0) clearedRows.push(node); });
	check("clicking an expanded step again clears it", clearedRows.every((node) => !node.props.fill), JSON.stringify(clearedRows.map((node) => node.props.fill)));
	panelRender("ses_idle");
	panelRender("ses_error");
	panelRender("ses_wait");
	await settle(8);
	const idlePanel = panelRender("ses_idle");
	check("idle workflow shows the finished step", texts(idlePanel).includes("README.md") && texts(idlePanel).includes("Done"), texts(idlePanel));
	check("idle workflow does not claim to be running", !texts(idlePanel).includes("Running"), texts(idlePanel));
	const errorPanel = panelRender("ses_error");
	check("failed turn names the failure", texts(errorPanel).includes("npm test") && texts(errorPanel).includes("Failed"), texts(errorPanel));
	check("failed turn keeps the tool error", texts(errorPanel).includes("Command failed: exit 1"), texts(errorPanel));
	const waitPanel = panelRender("ses_wait");
	check("waiting turn asks for permission", texts(waitPanel).includes("rm -rf build") && texts(waitPanel).includes("Waiting for permission"), texts(waitPanel));
	check("waiting turn is not drawn as running", !texts(waitPanel).includes("Running"), texts(waitPanel));
	const waitTicks = [];
	walk(waitPanel, (node) => {
		if (String(node.props?.key || "").indexOf("hub-trace-tick-") === 0) waitTicks.push(node);
	});
	check("waiting turn offers a step to select", waitTicks.length >= 1, String(waitTicks.length));
	waitTicks[0].props.onPress();
	const waitSelected = panelRender("ses_wait");
	check("selecting a step keeps the permission prompt", texts(waitSelected).includes("Waiting for permission"), texts(waitSelected));
	check("selecting a step does not redraw the waiting turn as running", !texts(waitSelected).includes("Running"), texts(waitSelected));
	let waitTick = null;
	walk(waitSelected, (node) => {
		if (node.props?.key === waitTicks[0].props.key) waitTick = node;
	});
	waitTick.props.onPress();
	calls.userFetches = 0;
	failUser = true;
	routed = stormSession;
	panelRender("ses_storm");
	await settle(2);
	const firstFetch = calls.userFetches;
	check("a failed directory fetch is attempted", firstFetch >= 1, String(firstFetch));
	panelRender("ses_storm");
	panelRender("ses_storm");
	await settle(2);
	check("a failed directory fetch is throttled for a minute", calls.userFetches === firstFetch, String(firstFetch) + " -> " + String(calls.userFetches));
	failUser = false;
	routed = session;
	// The directory pages with the same cursor contract as the workflow and keeps only
	// the newest 30 requests, however many pages the server needed.
	routed = manySession;
	panelRender("ses_many");
	await settle(4);
	const manyPanel = panelRender("ses_many");
	const roundIds = [];
	walk(manyPanel, (node) => {
		const key = String(node.props?.key || "");
		if (key.indexOf("hub-round-text-") === 0) roundIds.push(key.slice("hub-round-text-".length));
	});
	check("directory keeps the newest 30 requests across pages",
		roundIds.length === 30 && roundIds[0] === "msg_m60" && roundIds[29] === "msg_m31",
		roundIds.length + " rows, first " + roundIds[0] + ", last " + roundIds[roundIds.length - 1]);
	let oldestRound = null;
	walk(manyPanel, (node) => {
		if (node.props?.key === "hub-round-msg_m31") oldestRound = node;
	});
	check("directory pages receipts to the oldest displayed request", !!oldestRound && texts(oldestRound).includes("↳"), oldestRound ? texts(oldestRound) : "missing round");
	routed = session;
	// When the server fetch fails, the timeline fallback must keep the same 30-request window.
	const longTurns = [];
	for (let i = 1; i <= 35; i++) {
		longTurns.push({ role: "user", messageId: "msg_t" + i, timestamp: t0 + i * 1000, text: "turn " + i });
		longTurns.push({ role: "assistant", messageId: "msg_ta" + i, timestamp: t0 + i * 1000 + 500, text: "" });
	}
	timelineTurns = longTurns;
	failUser = true;
	routed = stormSession;
	panelRender("ses_storm");
	await settle(2);
	const stormPanel = panelRender("ses_storm");
	const fallbackIds = [];
	walk(stormPanel, (node) => {
		const key = String(node.props?.key || "");
		if (key.indexOf("hub-round-text-") === 0) fallbackIds.push(key.slice("hub-round-text-".length));
	});
	check("timeline fallback keeps the newest 30 requests",
		fallbackIds.length === 30 && fallbackIds[0] === "msg_t35" && fallbackIds[29] === "msg_t6",
		fallbackIds.length + " rows, first " + fallbackIds[0] + ", last " + fallbackIds[fallbackIds.length - 1]);
	timelineTurns = defaultTurns;
	failUser = false;
	routed = session;
	check("panel shows context make-up", texts(panel).includes("last step") && texts(panel).includes("Cache"), texts(panel));
	check("panel shows turn timing", texts(panel).includes("this turn"), texts(panel));
	check("panel shows todos", texts(panel).includes("Todos"), texts(panel));
	check("panel lists todo text", texts(panel).includes("Ship the diff strip"));
	let todoFill = null;
	walk(panel, (node) => {
		if (node.props && node.props.key === "hub-todo-progress-fill") todoFill = node;
	});
	check("todo progress is measured, not percentage", !!(todoFill && typeof todoFill.props.w === "number" && todoFill.props.w > 0), todoFill && JSON.stringify(todoFill.props));
	const contextSegments = [];
	walk(panel, (node) => {
		if (node.props && String(node.props.key || "").indexOf("hub-context-") === 0) contextSegments.push(node);
	});
	check("context bar segments are measured", contextSegments.some((node) => typeof node.props.w === "number" && node.props.w > 0), JSON.stringify(contextSegments.map((node) => node.props.key)));
	check("panel shows changes", texts(panel).includes("Changes") && texts(panel).includes("init.js"));
	check("panel associates receipts without parentID", texts(panel).includes("2 tools") && texts(panel).includes("tok"), texts(panel));
	check("panel shows agents", texts(panel).includes("Child"));

// The panel body is not the scroll container anymore: each module owns its overflow.
// Without this, a long directory pushes the workflow and changes out of reach again.
let panelBody = null;
let recentScroll = null;
let changesScroll = null;
let todosScroll = null;
walk(panel, (node) => {
	const key = node.props && node.props.key;
	if (key === "hub-panel-body") panelBody = node;
	if (key === "hub-recent-scroll") recentScroll = node;
	if (key === "hub-changes-scroll") changesScroll = node;
	if (key === "hub-todos-scroll") todosScroll = node;
});
check("panel body has no overall scroll", !!(panelBody && panelBody.props.scrollY !== true), panelBody && JSON.stringify(panelBody.props));
check("directory scrolls inside its module", !!(recentScroll && recentScroll.props.scrollY === true));
check("changes scroll inside their module", !!(changesScroll && changesScroll.props.scrollY === true));
check("todos scroll inside their module", !!(todosScroll && todosScroll.props.scrollY === true));

	const byKey = (root, key) => {
		let found;
		walk(root, (node) => { if (node.props?.key === key) found = node; });
		return found;
	};
	const petId = {};
	let lastRendered = null;
	const petPanel = (sessionId, width) => {
		lastRendered = sessionId;
		const view = panelRender(sessionId, width);
		const node = byKey(view, "hub-hamster-surface");
		if (node) petId[sessionId] = node.props.image;
		return view;
	};
	// A surface upload makes the real host redraw the panel that shows it; the harness redraws
	// the one panel it last drew, the way only one panel is on screen.
	let redrawOnUpload = true;
	onUpload = (id) => {
		if (!redrawOnUpload || !lastRendered || petId[lastRendered] !== id) return;
		panelRender(lastRendered, 320);
	};
	const pet = (view) => byKey(view, "hub-hamster");
	const lastFrame = (sessionId) => {
		const list = calls.uploads.filter((u) => u.id === petId[sessionId]);
		return list.length ? list[list.length - 1].hash : null;
	};

	// A host that refuses a surface must keep the old renderer, art and all.
	allowSurface = false;
	const boxed = pet(petPanel("ses_1", 300));
	const boxScene = byKey(boxed, "hub-hamster-running");
	let hasButton = false;
	walk(boxed, (node) => { if (node.kind === "button") hasButton = true; });
	check("a host without a surface falls back to fine-pixel boxes", !!byKey(boxed, "hub-hamster-ranch")
		&& !!boxScene && boxScene.children.every((row) => row.props.h <= 2) && !texts(boxed).trim() && !hasButton,
		JSON.stringify(boxed && boxed.props));
	allowSurface = true;

	const surfaceNode = byKey(pet(petPanel("ses_1")), "hub-hamster-surface");
	const created = calls.surfaces[calls.surfaces.length - 1];
	check("the habitat is one GPU surface at two pixels per point", !!surfaceNode && !!created
		&& surfaceNode.props.image === created.id && created.h === 256 && created.w % 4 === 0
		&& surfaceNode.props.h === 128 && surfaceNode.props.w === created.w / 2
		&& surfaceNode.props.fit === "fill" && typeof surfaceNode.props.onPointerDown === "function",
		JSON.stringify([created, surfaceNode && surfaceNode.props]));

	const runningHash = lastFrame("ses_1");
	petPanel("ses_wait");
	const outlineOf = (id) => calls.uploads.findLast(u => u.id === petId[id]).outline;
	const waitingOutline = outlineOf("ses_wait");
	const waitingHash = lastFrame("ses_wait");
	petPanel("ses_idle");
	const sleepingHash = lastFrame("ses_idle");
	check("the habitat follows session status", new Set([runningHash, waitingHash, sleepingHash]).size === 3,
		[runningHash, waitingHash, sleepingHash].join(" / "));

	petPanel("ses_1");
	const uploadsBefore = calls.uploads.length;
	const refreshesBefore = calls.refreshes;
	const buildsBefore = panelView.builds;
	const strideBefore = lastFrame("ses_1");
	await settle(1, 250);
	check("the running hamster animates on the GPU", calls.uploads.length > uploadsBefore && lastFrame("ses_1") !== strideBefore,
		String(calls.uploads.length - uploadsBefore));
	check("an animating hamster costs no panel refresh and no body rebuild",
		calls.refreshes === refreshesBefore && panelView.builds === buildsBefore,
		[calls.refreshes - refreshesBefore, panelView.builds - buildsBefore].join(" / "));
	const buildsIdle = panelView.builds;
	for (let i = 0; i < 4; i++) petPanel("ses_1");
	check("a redraw the host starts on its own rebuilds nothing", panelView.builds === buildsIdle,
		String(panelView.builds - buildsIdle));

	redrawOnUpload = false;
	const quietRefreshes = calls.refreshes;
	await settle(4, 200);
	check("a host that never redraws on an upload is asked to", calls.refreshes > quietRefreshes,
		String(calls.refreshes - quietRefreshes));
	redrawOnUpload = true;

	const runningHashes = new Set();
	for (let i = 0; i < 5; i++) {
		await settle(1, 200);
		runningHashes.add(outlineOf("ses_1"));
	}
	const beforeBite = outlineOf("ses_1");
	surfaceNode.props.onPointerDown({});
	petPanel("ses_1");
	const biteHashes = new Set([outlineOf("ses_1")]);
	await settle(1, 200);
	biteHashes.add(outlineOf("ses_1"));
	check("the hamster chews when the habitat is pressed", biteHashes.size === 2 && !biteHashes.has(beforeBite),
		[...biteHashes].join(" / "));
	petPanel("ses_wait");
	check("feeding one session leaves another alone", outlineOf("ses_wait") === waitingOutline, String(outlineOf("ses_wait")));
	petPanel("ses_1");
	await settle(3, 600);
	petPanel("ses_1");
	check("the bite ends and the wheel returns", runningHashes.has(outlineOf("ses_1")) && !biteHashes.has(outlineOf("ses_1")),
		String(outlineOf("ses_1")));

	const togglePet = byKey(calls.settings.render(), "hub-switch-showHamster");
	let hamsterOk = !!togglePet;
	if (togglePet) {
		togglePet.props.onChange({ checked: false });
		hamsterOk = hamsterOk && !pet(petPanel("ses_1"));
		togglePet.props.onChange({ checked: true });
		hamsterOk = hamsterOk && !!pet(petPanel("ses_1"));
	}
	check("directory hamster can be hidden", hamsterOk);

	routed = idleSession;
	petPanel("ses_idle");
	const sleepBefore = lastFrame("ses_idle");
	await settle(1, 1200);
	check("the idle hamster breathes", lastFrame("ses_idle") !== sleepBefore, String(lastFrame("ses_idle")));
	panelState = "closed";
	petPanel("ses_idle");
	const closedUploads = calls.uploads.length;
	await settle(2, 1200);
	check("a closed habitat stops animating", calls.uploads.length === closedUploads,
		String(calls.uploads.length - closedUploads));

	// A closed habitat still repaints when the hour changes, and the same hour always paints the
	// same picture: the wall clock, not a setting, picks the palette.
	const paint = (sessionId) => {
		const before = calls.uploads.length;
		petPanel(sessionId);
		const fresh = calls.uploads.slice(before).filter((u) => u.id === petId[sessionId]);
		return fresh.length ? fresh[fresh.length - 1].hash : null;
	};
	// Prime with the opposite palette so the first measured paint always uploads, whatever
	// frame the running animation happened to stop on.
	clock = new Date(2024, 0, 2, 23, 0, 0).getTime();
	paint("ses_1");
	clock = new Date(2024, 0, 2, 12, 0, 0).getTime();
	const noon = paint("ses_1");
	clock = new Date(2024, 0, 2, 23, 0, 0).getTime();
	const night = paint("ses_1");
	clock = new Date(2024, 0, 2, 12, 0, 0).getTime();
	const noonAgain = paint("ses_1");
	check("the habitat follows the wall clock", !!noon && !!night && noon !== night && noonAgain === noon,
		[noon, night, noonAgain].join(" / "));

	panelState = "visible";
	routed = session;
	const reducedMotion = services.App.ReducedMotion;
	services.App.ReducedMotion = () => true;
	petPanel("ses_1");
	const stillUploads = calls.uploads.length;
	await settle(2, 250);
	check("the hamster respects reduced motion", calls.uploads.length === stillUploads,
		String(calls.uploads.length - stillUploads));
	services.App.ReducedMotion = reducedMotion;
	check("the pet stays hidden when the directory is disabled", (() => {
		const before = prefs.Get();
		prefs.Set({ ...before, showTurns: false });
		const hidden = !pet(petPanel("ses_1"));
		prefs.Set(before);
		return hidden;
	})());


	const settings = calls.settings.render();
	check("settings renders", !!settings);
	check("settings shows feedback section", texts(settings).includes("Feedback"));
	check("settings shows motion", texts(settings).includes("Motion"), texts(settings));
	check("settings drops pill switch", !texts(settings).includes("Composer pill"));

	const footerSpec = calls.slots.find((s) => s.at === "session.message.footer");
	check("footer slot registered", !!footerSpec);
	const footer = footerSpec.render(null, { messageId: "msg_a1" });
	check("footer renders receipt", texts(footer).includes("2 tools") && texts(footer).includes("tok"), texts(footer));
	const noFooter = footerSpec.render(null, { messageId: "missing" });
	check("footer hides without receipt", noFooter === null);

	const title = calls.title.show();
	check("titlebar shows while busy", !!title && title.label.includes("%"), title && title.label);
	check("composer pill not registered", !calls.pill);

	const changesCommand = calls.commands.find((c) => c.id === "changes");
	check("changes command registered", !!changesCommand);
	const dialogsBefore = calls.dialogs.length;
	changesCommand.run();
	check("dialog waits for the palette to close", calls.dialogs.length === dialogsBefore);
	await settle(2);
	check("diff dialog opened", calls.dialogs.some((d) => d.id === "hub-changes"));
	const dialogView = calls.dialogSpecs["hub-changes"].render({}, { data: { path: "init.js" } });
	check("dialog renders diff view", !!dialogView && walkFind(dialogView, (n) => n.kind === "diffView"));
	check("dialog shows the document's totals", !!dialogView && texts(dialogView).includes("2 +48 −8"));

	// Reset the lock held by the earlier virtual busy session before testing a fresh turn.
	routed = null;
	services.Sessions.RoutedChanged.Fire(null);
	const { locks, released } = calls;
	// Turn completion: notification + chime + power release.
	const busy = Object.assign({}, session, { busy: true, status: "busy", updated: now - 500 });
	routed = busy;
	services.Sessions.Changed.Fire(busy);
	check("power lock taken", calls.locks === locks + 1);
	const idle = Object.assign({}, busy, { busy: false, status: "idle", updated: now });
	routed = idle;
	services.Sessions.Changed.Fire(idle);
	check("notification fired", calls.notifications.length === 1 && calls.notifications[0].sound === false);
	check("chime played", calls.chimes.length === 1 && calls.chimes[0].mime === "audio/wav");
	check("power lock released", calls.released === released + 1);

	routed = busy;
	services.Sessions.Changed.Fire(busy);
	routed = null;
	services.Sessions.RoutedChanged.Fire(null);
	check("closing the last route releases power immediately", calls.locks === locks + 2 && calls.released === released + 2);

	// Virtual time: the 5s ticker and its 30s sweep must actually run.
	const refreshBefore = calls.refreshes;
	await settle(6, 5000);
	check("5s ticker keeps refreshing the panel", calls.refreshes > refreshBefore, String(refreshBefore) + " -> " + String(calls.refreshes));
	// While a session is busy the bar's turn clock and the title chip must stay as fresh as
	// the panel: five 5s ticks may contain at most one 30s sweep, so four refreshes of each
	// cannot come from it.
	routed = session;
	const barBefore = calls.refreshLog.filter((tag) => tag === "window.bottom").length;
	const titleBefore = calls.refreshLog.filter((tag) => tag === "title").length;
	await settle(5, 5000);
	const barAfter = calls.refreshLog.filter((tag) => tag === "window.bottom").length;
	const titleAfter = calls.refreshLog.filter((tag) => tag === "title").length;
	check("the busy ticker refreshes the bar and title, not only the panel",
		barAfter - barBefore >= 4 && titleAfter - titleBefore >= 4,
		"bar " + barBefore + " -> " + barAfter + ", title " + titleBefore + " -> " + titleAfter);
	panelState = "closed";
	routed = session;
	const opensAtRoute = calls.panes.filter((entry) => Array.isArray(entry) && entry[0] === "hub").length;
	services.Sessions.RoutedChanged.Fire(session);
	const opensAfterRoute = calls.panes.filter((entry) => Array.isArray(entry) && entry[0] === "hub").length;
	check("routing a session opens a closed panel", opensAfterRoute === opensAtRoute + 1, opensAtRoute + " -> " + opensAfterRoute);

	// Auto-update: the tarball is fetched and installed by one supervised /bin/sh run.
	check("update announces without installing when the pref is off", calls.runs.length === 0, String(calls.runs.length));
	check("settings offers the install", texts(calls.settings.render()).includes("New version available"), texts(calls.settings.render()));
	processResult = { ok: false, code: 3, stdout: "", stderr: "no installed plugin folder", timedOut: false };
	check("install button pressed", press(calls.settings.render(), "Install"));
	await settle(2);
	check("failed install is one run", calls.runs.length === 1, String(calls.runs.length));
	const script = (calls.runs[0] && calls.runs[0].args && calls.runs[0].args[1]) || "";
	check("install runs a shell script", calls.runs[0].program === "/bin/sh" && calls.runs[0].args[0] === "-c");
	check("script finds the plugin by id", script.includes("id = \"opencode-hub\""));
	check("script fetches the published tarball", script.includes("opencode-rune-hub-9.9.9.tgz"));
	check("script checks the version before moving", script.includes("const VERSION = \"9.9.9\""));
	check("script checks the tarball checksum", script.includes("checksum mismatch") && script.includes("A".repeat(86) + "=="));
	check("failure stays visible", texts(calls.settings.render()).includes("no installed plugin folder"), texts(calls.settings.render()));
	check("failure raises no toast", !calls.toasts.some((toast) => String(toast.title).startsWith("Installed")));

	processResult = { ok: true, code: 0, stdout: "updated /tmp/plugins/opencode-hub", stderr: "", timedOut: false };
	check("install retried", press(calls.settings.render(), "Install"));
	await settle(2);
	check("retry runs once", calls.runs.length === 2, String(calls.runs.length));
	check("success toasts the version", calls.toasts.some((toast) => String(toast.title).startsWith("Installed") && String(toast.title).includes("9.9.9")), JSON.stringify(calls.toasts.map((toast) => toast.title)));
	check("settings asks for a restart", texts(calls.settings.render()).includes("Restart Rune to load it"), texts(calls.settings.render()));
	check("installed row stops installing", !press(calls.settings.render(), "Install"));

	// Ambient life: fireflies at night, rain on a failed turn, a flower per finished turn. All of
	// it rides on the pose frame, so the same state always paints the same picture.
	const ink = (hash, rgb) => {
		const upload = calls.lastUpload;
		if (!upload || upload.hash !== hash) return -1;
		let count = 0;
		for (let i = 0; i < upload.pixels.length; i += 4) {
			if (upload.pixels[i] === rgb[0] && upload.pixels[i + 1] === rgb[1] && upload.pixels[i + 2] === rgb[2]) count++;
		}
		return count;
	};
	clock = new Date(2024, 0, 3, 23, 0, 0).getTime();
	const firefliesNight = ink(paint("ses_idle"), [230, 245, 138]);
	clock = new Date(2024, 0, 3, 12, 0, 0).getTime();
	const firefliesDay = ink(paint("ses_idle"), [230, 245, 138]);
	check("fireflies come out at night", firefliesNight > 0 && firefliesDay === 0,
		[firefliesNight, firefliesDay].join(" / "));

	const skyAt = (hour) => {
		clock = new Date(2024, 0, 3, hour).getTime();
		paint("ses_idle");
		const { pixels, w } = calls.lastUpload;
		let x = 0, y = 0, count = 0, left = false, right = false;
		for (let i = 0; i < pixels.length; i += 4) {
			const col = (i / 4) % w;
			if (pixels[i] === 59 && pixels[i + 1] === 122 && pixels[i + 2] === 75) {
				if (col < w / 2 - 192) left = true;
				if (col >= w / 2 + 192) right = true;
			}
			if (pixels[i] !== 255 || pixels[i + 1] !== 224 || pixels[i + 2] !== 102) continue;
			x += col; y += Math.floor(i / 4 / w); count++;
		}
		return { x: x / count, y: y / count, left, right };
	};
	const morning = skyAt(8), midday = skyAt(12), evening = skyAt(16);
	check("both wings have trees", midday.left && midday.right, JSON.stringify(midday));
	check("sun rises and sets along an arc", morning.x < midday.x && midday.x < evening.x
		&& morning.y > midday.y && evening.y > midday.y, JSON.stringify([morning, midday, evening]));
	skyAt(12);

	// Sample only scenery outside the wheel, independent of pose and blinking.
	function landscapeFrame(id) {
		petPanel(id, 640);
		const { pixels, w } = calls.lastUpload;
		const clouds = [], leaves = [], trunks = [];
		for (let y = 0; y < 44; y++) {
			for (let x = 0; x < w / 4; x++) {
				if (Math.abs(x - w / 8) < 26) continue;
				const i = (4 * y * w + 4 * x) * 4;
				const rgb = pixels[i] * 65536 + pixels[i + 1] * 256 + pixels[i + 2];
				if (rgb === 0xffffff) clouds.push(i);
				if (rgb === 0x3b7a4b) leaves.push(i);
				if (rgb === 0x65473c) trunks.push(i);
			}
		}
		return [clouds, leaves, trunks].map(a => a.join(","));
	}
	const grove = landscapeFrame("ses_idle");
	clock += 1400;
	const breeze = landscapeFrame("ses_idle");
	const other = landscapeFrame("ses_wait");
	check("clouds drift and crowns sway with fixed trunks", grove.every(Boolean) && grove[0] !== breeze[0]
		&& grove[1] !== breeze[1] && grove[2] === breeze[2]);
	check("sessions have distinct groves and cloud shapes", other[2] !== grove[2] && other[0] !== breeze[0]);
	petPanel("ses_idle", 320); // Force a new upload instead of sampling the other cached surface.
	check("returning to a session preserves scenery", landscapeFrame("ses_idle").join("/") === breeze.join("/"));
	clock -= 1400;

	const rainy = paint("ses_error");
	const rainOnError = ink(rainy, [143, 169, 190]);
	errorSession.status = "idle";
	const rainWhenIdle = ink(paint("ses_error"), [143, 169, 190]);
	errorSession.status = "error";
	const rainyAgain = paint("ses_error");
	check("a failed turn rains on the habitat", rainOnError > 0 && rainWhenIdle === 0 && rainyAgain === rainy,
		[rainOnError, rainWhenIdle, rainyAgain === rainy].join(" / "));

	// The surface is wider than the landscape and pads both sides. A drop at the edge must stop
	// at the landscape, or it paints a pale tail into the padding.
	const rainyUpload = calls.lastUpload;
	const fine = rainyUpload.w / 4;
	const landscapeLeft = Math.floor((fine - 96) / 2) * 4;
	let rainOutside = 0;
	for (let i = 0; i < rainyUpload.pixels.length; i += 4) {
		const column = (i / 4) % rainyUpload.w;
		if (rainyUpload.pixels[i] === 143 && rainyUpload.pixels[i + 1] === 169 && rainyUpload.pixels[i + 2] === 190
			&& (column < landscapeLeft || column >= landscapeLeft + 96 * 4)) rainOutside++;
	}
	check("rain stays inside the landscape", landscapeLeft > 0 && rainOutside === 0,
		[fine, landscapeLeft, rainOutside].join(" / "));

	const beforeTurn = lastFrame("ses_idle");
	const base = services.Sessions.Get("ses_idle");
	services.Sessions.Changed.Fire(Object.assign({}, base, { busy: true, status: "busy" }));
	services.Sessions.Changed.Fire(Object.assign({}, base, { busy: false, status: "idle", updated: (base.updated || 0) + 1 }));
	const afterTurn = paint("ses_idle");
	petPanel("ses_idle");
	check("a finished turn grows the habitat", !!beforeTurn && !!afterTurn && afterTurn !== beforeTurn
		&& lastFrame("ses_idle") === afterTurn,
		[beforeTurn, afterTurn, lastFrame("ses_idle")].join(" / "));

	// A host without the Dialog service still hands over the path: the chip copies it.
	const bareSlots = [];
	windowFactory({
		GetService: (name) => (name === "Dialog" ? undefined : services[name]),
		AddSlot: (spec) => { bareSlots.push(spec); return handle(spec.at); },
		AddPanel: (spec) => handle("panel:" + spec.id),
		AddSettingsPage: () => handle("settings"),
		AddDialog: () => handle("dialog"),
		AddTitlebarItem: () => handle("title"),
		AddComposerPill: () => handle("pill"),
		AddCommand: () => {},
		Disposing: signal(),
	});
	await settle(2);
	const bareBar = bareSlots.find((s) => s.at === "window.bottom").render(null, { sessionId: "ses_1", width: 300 });
	let bareChip = null;
	walk(bareBar, (n) => { if (!bareChip && String(n.props?.key || "") === "hub-bar-ws") bareChip = n; });
	const copiedBefore = calls.copied.length;
	if (bareChip) bareChip.props.onPress();
	await settle(2);
	check("without a Dialog service the chip copies the path", !!bareChip && calls.copied.length === copiedBefore + 1 && calls.copied[calls.copied.length - 1] === "/tmp/project", JSON.stringify(calls.copied.slice(copiedBefore)));

	console.log(failures ? "\n" + failures + " failure(s)" : "\nall checks passed");
	process.exitCode = failures ? 1 : 0;
})();

function walkFind(node, predicate) {
	let found = false;
	walk(node, (n) => { if (!found && predicate(n)) found = true; });
	return found;
}

function press(tree, label) {
	let hit = null;
	walk(tree, (node) => {
		if (!hit && node.kind === "button" && node.props && node.props.text === label) hit = node;
	});
	if (!hit || typeof hit.props.onPress !== "function") return false;
	hit.props.onPress();
	return true;
}

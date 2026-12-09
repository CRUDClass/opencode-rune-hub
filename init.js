// OpenCode Hub for official OpenCode Rune 1.15.
//
// One plugin, two surfaces over the same snapshot: a slim bottom bar and a side panel.
// Official APIs only: Sessions, Models, Timeline, Layout, System, I18n, Store and the UI nodes.

const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");
let workflowHtml;
try { workflowHtml = require("./workflow-bundle.js"); } catch (_) {}

// The version is baked in: a plugin cannot read its own manifest, and Rune trusts a folder
// plugin by the hash of its files. scripts/version-check.js keeps this, plugin.toml and
// package.json in step.
const VERSION = "0.5.0";
const PKG_NAME = "opencode-rune-hub";
const PKG_PAGE = "https://www.npmjs.com/package/" + PKG_NAME;
const PKG_LATEST = "https://registry.npmjs.org/" + PKG_NAME + "/latest";

const STATUS = {
	idle: { key: "idle", color: "text-muted" },
	busy: { key: "busy", color: "status-success" },
	"waiting-permission": { key: "waiting-permission", color: "status-warning" },
	"waiting-question": { key: "waiting-question", color: "status-warning" },
	error: { key: "error", color: "status-danger" },
};

const ACCENTS = [
	{ value: "#3FB950", en: "Green", zh: "绿色" },
	{ value: "#58A6FF", en: "Blue", zh: "蓝色" },
	{ value: "#A78BFA", en: "Violet", zh: "紫色" },
	{ value: "#22D3EE", en: "Cyan", zh: "青色" },
	{ value: "#D29922", en: "Amber", zh: "琥珀" },
	{ value: "#F85149", en: "Red", zh: "红色" },
	{ value: "#8B949E", en: "Gray", zh: "灰色" },
];

const STR = {
	en: {
		"status.idle": "Idle",
		"status.busy": "Running",
		"status.waiting-permission": "Permission",
		"status.waiting-question": "Question",
		"status.error": "Error",
		"empty.title": "No session",
		"empty.body": "Open a session to see its figures.",
		untitled: "Untitled",
		context: "Context",
		noLimit: "No context limit reported",
		lastStep: "last step",
		cost: "Cost",
		duration: "Duration",
		messages: "Messages",
		agents: "Agents",
		recent: "Turns",
		you: "You",
		ai: "AI",
		tokens: "tokens",
		more: "more",
		"sec.surfaces": "Surfaces",
		"sec.content": "Content",
		"sec.font": "Font",
		"sec.colors": "Colors",
		"row.bar": "Bottom bar",
		"row.barDesc": "Show the one-line HUD under the window.",
		"row.panel": "Auto-open panel",
		"row.panelDesc": "Open the Hub panel when you switch sessions.",
		"row.agents": "Agents",
		"row.agentsDesc": "List child sessions working under this one.",
		"row.recent": "Turns directory",
		"row.recentDesc": "All requests; click one to jump to that round.",
		"row.lang": "Language",
		"row.langDesc": "Language of the bar, panel and this page.",
		"row.fontMono": "Monospace",
		"row.fontMonoDesc": "Use the code font for every label and figure.",
		"row.fontScale": "Text size",
		"row.fontScaleDesc": "Scale every text in the bar and panel.",
		"size.small": "Small",
		"size.normal": "Normal",
		"size.large": "Large",
		"row.accent": "Accent",
		"row.accentDesc": "Context colour below the warning threshold.",
		"row.warnColor": "Warning colour",
		"row.dangerColor": "Danger colour",
		"row.warn": "Warn at",
		"row.danger": "Danger at",
		"row.thresholdDesc": "Tint the context figure from this point.",
		"sec.about": "About",
		"row.version": "Version",
		"row.versionDesc": "Published on npm as opencode-rune-hub.",
		"row.check": "Check for updates",
		"row.checkDesc": "Ask npm once per window whether a newer version is published.",
		"update.check": "Check",
		"update.checking": "Checking…",
		"update.current": "Up to date",
		"update.available": "New version available",
		"update.failed": "Check failed",
		"update.open": "Open npm",
		"update.later": "Later",
		"update.badge": "new version",
		"update.checkedAt": "checked",
		"changes.title": "Changes",
		"changes.none": "No file changes",
		"changes.open": "Open diff",
		"changes.loading": "Reading changes…",
		"changes.dialog": "Changes",
		"changes.failed": "This diff could not be read.",
		"todos.title": "Todos",
		"receipt.tools": "tools",
		"receipt.tok": "tok",
		"notify.done.title": "Turn finished",
		"notify.done.body": "Open Hub for this turn's receipts.",
		"notify.error.title": "Turn failed",
		"notify.error.body": "The agent stopped with an error.",
		"sec.feedback": "Feedback",
		"row.changes": "Changes strip",
		"row.changesDesc": "File totals in the bar and a clickable list in the panel.",
		"row.todos": "Todo list",
		"row.todosDesc": "Mirror the agent's latest todo list under the workflow.",
		"row.receipts": "Turn receipts",
		"row.receiptsDesc": "Tools, tokens and elapsed time under each reply.",
		"row.notify": "Notifications",
		"row.notifyDesc": "Tell me when a background turn finishes.",
		"row.chime": "Chime",
		"row.chimeDesc": "Play a two-note sound when a turn finishes.",
		"row.awake": "Keep awake",
		"row.awakeDesc": "Hold the display awake while a turn runs.",
		"row.title": "Titlebar cue",
		"row.titleDesc": "Show context and speed beside the title while busy.",
		"u.s": "s",
		"u.m": "m",
		"u.h": "h",
		"u.d": "d",
		"u.justNow": "updated just now",
		"u.updated": "updated",
		"u.ago": "ago",
		"sec.motion": "Motion",
		"row.motion": "Motion",
		"row.motionDesc": "Full adds movement to state changes; quiet keeps only layout; off is still.",
		"motion.full": "Full",
		"motion.quiet": "Quiet",
		"motion.off": "Off",
		"context.lastStep": "last step",
		"context.cache": "Cache",
		"context.input": "Input",
		"context.output": "Output",
		"turn.this": "this turn",
		"turn.last": "last turn",
		"changes.all": "Show all",
		"workflow.calls": "calls",
		"recent.unit": "turns",
		"agents.more": "more",
	},
	zh: {
		"status.idle": "空闲",
		"status.busy": "运行中",
		"status.waiting-permission": "待授权",
		"status.waiting-question": "待回答",
		"status.error": "错误",
		"empty.title": "没有会话",
		"empty.body": "打开一个会话查看数据。",
		untitled: "未命名",
		context: "上下文",
		noLimit: "模型未报告上下文上限",
		lastStep: "最后一步",
		cost: "费用",
		duration: "时长",
		messages: "消息",
		agents: "子会话",
		recent: "对话目录",
		you: "你",
		ai: "AI",
		tokens: "tokens",
		more: "更多",
		"sec.surfaces": "显示与行为",
		"sec.content": "内容",
		"sec.font": "字体",
		"sec.colors": "配色",
		"row.bar": "底部状态条",
		"row.barDesc": "在窗口底部显示单行状态。",
		"row.panel": "自动打开面板",
		"row.panelDesc": "切换会话时打开 Hub 面板。",
		"row.agents": "子会话",
		"row.agentsDesc": "列出当前会话下运行的子会话。",
		"row.recent": "对话目录",
		"row.recentDesc": "全部轮次，点击跳到该轮开头。",
		"row.lang": "语言",
		"row.langDesc": "状态条、面板和本页的语言。",
		"row.fontMono": "等宽字体",
		"row.fontMonoDesc": "所有文字都使用代码字体。",
		"row.fontScale": "字号",
		"row.fontScaleDesc": "缩放状态条与面板里的全部文字。",
		"size.small": "小",
		"size.normal": "标准",
		"size.large": "大",
		"row.accent": "主色",
		"row.accentDesc": "低于告警阈值时的上下文颜色。",
		"row.warnColor": "警告色",
		"row.dangerColor": "危险色",
		"row.warn": "警告阈值",
		"row.danger": "危险阈值",
		"row.thresholdDesc": "上下文达到该百分比后开始变色。",
		"sec.about": "关于",
		"row.version": "版本",
		"row.versionDesc": "以 opencode-rune-hub 发布在 npm。",
		"row.check": "检查更新",
		"row.checkDesc": "每个窗口向 npm 查询一次是否有新版本。",
		"update.check": "检查",
		"update.checking": "检查中…",
		"update.current": "已是最新",
		"update.available": "有新版本",
		"update.failed": "检查失败",
		"update.open": "打开 npm",
		"update.later": "以后",
		"update.badge": "有新版本",
		"update.checkedAt": "检查于",
		"changes.title": "变更",
		"changes.none": "没有文件变更",
		"changes.open": "打开差异",
		"changes.loading": "正在读取变更…",
		"changes.dialog": "变更",
		"changes.failed": "无法读取该差异。",
		"todos.title": "待办",
		"receipt.tools": "工具",
		"receipt.tok": "tok",
		"notify.done.title": "本轮已完成",
		"notify.done.body": "打开 Hub 查看这一轮的回执。",
		"notify.error.title": "本轮失败",
		"notify.error.body": "代理因错误停止。",
		"sec.feedback": "反馈与氛围",
		"row.changes": "变更条",
		"row.changesDesc": "在底栏显示文件统计，在面板显示可点开的清单。",
		"row.todos": "待办清单",
		"row.todosDesc": "在工作流下方同步代理最新的待办。",
		"row.receipts": "回执",
		"row.receiptsDesc": "在每条回复下方显示工具、token 与耗时。",
		"row.notify": "系统通知",
		"row.notifyDesc": "后台完成一轮时通知我。",
		"row.chime": "提示音",
		"row.chimeDesc": "完成时播放两声提示音。",
		"row.awake": "保持唤醒",
		"row.awakeDesc": "运行期间阻止显示器睡眠。",
		"row.title": "标题栏提示",
		"row.titleDesc": "运行时在标题旁显示上下文与速度。",
		"u.s": "秒",
		"u.m": "分钟",
		"u.h": "小时",
		"u.d": "天",
		"u.justNow": "刚刚更新",
		"u.updated": "更新于",
		"u.ago": "前",
		"sec.motion": "动效",
		"row.motion": "动效",
		"row.motionDesc": "完整跟随状态变化；克制只保留布局过渡；关闭则完全静止。",
		"motion.full": "完整",
		"motion.quiet": "克制",
		"motion.off": "关闭",
		"context.lastStep": "上一步",
		"context.cache": "缓存",
		"context.input": "输入",
		"context.output": "输出",
		"turn.this": "本轮",
		"turn.last": "上一轮",
		"changes.all": "展开全部",
		"workflow.calls": "次调用",
		"recent.unit": "轮",
		"agents.more": "个更多",
	},
};

const DEFAULTS = {
	showBar: true,
	showPanel: true,
	showAgents: true,
	showTurns: true,
	fontMono: false,
	fontScale: 1,
	warnAt: 70,
	dangerAt: 90,
	accent: "#3FB950",
	warnColor: "#D29922",
	dangerColor: "#F85149",
	// The npm lookup is the plugin's only network request; a manual check still works with it off.
	checkUpdates: true,
	showChanges: true,
	showTodos: true,
	showReceipts: true,
	notifyDone: true,
	chime: true,
	keepAwake: true,
	showTitle: true,
	motion: "full",
};

module.exports = plugin.defineWindow((ctx) => {
	const sessions = ctx.GetService("Sessions");
	const models = ctx.GetService("Models");
	const timeline = ctx.GetService("Timeline");
	const layout = ctx.GetService("Layout");
	const server = ctx.GetService("Server");
	const images = ctx.GetService("Images");
	const embeds = ctx.GetService("Embeds");
	const theme = ctx.GetService("Theme");
	const app = ctx.GetService("App");
	const system = ctx.GetService("System");
	const i18n = ctx.GetService("I18n");
	const prefs = ctx.GetService("Store").Value("ui", DEFAULTS);

	// Optional services: an older host without one of these still runs every other surface.
	function service(name) {
		try {
			return ctx.GetService(name) || null;
		} catch (_) {
			return null;
		}
	}

	const http = service("Http");
	const toast = service("Toast");

	let defaultLang = "en";
	try {
		const tag = String(i18n.Locale().tag || "").toLowerCase();
		if (tag.indexOf("zh") === 0) defaultLang = "zh";
	} catch (_) {}

	let stopped = false;
	let settingsPage = null;

	function conf() {
		const p = Object.assign({}, DEFAULTS, prefs.Get());
		if (p.lang !== "zh" && p.lang !== "en") p.lang = defaultLang;
		return p;
	}

	function lang() {
		return conf().lang;
	}

	function t(key) {
		const table = STR[lang()] || STR.en;
		if (table[key] !== undefined) return table[key];
		return STR.en[key] !== undefined ? STR.en[key] : key;
	}

	function colorName(value) {
		for (const c of ACCENTS) if (c.value === value) return lang() === "zh" ? c.zh : c.en;
		return value;
	}

	function setPref(key, value) {
		const next = conf();
		next[key] = value;
		prefs.Set(next);
	}

	// Commands run while the host is still closing the palette.
	// A modal opened in that same tick gets dismissed with it, so open one tick later.
	function later(fn) {
		try {
			setTimeout(() => {
				try { fn(); } catch (_) {}
			}, 0);
		} catch (_) {
			try { fn(); } catch (_) {}
		}
	}

	function fs(n) {
		const scale = Number(conf().fontScale) || 1;
		return Math.round(n * scale);
	}

	// Three steps are enough for an instrument: metadata, body, masthead.
	// Hierarchy comes from weight and colour, not from a ladder of near-identical sizes.
	const TYPE = { meta: 10, body: 11, title: 16 };

	function txt(value, props) {
		const p = props || {};
		const out = Object.assign({}, p, { size: fs(p.size || 13) });
		if (conf().fontMono) out.mono = true;
		return ui.text(value, out);
	}

	function metric(value, text, props) {
		const p = props || {};
		return ui.metric(Object.assign({}, p, {
			value: Number(value) || 0,
			text: text,
			size: fs(p.size || 10),
			tabular: true,
			animate: numAnimate(),
		}));
	}

	function now() {
		try {
			const v = Number(system.Now());
			return v > 0 ? v : Date.now();
		} catch (_) {
			return Date.now();
		}
	}

	// Semantic tokens let the canvas follow the app theme; the fallbacks only matter on a
	// host whose Theme service cannot resolve one.
	function themeColor(value, fallback) {
		try {
			const resolved = theme?.Resolve?.(value);
			if (typeof resolved === "string" && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(resolved)) return resolved;
		} catch (_) {}
		if (typeof value === "string" && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(value)) return value;
		return fallback;
	}

	// Theme tokens may carry alpha; a panel that lets the chat wallpaper through is unreadable.
	function solidColor(value, fallback) {
		return themeColor(value, fallback).slice(0, 7);
	}

	// The host owns reduced motion; the preference only narrows what is left. Quiet keeps
	// the layout transition, off removes every authored transition.
	function motionLevel() {
		const p = conf().motion;
		if (p === "off") return "off";
		try {
			if (app?.ReducedMotion?.()) return "quiet";
		} catch (_) {}
		return p === "quiet" ? "quiet" : "full";
	}

	function anim(parts) {
		return motionLevel() === "full" ? parts : undefined;
	}

	function numAnimate() {
		return motionLevel() === "full";
	}

	function layoutOn() {
		return motionLevel() !== "off";
	}

	// npm is only the distribution channel: Rune installs folder plugins, so this module can
	// neither download nor replace itself. The check asks the registry for the published
	// version once per window, then offers the package page.
	const updateState = { state: "idle", latest: null, error: null, checkedAt: 0 };

	function semverNewer(a, b) {
		const parts = (v) => String(v || "").replace(/^v/i, "").split("-")[0].split(".").map((n) => Number(n) || 0);
		const x = parts(a);
		const y = parts(b);
		for (let i = 0; i < 3; i++) {
			if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
		}
		return false;
	}

	function openPackage() {
		try {
			system.OpenExternal(PKG_PAGE);
		} catch (_) {}
	}

	function refreshSettings() {
		try {
			if (settingsPage) settingsPage.Refresh();
		} catch (_) {}
	}

	function checkUpdate(manual) {
		if (!http || updateState.state === "checking") return Promise.resolve();
		if (!manual && !conf().checkUpdates) return Promise.resolve();
		updateState.state = "checking";
		if (manual) refreshSettings();
		return http
			.FetchAsync({ url: PKG_LATEST, headers: { accept: "application/json" }, timeout: 10 })
			.then((res) => {
				let body = res && res.json;
				if (!body && res && res.text) body = JSON.parse(res.text);
				const latest = body && typeof body.version === "string" ? body.version : null;
				if (!res || !res.ok || !latest) {
					throw new Error((res && (res.error || "HTTP " + res.status)) || "no response");
				}
				updateState.latest = latest;
				updateState.error = null;
				updateState.state = semverNewer(latest, VERSION) ? "available" : "current";
			})
			.catch((err) => {
				updateState.state = "failed";
				updateState.error = String((err && err.message) || err);
			})
			.then(() => {
				updateState.checkedAt = now();
				refreshSettings();
				refresh();
				if (!manual || !toast) return;
				if (updateState.state === "available") {
					toast.Show({
						title: t("update.available"),
						description: VERSION + " → " + updateState.latest,
						actions: [
							{ label: t("update.open"), variant: "primary", run: () => openPackage() },
							{ label: t("update.later"), variant: "secondary" },
						],
					});
					return;
				}
				if (updateState.state === "current") {
					toast.Show({ title: t("update.current"), description: VERSION });
					return;
				}
				toast.Show({ title: t("update.failed"), description: updateState.error || "" });
			});
	}

	function compact(value) {
		try {
			return i18n.Number(value, { notation: "compact", style: "decimal", maxFraction: 1 });
		} catch (_) {
			return String(Math.round(value));
		}
	}

	function money(value) {
		try {
			return i18n.Number(value, {
				style: "currency",
				currency: "USD",
				maxFraction: 2,
				localePattern: true,
			});
		} catch (_) {
			return "$" + value.toFixed(2);
		}
	}

	function duration(ms) {
		const m = Math.max(0, Math.floor(ms / 60000));
		if (m < 1) return lang() === "zh" ? "<1 分" : "<1m";
		if (lang() === "zh") {
			if (m < 60) return m + " 分钟";
			const h = Math.floor(m / 60);
			const rest = m % 60;
			return rest ? h + " 小时 " + rest + " 分" : h + " 小时";
		}
		if (m < 60) return m + "m";
		const h = Math.floor(m / 60);
		const rest = m % 60;
		return rest ? h + "h " + rest + "m" : h + "h";
	}

	function updatedText(ms) {
		const s = Math.max(0, Math.floor(ms / 1000));
		if (s < 5) return t("u.justNow");
		let value = s;
		let unit = t("u.s");
		if (s >= 60) {
			value = Math.floor(s / 60);
			unit = t("u.m");
			if (value >= 60) {
				value = Math.floor(value / 60);
				unit = t("u.h");
				if (value >= 24) {
					value = Math.floor(value / 24);
					unit = t("u.d");
				}
			}
		}
		if (lang() === "zh") return value + " " + unit + "前更新";
		return t("u.updated") + " " + value + unit + " " + t("u.ago");
	}

	function agentCount(n) {
		return lang() === "zh" ? n + " 个子会话" : n + (n === 1 ? " agent" : " agents");
	}

	function moreText(n) {
		return lang() === "zh" ? "还有 " + n + " 个" : "+" + n + " " + t("more");
	}

	function clock(ms) {
		if (!ms) return "";
		const d = new Date(ms);
		const hh = String(d.getHours()).padStart(2, "0");
		const mm = String(d.getMinutes()).padStart(2, "0");
		return hh + ":" + mm;
	}

	function oneLine(text) {
		const s = String(text || "").replace(/\s+/g, " ").trim();
		return s || "…";
	}

	function statusOf(session) {
		const key = session.status || (session.busy ? "busy" : "idle");
		return STATUS[key] || STATUS.idle;
	}

	function modelOf(session) {
		let info = null;
		try {
			info = models.Get(session.providerId, session.modelId);
		} catch (_) {}
		const name = (info && info.modelName) || session.modelId || "?";
		const limit = (info && info.contextLimit) || 0;
		return { name: name, limit: limit };
	}

	function usageOf(session) {
		const u = session.usage || {};
		return (
			(u.input || 0) +
			(u.output || 0) +
			(u.reasoning || 0) +
			(u.cacheRead || 0) +
			(u.cacheWrite || 0)
		);
	}

	function pick(sessionId) {
		let s = null;
		if (sessionId) {
			try {
				s = sessions.Get(sessionId);
			} catch (_) {}
		}
		if (!s) {
			try {
				s = sessions.Routed();
			} catch (_) {}
		}
		return s || null;
	}

	function childrenOf(id) {
		let all = [];
		try {
			all = sessions.List({ server: "*" });
		} catch (_) {}
		const kids = all.filter((x) => x.parentId === id);
		kids.sort((a, b) => {
			const busy = (b.busy ? 1 : 0) - (a.busy ? 1 : 0);
			if (busy) return busy;
			return (b.updated || 0) - (a.updated || 0);
		});
		return kids;
	}

	// One row per request. The host folds assistant runs into blocks and cannot put a
	// chosen assistant row at the top, so the stable target is the user message that starts
	// the round; the answer is shown under it and follows immediately after the jump.
	function roundsOf(id) {
		let turns = [];
		try {
			turns = timeline.Turns(id) || [];
		} catch (_) {}
		const rounds = [];
		let cur = null;
		for (const turn of turns) {
			if (turn.role === "user") {
				if (cur) rounds.push(cur);
				cur = {
					id: turn.messageId,
					ts: turn.timestamp,
					text: turn.text || "",
					reply: "",
					replyTs: 0,
					ids: [turn.messageId],
				};
			} else if (cur) {
				cur.ids.push(turn.messageId);
				if (!cur.reply && turn.text) {
					cur.reply = turn.text;
					cur.replyTs = turn.timestamp;
				}
			}
		}
		if (cur) rounds.push(cur);
		return rounds.slice(-30).reverse();
	}

	function percentColor(pct) {
		const p = conf();
		if (pct >= p.dangerAt) return p.dangerColor;
		if (pct >= p.warnAt) return p.warnColor;
		return p.accent;
	}

	function rule() {
		return ui.box({ w: "full", h: 1, fill: "border-weak" });
	}

	function dot(color, props) {
		return ui.box(Object.assign({ key: "dot-" + color, w: 6, h: 6, radius: 3, fill: color }, props || {}));
	}

	function fact(label, value) {
		return ui.row({ w: "full", gap: 8, align: "center" }, [
			txt(label, { size: 10, color: "text-weak", noWrap: true }),
			ui.spacer(),
			txt(value, {
				size: 11,
				mono: true,
				tabular: true,
				color: "text-strong",
				noWrap: true,
				truncate: true,
			}),
		]);
	}

	function segmentBar(pct, color, count, cellW) {
		const filled = Math.max(0, Math.min(count, Math.round((pct / 100) * count)));
		const cells = [];
		for (let i = 0; i < count; i++) {
			cells.push(
				ui.box({
					key: "seg-" + i,
					w: cellW || 6,
					h: 4,
					radius: 1,
					fill: i < filled ? color : "surface-3",
				}),
			);
		}
		return ui.row({ gap: 1, align: "center" }, cells);
	}

	// One hairline between figures: a 1px box, not a text glyph, so it stays crisp and
	// never inherits the monospace grid.
	function divider(key) {
		return ui.box({ key: key || "hub-div", w: 1, h: 12, shrink: false, fill: "border-weak" });
	}

	// A section opens with a readable heading, a hairline and an optional right-hand figure.
	function section(title, right) {
		return ui.row({ w: "full", gap: 8, align: "center" }, [
			txt(title, { size: TYPE.body, weight: "medium", tracking: 0.2, color: "text-strong", noWrap: true }),
			ui.box({ key: "hub-section-rule-" + String(title), h: 1, grow: 1, shrink: true, minW: 10, fill: "border-weak" }),
			right || null,
		]);
	}

	// Keep the folder name at the end: a head ellipsis tells the reader where they are
	// without spending a whole line on /Users/... paths.
	function middlePath(value, max) {
		const path = String(value || "");
		if (path.length <= max) return path;
		const slash = path.lastIndexOf("/");
		const tail = slash >= 0 ? path.slice(slash + 1) : path;
		const room = Math.max(5, max - tail.length - 2);
		const head = path.slice(0, room);
		if (tail.length >= max - 2) return "…/" + tail.slice(0, Math.max(4, max - 4));
		return head + "…/" + tail;
	}

	const rateCache = new Map();
	const RATE_TTL = 60000;

	// Token throughput of the last finished assistant step. The in-flight step has
	// no token counts yet, so the bar shows the newest completed rate.
	function kickRate(s) {
		if (!server || !s || !s.id) return;
		const hit = rateCache.get(s.id);
		if (hit) {
			// The answer that just finished is the one whose rate we want: refetch once.
			if (hit.wasBusy && !s.busy) hit.at = 0;
			hit.wasBusy = s.busy;
		}
		const ttl = s.busy ? 15000 : RATE_TTL;
		if (hit && (hit.fetching || now() - hit.at < ttl)) return;
		rateCache.set(s.id, { at: now(), value: hit ? hit.value : null, fetching: true, wasBusy: s.busy });
		task.spawn(async () => {
			let value = null;
			try {
				const path = "/api/session/" + s.id + "/message?type=assistant&limit=5&order=desc";
				const res = await server.RequestAsync("GET", path, undefined, s.serverId ? { server: s.serverId } : undefined);
				const rows = (res && res.ok && res.json && res.json.data) || [];
				let fresh = false;
				for (const m of rows) {
					if (harvestAssistantRow(s, m)) fresh = true;
					const tk = m && m.tokens;
					const tm = m && m.time;
					if (!tk || !tm || !tm.firstToken || !tm.streamed) continue;
					const secs = (tm.streamed - tm.firstToken) / 1000;
					if (secs > 0) {
						value = ((tk.output || 0) + (tk.reasoning || 0)) / secs;
						break;
					}
				}
			} catch (_) {}
			rateCache.set(s.id, { at: now(), value, fetching: false, wasBusy: s.busy });
			try {
				if (bar) bar.Refresh();
				if (fresh && footerContribution) footerContribution.Refresh();
			} catch (_) {}
		});
	}

	function rateOf(s) {
		kickRate(s);
		const hit = rateCache.get(s.id);
		return hit && typeof hit.value === "number" && hit.value > 0 ? hit.value : null;
	}

	const diff = service("Diff");
	const dialogs = service("Dialog");
	const notifications = service("Notifications");
	const audio = service("Audio");
	const power = service("Power");

	// The session's change summary is read-only and cheap; everything expensive (opening a
	// document, rendering rows) happens only when the user asks for it.
	const changeCache = new Map();

	function changesOf(s) {
		if (!diff || !s || !s.id) return null;
		const hit = changeCache.get(s.id);
		if (hit && now() - hit.at < 3000) return hit.value;
		let value = null;
		try {
			const summary = diff.Summary(s.id);
			if (summary && summary.status === "ready" && summary.files > 0) {
				const files = diff.Files(s.id) || [];
				value = { summary, files: files.slice(0, 40) };
			}
		} catch (_) {}
		changeCache.set(s.id, { at: now(), value });
		return value;
	}

	function fileLetter(status) {
		return { added: "A", modified: "M", deleted: "D", renamed: "R" }[status] || "M";
	}

	function fileColor(status) {
		return { added: "status-success", deleted: "status-danger", renamed: "status-info" }[status] || "status-warning";
	}

	function elapsedText(ms) {
		if (!ms) return "";
		if (ms < 1000) return ms + " ms";
		if (ms < 60000) return (ms / 1000).toFixed(1) + " s";
		return duration(ms);
	}

	// The bar and the canvas caption use the compact form: 18.2s, not 18.2 s.
	function shortElapsed(ms) {
		if (!ms || ms < 0) return "0s";
		if (ms < 1000) return Math.round(ms) + "ms";
		if (ms < 60000) return (ms / 1000).toFixed(1).replace(/\.0$/, "") + "s";
		return duration(ms);
	}

	function agoText(ms) {
		return shortElapsed(ms) + (lang() === "zh" ? t("u.ago") : " " + t("u.ago"));
	}

	// Receipts are per assistant message; a round's figures are the sum of its replies.
	const receipts = new Map();
	const roundKids = new Map();

	function harvestAssistantRow(s, m) {
		if (!m || !m.id) return false;
		const tk = m.tokens || {};
		const tm = m.time || {};
		let tools = 0;
		if (Array.isArray(m.content)) for (const part of m.content) if (part && part.type === "tool") tools++;
		const start = tm.created || 0;
		const end = tm.completed || tm.streamed || 0;
		const next = {
			tools,
			tok: (tk.output || 0) + (tk.reasoning || 0),
			start,
			end,
			ms: start && end && end > start ? end - start : 0,
		};
		const prior = receipts.get(m.id);
		const fresh = !prior || prior.ms !== next.ms || prior.tok !== next.tok || prior.tools !== next.tools;
		receipts.set(m.id, next);
		const parent = m.parentID || m.parentId;
		if (parent) {
			let kids = roundKids.get(parent);
			if (!kids) {
				kids = new Set();
				roundKids.set(parent, kids);
			}
			kids.add(m.id);
		}
		if (receipts.size > 600) {
			let extra = receipts.size - 600;
			for (const key of receipts.keys()) {
				if (extra-- <= 0) break;
				receipts.delete(key);
			}
		}
		if (roundKids.size > 120) {
			let extra = roundKids.size - 120;
			for (const key of roundKids.keys()) {
				if (extra-- <= 0) break;
				roundKids.delete(key);
			}
		}
		return fresh;
	}

	function statsFor(roundId) {
		const kids = roundKids.get(roundId);
		if (!kids || !kids.size) return null;
		let tools = 0;
		let tok = 0;
		let start = 0;
		let end = 0;
		for (const id of kids) {
			const r = receipts.get(id);
			if (!r) continue;
			tools += r.tools;
			tok += r.tok;
			if (r.start) start = start ? Math.min(start, r.start) : r.start;
			if (r.end) end = Math.max(end, r.end);
		}
		if (!tools && !tok && !start) return null;
		return { tools, tok, ms: start && end && end > start ? end - start : 0 };
	}

	function renderReceipt(props) {
		if (!conf().showReceipts || !props) return null;
		const r = receipts.get(props.messageId);
		if (!r) return null;
		const bits = [];
		if (r.tools) bits.push(r.tools + " " + t("receipt.tools"));
		if (r.tok) bits.push(compact(r.tok) + " " + t("receipt.tok"));
		if (r.ms) bits.push(elapsedText(r.ms));
		if (!bits.length) return null;
		return ui.row({ key: "hub-receipt-" + props.messageId, w: "full", gap: 6, align: "center", py: 1, enter: anim("fade slide-up"), exit: anim("fade") }, [
			txt("↳", { size: TYPE.meta, color: "text-faint", noWrap: true }),
			txt(bits.join(" · "), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", truncate: true, noWrap: true }),
		]);
	}

	// Two notes, rendered once into a small PCM WAV and replayed from memory. Notifications
	// stay silent themselves so the sound never doubles.
	let chimeBytes = null;
	let lastChime = 0;

	function wavFor(failed) {
		const rate = 22050;
		const notes = failed ? [[392, 0.16], [262, 0.26]] : [[659, 0.12], [880, 0.2]];
		let frames = 0;
		for (const note of notes) frames += Math.floor(rate * note[1]);
		const data = new Uint8Array(44 + frames * 2);
		const dv = new DataView(data.buffer);
		const put = (offset, value) => { for (let i = 0; i < value.length; i++) data[offset + i] = value.charCodeAt(i); };
		put(0, "RIFF");
		dv.setUint32(4, 36 + frames * 2, true);
		put(8, "WAVE");
		put(12, "fmt ");
		dv.setUint32(16, 16, true);
		dv.setUint16(20, 1, true);
		dv.setUint16(22, 1, true);
		dv.setUint32(24, rate, true);
		dv.setUint32(28, rate * 2, true);
		dv.setUint16(32, 2, true);
		dv.setUint16(34, 16, true);
		put(36, "data");
		dv.setUint32(40, frames * 2, true);
		let offset = 44;
		for (const note of notes) {
			const freq = note[0];
			const count = Math.floor(rate * note[1]);
			for (let i = 0; i < count; i++) {
				const attack = Math.min(1, i / (rate * 0.008));
				const decay = Math.pow(1 - i / count, 1.7);
				const value = Math.round(Math.sin((2 * Math.PI * freq * i) / rate) * attack * decay * 0.5 * 32767);
				dv.setInt16(offset, value, true);
				offset += 2;
			}
		}
		return data;
	}

	function playChime(failed) {
		if (!audio) return;
		if (now() - lastChime < 1200) return;
		lastChime = now();
		try {
			if (!chimeBytes) chimeBytes = wavFor(false);
			const bytes = failed ? wavFor(true) : chimeBytes;
			const played = audio.PlayBytesAsync(bytes, "audio/wav", { volume: 0.45 });
			if (played && played.catch) played.catch(() => {});
		} catch (_) {}
	}

	const turnState = new Map();

	function busyOf(session) {
		const status = session.status || (session.busy ? "busy" : "idle");
		return status === "busy" || status === "waiting-permission" || status === "waiting-question";
	}

	function finishTurn(session) {
		if (stopped || session.parentId) return;
		const failed = session.status === "error";
		if (conf().notifyDone && notifications) {
			try {
				notifications.Notify({
					id: "hub-" + session.id + "-" + (session.updated || 0),
					title: t(failed ? "notify.error.title" : "notify.done.title"),
					body: (session.title || t("untitled")) + " — " + t(failed ? "notify.error.body" : "notify.done.body"),
					sessionId: session.id,
					server: session.serverId,
					variant: failed ? "error" : "default",
					sound: false,
				});
			} catch (_) {}
		}
		if (conf().chime) playChime(failed);
	}

	function watchSession(session) {
		if (!session || !session.id) return;
		const prior = turnState.get(session.id);
		const busy = busyOf(session);
		const updated = session.updated || 0;
		let start = prior ? prior.start || 0 : 0;
		let lastMs = prior ? prior.lastMs || 0 : 0;
		if (prior && prior.busy && !busy) {
			finishTurn(session);
			if (prior.start) lastMs = Math.max(0, now() - prior.start);
			start = 0;
		} else if (busy && !start) {
			start = now();
		}
		turnState.set(session.id, { busy, updated, status: session.status, start, lastMs });
	}

	// The bar reports turn time, not session age: the current turn while one runs, the
	// last one afterwards. Both come from the same watch, so they do not drift apart.
	function turnTiming(s) {
		const st = s && s.id ? turnState.get(s.id) : null;
		const busy = s && busyOf(s);
		if (busy) {
			const start = st && st.start ? st.start : now();
			return { value: Math.max(0, now() - start) / 1000, text: t("turn.this") + " " + shortElapsed(now() - start) };
		}
		if (st && st.lastMs) return { value: st.lastMs / 1000, text: t("turn.last") + " " + shortElapsed(st.lastMs) };
		return null;
	}

	let powerLock = null;

	function syncPower(session) {
		if (!power) return;
		const want = conf().keepAwake && session && busyOf(session);
		if (want && !powerLock) {
			try { powerLock = power.KeepAwake("OpenCode turn"); } catch (_) { powerLock = null; }
			return;
		}
		if (!want && powerLock) {
			try { powerLock.Release(); } catch (_) {}
			powerLock = null;
		}
	}

	function renderEmpty() {
		return ui.col({ w: "full", h: "full", pad: 16, gap: 8, align: "center", justify: "center" }, [
			txt(t("empty.title"), { size: TYPE.body, weight: "medium", color: "text-muted" }),
			txt(t("empty.body"), {
				size: TYPE.meta,
				color: "text-muted",
				textAlign: "center",
			}),
		]);
	}

	function renderBarInner(props) {
		const s = pick(props ? props.sessionId : undefined);
		if (!s) return null;
		const status = statusOf(s);
		const model = modelOf(s);
		const total = usageOf(s);
		const pct = model.limit > 0 ? Math.min(100, (total / model.limit) * 100) : null;
		const color = pct === null ? "text-faint" : percentColor(pct);
		const waiting = status.key.indexOf("waiting-") === 0;
		const timing = turnTiming(s);

		const parts = [
			ui.row(
				Object.assign(
					{ key: "hub-bar-status", gap: 4, align: "center", px: waiting ? 5 : 0, py: 1, radius: 3 },
					waiting ? { fill: "status-warning-bg" } : {},
				),
				[
					dot(status.color, s.busy ? { loop: anim("blink:2:0.35") } : null),
					txt(t("status." + status.key), { size: 10, weight: "medium", color: status.color, noWrap: true }),
				],
			),
			divider("hub-div-status"),
			txt(model.name, {
				size: 10,
				mono: true,
				color: "text-muted",
				noWrap: true,
				truncate: true,
				maxW: 190,
				shrink: true,
				minW: 0,
			}),
			divider("hub-div-model"),
			txt(t("context"), { size: TYPE.meta, color: "text-weak", noWrap: true }),
			metric(pct === null ? 0 : pct, pct === null ? "—" : Math.round(pct) + "%", {
				minW: 30,
				color: color,
				w: 30,
			}),
		];
		if (pct !== null) parts.push(segmentBar(pct, color, 10, 5));
		parts.push(divider("hub-div-context"));
		const rate = rateOf(s);
		parts.push(
			metric(rate === null ? 0 : rate, rate === null ? "— tok/s" : i18n.Number(rate, { maxFraction: 1 }) + " tok/s", {
				minW: 64,
				w: 64,
				color: rate === null ? "text-faint" : "text-muted",
			}),
		);
		parts.push(divider("hub-div-rate"));
		parts.push(metric(s.cost || 0, money(s.cost || 0), { minW: 56, w: 56, color: "text-muted" }));
		const chg = conf().showChanges ? changesOf(s) : null;
		if (chg) {
			parts.push(divider("hub-div-cost"));
			parts.push(ui.row({ key: "hub-bar-changes", gap: 5, align: "center", px: 2, radius: 3, hover: "surface-2", press: "surface-3", onPress: () => openDiff(s, "") }, [
				txt(String(chg.summary.files || 0), { size: 10, mono: true, tabular: true, color: "text-muted", noWrap: true, w: 18, textAlign: "end" }),
				txt("+" + (chg.summary.added || 0), { size: 10, mono: true, tabular: true, color: "status-success", noWrap: true, w: 30, textAlign: "end" }),
				txt("−" + (chg.summary.removed || 0), { size: 10, mono: true, tabular: true, color: "status-danger", noWrap: true, w: 30, textAlign: "end" }),
			]));
		}
		parts.push(ui.spacer());
		if (timing) parts.push(metric(timing.value, timing.text, { minW: 82, w: 82, color: "text-muted", size: TYPE.meta }));
		return ui.row({ w: "full", h: 26, px: 12, gap: 8, align: "center", clip: true }, parts);
	}

	function renderBar(props) {
		if (!conf().showBar) return null;
		return renderBarInner(props);
	}

	const roundCache = new Map();
	const ROUND_TTL = 60000;

	// The host only hands over the loaded timeline window, so fetch the newest 30
	// user messages from the server once a minute and build the directory from those.
	function kickRounds(s) {
		if (!server || !s || !s.id) return;
		const hit = roundCache.get(s.id);
		if (hit) {
			// A finished turn can have added a round: refetch once when busy drops.
			if (hit.wasBusy && !s.busy) hit.at = 0;
			hit.wasBusy = s.busy;
		}
		if (hit && (hit.busy || Date.now() - hit.at < ROUND_TTL)) return;
		const entry = hit || { at: 0, rounds: null, busy: false };
		entry.busy = true;
		roundCache.set(s.id, entry);
		task.spawn(async () => {
			try {
				const out = [];
				let cursor = null;
				for (let page = 0; page < 8 && out.length < 300; page++) {
					let path = "/api/session/" + encodeURIComponent(s.id) + "/message?type=user&limit=50&order=desc";
					if (cursor) path += "&cursor=" + encodeURIComponent(cursor);
					const res = await server.RequestAsync("GET", path, undefined, s.serverId ? { server: s.serverId } : undefined);
					if (!res || !res.ok || !res.json) break;
					const rows = Array.isArray(res.json.data) ? res.json.data : [];
					for (const m of rows) {
						if (!m || !m.id) continue;
						out.push({
							id: m.id,
							ts: (m.time && m.time.created) || 0,
							text: m.text || "",
							reply: "",
							replyTs: 0,
							ids: [m.id],
						});
					}
					cursor = res.json.cursor;
					if (!cursor || !rows.length) break;
				}
				try {
					const apath = "/api/session/" + encodeURIComponent(s.id) + "/message?type=assistant&limit=30&order=desc";
					const ares = await server.RequestAsync("GET", apath, undefined, s.serverId ? { server: s.serverId } : undefined);
					const arows = (ares && ares.ok && ares.json && ares.json.data) || [];
					for (const m of arows) harvestAssistantRow(s, m);
				} catch (_) {}
				if (out.length) {
					entry.rounds = out;
					entry.at = Date.now();
				}
			} catch (_) {
			} finally {
				entry.busy = false;
				try { panel.Refresh(); } catch (_) {}
			}
		});
	}

	function linkRounds(s, rounds) {
		try {
			let prompt = null;
			const extra = new Map();
			const turns = timeline.Turns(s.id) || [];
			for (const t of turns) {
				if (!t) continue;
				if (t.role === "user") prompt = t.messageId;
				else if (t.role === "assistant" && prompt) {
					const list = extra.get(prompt);
					if (list) list.push(t.messageId);
					else extra.set(prompt, [t.messageId]);
				}
			}
			for (const r of rounds) {
				const list = extra.get(r.id);
				if (!list) continue;
				for (const id of list) if (r.ids.indexOf(id) < 0) r.ids.push(id);
			}
		} catch (_) {}
		return rounds;
	}

	function roundsFor(s) {
		if (!s || !s.id) return [];
		const hit = roundCache.get(s.id);
		if (!hit || !hit.rounds || Date.now() - hit.at >= ROUND_TTL) kickRounds(s);
		if (hit && hit.rounds && hit.rounds.length) return linkRounds(s, hit.rounds);
		return roundsOf(s.id);
	}

	const workflowCache = new Map();
	const workflowImage = {};
	const workflowEmbed = { retryAt: 0 };
	const workflowColors = { streaming: "status-warning", running: "status-warning", completed: "status-success", error: "status-danger" };

	async function loadWorkflow(s) {
		const calls = [];
		let cursor;
		let prompt = null;
		let todos = null;
		// shortcut: at most three recent pages per refresh; add historical paging if needed.
		for (let page = 0; page < 3; page++) {
			let path = "/api/session/" + encodeURIComponent(s.id) + "/message?limit=20&order=desc";
			if (cursor) path += "&cursor=" + encodeURIComponent(cursor);
			const res = await server.RequestAsync("GET", path, undefined, s.serverId ? { server: s.serverId } : undefined);
			if (!res?.ok || !Array.isArray(res.json?.data)) throw new Error("Workflow messages unavailable");
			for (const message of res.json.data) {
				if (message.type === "user") {
					prompt = message;
					break;
				}
				if (message.type !== "assistant" || !Array.isArray(message.content)) continue;
				for (const part of message.content) {
					if (part.type !== "tool" || typeof part.name !== "string") continue;
					const name = part.name.toLowerCase().replace(/[-.]/g, "_");
					const kind = workflowKinds.find((item) => item.tools.test(name));
					if (name.trim()) calls.push({ id: part.id, name: part.name, status: part.state?.status, time: part.time, icon: kind?.icon || mcpIcon });
					if (!todos && /todo/i.test(name)) {
						const list = part.state?.input?.todos || part.state?.metadata?.todos || part.metadata?.todos;
						if (Array.isArray(list)) {
							todos = list
								.map((item) => ({
									content: String((item && (item.content || item.title)) || "").trim(),
									status: String((item && item.status) || "pending"),
								}))
								.filter((item) => item.content)
								.slice(0, 12);
						}
					}
				}
			}
			cursor = res.json.cursor;
			if (prompt || !cursor || !res.json.data.length) break;
		}
		calls.sort((a, b) => (a.time?.created ?? a.time?.ran ?? 0) - (b.time?.created ?? b.time?.ran ?? 0));
		return { prompt, calls: calls.slice(-12), todos: todos && todos.length ? todos : null };
	}

	function workflowFor(s) {
		const key = JSON.stringify([s.serverId, s.id]);
		let entry = workflowCache.get(key);
		if (!entry) {
			entry = { next: 0 };
			workflowCache.set(key, entry);
		}
		if (!entry.fetching && (now() >= entry.next || entry.wasBusy !== s.busy || (now() >= entry.changedAt && entry.version !== s.messagesVersion)) && server) {
			entry.fetching = true;
			const busy = s.busy;
			entry.wasBusy = busy;
			entry.version = s.messagesVersion;
			task.spawn(async () => {
				try {
					const next = await loadWorkflow(s);
					const prior = new Map(entry.value?.calls.map((call) => [call.id, call.status]));
					for (const call of next.calls) {
						const previous = prior.get(call.id);
						const finished = call.status === "completed" || call.status === "error";
						if (finished && previous && previous !== call.status && previous !== "completed" && previous !== "error") call.pulse = "return";
						else if (finished && !prior.has(call.id) && entry.value) call.pulse = "both";
						else if (!finished && !prior.has(call.id)) call.pulse = "call";
					}
					entry.value = next;
					entry.revision = (entry.revision || 0) + 1;
					entry.error = false;
				} catch (_) {
					entry.error = true;
				} finally {
					entry.fetching = false;
					entry.changedAt = now() + 5000;
					entry.next = now() + (busy ? 5000 : 30000);
					if (!stopped) panel.Refresh();
				}
			});
		}
		return entry;
	}

	// Viewport heights: the frame follows the content plus a small breathing edge. The
	// old 240 cap forced three rows through a two-row window; the canvas now gets its height.
	const workflowMinHeight = 168;
	const workflowMaxHeight = 304;
	const workflowTop = 96;
	const workflowStep = 64;
	const workflowNodeWidth = 120;
	const workflowLoneWidth = 150;
	const workflowFallback = { idle: "#8B949E", streaming: "#D29922", running: "#D29922", completed: "#3FB950", error: "#F85149" };
	const workflowRootIcon = {
		inner: "M180 240H60V120H180V240Z",
		code: "M180 60H60V240H180V60ZM240 300H0V0H240V300Z",
	};
	const mcpIcon = "M8 3v5m8-5v5M6 8h12v3a6 6 0 0 1-12 0V8zm6 9v4";
	const workflowKinds = [
		{ tools: /^(?:mcp_+)?codegr(?:aph|ade)(_|$)/, icon: "M6 12h5m2-1 4-5m-4 7 4 5M4 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0zm6 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0zm6-7a2 2 0 1 0 4 0 2 2 0 1 0-4 0zm0 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0z" },
		{ tools: /^(read|write|edit|apply_patch)$/, icon: "M6 3h8l4 4v14H6zM14 3v5h4m-9 4h6m-6 4h6" },
		{ tools: /^(glob|grep|search|list_files|rg)$/, icon: "M4 7h6l2 2h8v9H4z" },
		{ tools: /^(bash|shell|terminal|exec|run|build|test)(_|$)/, icon: "M5 7l5 5-5 5m8 0h6" },
		{ tools: /^(web|browser|fetch|http)(_|$)|^web(fetch|search)$/, icon: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16m-8-8c4 4 4 12 0 16m0-16c-4 4-4 12 0 16" },
		{ tools: /^(task|subagent|agent|todo|todowrite|todoread)(_|$)/, icon: "M12 5v4m-6 5v-3h12v3m-6-5v5M4 15h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4z" },
	];

	function workflowLevels(count, columns) {
		return Math.max(1, Math.ceil(count / Math.max(1, columns)));
	}

	function workflowContentHeight(levels) {
		return workflowTop + levels * workflowStep + 8;
	}

	function workflowViewportHeight(levels) {
		return Math.min(workflowMaxHeight, Math.max(workflowMinHeight, workflowContentHeight(levels) + 8));
	}

	function workflowGeometry(rows, width, fill, height, accent) {
		const center = width / 2;
		const branches = rows.map((row) => {
			const returned = row.status === "completed" || row.status === "error";
			return '<path d="' + row.path + '" fill="none" stroke="' + row.color + '" stroke-opacity="' + (row.active ? 0.9 : 0.52) + '"' + (returned ? ' stroke-dasharray="3 5"' : '') + '/>';
		}).join('');
		const icons = rows.map((row) => {
			const w = row.w || workflowNodeWidth;
			const bounds = 'x="' + row.left + '" y="' + row.top + '" width="' + w + '" height="56" rx="7"';
			return '<rect ' + bounds + ' fill="' + fill + '"/><rect ' + bounds + ' fill="' + row.color + '" fill-opacity=".07" stroke="' + row.color + '" stroke-opacity=".32"/><path d="' + row.icon + '" transform="translate(' + (row.left + (w - 18) / 2) + ' ' + (row.top + 5) + ') scale(.75)" fill="none" stroke="' + row.color + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
		}).join('');
		return branches + icons + '<g transform="translate(' + (center - 8) + ' 6) scale(.0666667)" fill="' + accent + '"><path d="' + workflowRootIcon.inner + '" opacity=".42"/><path d="' + workflowRootIcon.code + '"/></g>';
	}

	function workflowFrame(s, height, child) {
		return ui.box({
			key: "hub-workflow-frame",
			w: "full",
			h: height,
			minH: height,
			shrink: false,
			fill: solidColor("surface-1", "#161b22"),
			border: "border-weak",
			borderWidth: 1,
			radius: 8,
			clip: true,
			enter: anim("fade"),
			layout: layoutOn(),
			exit: anim("fade"),
		}, [
			ui.box({ w: "full", h: "full", opacity: s.busy ? 1 : 0.82 }, [child]),
		]);
	}

	// The embed keeps the viewport it was created with; every fit affordance lives inside
	// React Flow, and the native frame only carries the background, the border and the height.
	function workflowGraph(s, rows, zh, scope, revision, availableWidth) {
		const nodeWidth = rows.length === 1 ? workflowLoneWidth : workflowNodeWidth;
		const gap = nodeWidth + 16;
		const width = Math.max(160, availableWidth || 280);
		const columns = Math.max(1, Math.min(3, rows.length, Math.floor(width / gap)));
		const levels = workflowLevels(rows.length, columns);
		const contentHeight = workflowContentHeight(levels);
		const viewportHeight = workflowViewportHeight(levels);
		const center = width / 2;
		const entries = rows.map((row, index) => {
			const level = Math.floor(index / columns);
			const left = center + ((index % columns) - (columns - 1) / 2) * gap - nodeWidth / 2;
			const top = workflowTop + level * workflowStep;
			const x = left + nodeWidth / 2;
			const bend = (56 + top) / 2;
			const path = "M" + center + " 56 C" + center + " " + bend + " " + x + " " + bend + " " + x + " " + top;
			const reverse = "M" + x + " " + top + " C" + x + " " + bend + " " + center + " " + bend + " " + center + " 56";
			return { ...row, left, top, path, reverse, w: nodeWidth };
		});
		const rootLabel = "OpenCode";
		const dark = !!theme?.IsDark?.();
		const background = solidColor("surface-1", dark ? "#161b22" : "#f6f8fa");
		const surface = themeColor("surface-2", dark ? "#21262d" : "#ffffff");
		const border = themeColor("border-weak", dark ? "#30363d" : "#d0d7de");
		const grid = themeColor("border-weak", dark ? "#30363d" : "#d8dee4");
		const textStrong = themeColor("text-strong", dark ? "#e6edf3" : "#1f2328");
		const textMuted = themeColor("text-muted", dark ? "#8b949e" : "#656d76");
		const accent = themeColor("accent", "#58A6FF");
		const payload = {
			type: "hub-workflow", scope, revision, label: rootLabel, rootIcon: workflowRootIcon,
			description: zh ? "工具调用分支" : "Tool call branches",
			reduced: motionLevel() !== "full", dark, background, surface, border, grid, textStrong, textMuted, accent,
			rows: entries,
			layout: { nodeWidth, width, gap, columns, top: workflowTop, step: workflowStep, contentHeight, viewportHeight },
		};
		if (workflowHtml && embeds?.Available()) {
			const state = workflowEmbed.id && embeds.State(workflowEmbed.id);
			if (state?.status === "ready") {
				const stamp = JSON.stringify(payload);
				if (workflowEmbed.renderedScope === scope) {
					if (workflowEmbed.stamp !== stamp && embeds.PostMessage(workflowEmbed.id, payload)) workflowEmbed.stamp = stamp;
					return workflowFrame(s, viewportHeight, ui.embed({ w: "full", h: "full", embed: workflowEmbed.id }));
				}
				if (embeds.EvalAsync && !workflowEmbed.checking && now() >= (workflowEmbed.checkAfter || 0)) {
					const id = workflowEmbed.id;
					workflowEmbed.checking = true;
					task.spawn(async () => {
						try {
							const mounted = await embeds.EvalAsync(id, [
								"(() => {",
								"window.dispatchEvent(new CustomEvent('opencode:message', { detail: " + stamp + " }));",
								"return !!document.querySelector('.react-flow');",
								"})()",
							].join("\n"));
							if (mounted && workflowEmbed.id === id) {
								workflowEmbed.renderedScope = scope;
								workflowEmbed.stamp = stamp;
							}
						} catch (_) {
						} finally {
							workflowEmbed.checking = false;
							workflowEmbed.checkAfter = now() + 2000;
							if (!stopped && workflowEmbed.renderedScope === scope) panel.Refresh();
						}
					});
				} else if (!embeds.EvalAsync && workflowEmbed.stamp !== stamp && embeds.PostMessage(workflowEmbed.id, payload)) {
					workflowEmbed.stamp = stamp;
				}
			} else {
				if (state?.status === "error" || state?.status === "unavailable" || state?.status === "closed") {
					embeds.Close(workflowEmbed.id);
					workflowEmbed.id = null;
					workflowEmbed.stamp = null;
					workflowEmbed.renderedScope = null;
					workflowEmbed.retryAt = now() + 30000;
				}
				if (!workflowEmbed.id && !workflowEmbed.pending && now() >= workflowEmbed.retryAt) {
					workflowEmbed.pending = true;
					task.spawn(async () => {
						try {
							const id = await embeds.CreateAsync({ html: workflowHtml, width: Math.max(240, Math.round(width)), height: viewportHeight, backgroundColor: background });
							if (stopped) embeds.Close(id);
							else workflowEmbed.id = id;
						} catch (_) {
							workflowEmbed.retryAt = now() + 30000;
						} finally {
							workflowEmbed.pending = false;
							if (!stopped) panel.Refresh();
						}
					});
				}
			}
		}
		const geometry = workflowGeometry(entries, width, surface, contentHeight, accent);
		if (workflowImage.geometry !== geometry) {
			if (workflowImage.id) images.Release(workflowImage.id);
			workflowImage.geometry = geometry;
			workflowImage.id = images?.FromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + contentHeight + '">' + geometry + '</svg>');
		}
		const staticGraph = ui.col({ w: "full", h: "full", scrollY: contentHeight > viewportHeight, clip: true, align: "center" }, [
			ui.box({ w: width, minW: width, h: contentHeight, shrink: false }, [
				workflowImage.id ? ui.image({ image: workflowImage.id, w: width, h: contentHeight }) : null,
				ui.row({ w: width, justify: "center", pin: { left: 0, top: 29 } }, [
					txt(rootLabel, { color: "text-muted", size: TYPE.meta }),
				]),
				...entries.map((row) => ui.col({ w: row.w || workflowNodeWidth, pin: { left: row.left, top: row.top + 24 }, px: 4, align: "center", gap: 2 }, [
					txt(row.name, { size: TYPE.body, truncate: true, w: "full", textAlign: "center" }),
					txt(row.detail, { size: TYPE.meta, color: row.colorToken || "text-muted", noWrap: true }),
				])),
			]),
		]);
		return workflowFrame(s, viewportHeight, staticGraph);
	}

	function renderWorkflow(s, width) {
		const zh = lang() === "zh";
		const entry = workflowFor(s);
		const { prompt, calls = [] } = entry.value || {};
		const timing = s.updated && !s.busy ? t("turn.last") + " · " + agoText(now() - s.updated) : s.busy ? t("turn.this") : null;
		const callCount = calls.length
			? txt(calls.length + " " + t("workflow.calls"), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true })
			: null;
		const title = section(zh ? "任务工作流" : "Workflow", ui.row({ gap: 10, align: "center" }, [
			callCount,
			timing ? txt(timing, { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true }) : null,
		]));
		if (entry.error || !entry.value || !calls.length) {
			const message = entry.error ? (zh ? "暂时无法读取工具调用" : "Tool calls unavailable")
				: entry.value ? (zh ? "本轮暂无工具调用" : "No tool calls this turn") : (zh ? "正在读取工具调用…" : "Loading tool calls…");
			return ui.col({ w: "full", gap: 6 }, [
				title,
				workflowFrame(s, workflowMinHeight, ui.col({ w: "full", h: "full", justify: "center", align: "center" }, [
					txt(message, { size: TYPE.body, color: "text-muted" }),
				])),
			]);
		}
		const states = zh ? { streaming: "接收参数", running: "运行中", completed: "完成", error: "失败" }
			: { streaming: "Receiving", running: "Running", completed: "Done", error: "Failed" };
		const rows = calls.map((call, index) => {
			const { ran, completed } = call.time || {};
			const elapsed = Number.isFinite(ran) && Number.isFinite(completed) && completed >= ran ? completed - ran : null;
			const timingText = elapsed === null ? "" : elapsed < 1000 ? " · " + elapsed + " ms" : " · " + (elapsed / 1000).toFixed(1) + " s";
			const token = Object.hasOwn(workflowColors, call.status) ? workflowColors[call.status] : "text-muted";
			return {
				id: "call-" + (call.id || index),
				name: call.name,
				icon: call.icon,
				status: call.status,
				pulse: call.pulse,
				colorToken: token,
				color: themeColor(token, workflowFallback[call.status] || workflowFallback.idle),
				active: s.busy && (call.status === "running" || call.status === "streaming"),
				detail: (Object.hasOwn(states, call.status) ? states[call.status] : "—") + timingText,
			};
		});
		return ui.col({ w: "full", gap: 6 }, [
			title,
			workflowGraph(s, rows, zh, JSON.stringify([s.serverId, s.id, prompt?.id]), entry.revision, width),
		]);
	}

	let footerContribution = null;
	let diffDoc = null;
	let diffDialogRef = null;

	function renderTodos(s, width) {
		const entry = workflowFor(s);
		const todos = entry.value?.todos;
		if (!todos || !todos.length) return null;
		const done = todos.filter((item) => item.status === "completed").length;
		const pct = todos.length ? done / todos.length : 0;
		const barW = Math.max(40, Math.round(width || 280));
		const filled = Math.round(barW * pct);
		const rows = todos.slice(0, 8).map((item, index) =>
			ui.row({ key: "hub-todo-" + index, w: "full", gap: 6, align: "center" }, [
				ui.box({ w: 7, h: 7, radius: 2, shrink: false, fill: item.status === "completed" ? "status-success" : item.status === "in_progress" ? "status-warning" : "surface-3" }),
				txt(item.content, { size: TYPE.body, color: item.status === "completed" ? "text-faint" : "text-muted", truncate: true, grow: 1, shrink: true, minW: 0 }),
				item.status === "in_progress" ? txt("›", { size: TYPE.meta, color: "status-warning", noWrap: true }) : null,
			]),
		);
		return ui.col({ key: "hub-todos", w: "full", gap: 5, enter: anim("fade slide-up"), exit: anim("fade"), layout: layoutOn() }, [
			section(t("todos.title"), txt(done + "/" + todos.length, { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true })),
			ui.box({ key: "hub-todo-progress", w: "full", h: 2, minH: 2, radius: 1, fill: "surface-3", clip: true }, [
				done > 0 ? ui.box({ key: "hub-todo-progress-fill", w: Math.max(1, filled), h: 2, fill: "status-success", pin: { left: 0, top: 0 } }) : null,
			]),
			...rows,
			todos.length > 8 ? txt(moreText(todos.length - 8), { size: TYPE.meta, color: "text-muted" }) : null,
		]);
	}

	function renderChanges(s) {
		const chg = changesOf(s);
		if (!chg) return null;
		const rows = chg.files.slice(0, 5).map((file) =>
			ui.row({ key: "hub-change-" + file.path, w: "full", gap: 8, align: "center", px: 0, py: 4, radius: 5, hover: "surface-2", press: "surface-3", onPress: () => openDiff(s, file.path) }, [
				txt(fileLetter(file.status), { size: TYPE.meta, mono: true, weight: "medium", color: fileColor(file.status), w: 12, noWrap: true }),
				txt(file.path, { size: TYPE.body, mono: true, color: "text-weak", truncate: true, grow: 1, shrink: true, minW: 0 }),
				txt("+" + (file.added || 0), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true, w: 44, textAlign: "end" }),
				txt("−" + (file.removed || 0), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true, w: 44, textAlign: "end" }),
			]),
		);
		const head = ui.box({ key: "hub-changes-head", w: "full", hover: "surface-2", press: "surface-3", onPress: () => openDiff(s, "") }, [
			section(t("changes.title"), ui.row({ gap: 8, align: "center" }, [
				txt("+" + (chg.summary.added || 0), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true }),
				txt("−" + (chg.summary.removed || 0), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true }),
				txt("↗", { size: TYPE.meta, color: "text-faint", noWrap: true }),
			])),
		]);
		return ui.col({ key: "hub-changes", w: "full", gap: 2, enter: anim("fade slide-up"), exit: anim("fade"), layout: layoutOn() }, [
			head,
			...rows,
			chg.files.length > 5
				? ui.row({ key: "hub-changes-all", w: "full", justify: "start", px: 0, py: 4, radius: 4, hover: "surface-2", press: "surface-3", onPress: () => openDiff(s, "") }, [
					txt(t("changes.all"), { size: TYPE.meta, color: "text-muted", noWrap: true }),
				])
				: null,
		]);
	}

	// Opening a diff is explicit: the summary is free, the document renders rows only while the
	// dialog stays open. The source follows whatever the session's change view already uses.
	function openDiff(s, path) {
		if (!dialogs || !diff || !s || !s.id) return;
		let doc = null;
		try {
			let source = "git";
			try {
				const summary = diff.Summary(s.id);
				if (summary && summary.source) source = summary.source;
			} catch (_) {}
			if (source === "custom") source = "git";
			doc = diff.Open({ sessionId: s.id, source });
		} catch (_) {}
		if (doc && doc !== diffDoc) {
			const priorDoc = diffDoc;
			diffDoc = doc;
			try { if (priorDoc) priorDoc.Close(); } catch (_) {}
			try {
				doc.Changed.Connect(() => {
					try { if (diffDialogRef) diffDialogRef.Refresh(); } catch (_) {}
					try { panel.Refresh(); } catch (_) {}
				});
			} catch (_) {}
		}
		later(() => {
			try {
				dialogs.Open("hub-changes", { path: path || "" });
				diffDialogRef?.Refresh?.();
			} catch (_) {}
		});
	}

	function renderDiffDialog(view, props) {
		const doc = diffDoc;
		const data = (props && props.data) || {};
		if (!doc) {
			return ui.col({ w: "full", h: "full", pad: 16, align: "center", justify: "center", gap: 6 }, [
				txt(t("changes.failed"), { size: TYPE.body, color: "text-muted" }),
			]);
		}
		let totals = {};
		let status = "ready";
		try { totals = doc.Totals() || {}; } catch (_) {}
		try { status = doc.Status(); } catch (_) {}
		const failed = status === "error" || status === "offline" || status === "no-vcs";
		const loading = status === "loading";
		const empty = !failed && !loading && (totals.files || 0) === 0;
		const body = loading
			? txt(t("changes.loading"), { size: TYPE.body, color: "text-muted" })
			: empty || failed
				? txt(t(failed ? "changes.failed" : "changes.none"), { size: TYPE.body, color: "text-muted" })
				: ui.diffView({ key: "hub-diff-view", diff: doc, mode: "unified", file: data.path || undefined, w: "full", h: "full", grow: 1, minH: 320 });
		return ui.col({ w: "full", h: "full", pad: 14, gap: 8 }, [
			ui.row({ w: "full", gap: 8, align: "center" }, [
				txt(t("changes.title"), { size: TYPE.title, weight: "semibold", color: "text-chrome" }),
				txt((totals.files || 0) + " +" + (totals.added || 0) + " −" + (totals.removed || 0), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted" }),
				ui.spacer(),
				status === "no-vcs" ? txt(t("changes.failed"), { size: TYPE.meta, color: "status-danger" }) : null,
			]),
			empty || failed || loading
				? ui.col({ w: "full", grow: 1, align: "center", justify: "center" }, [body])
				: body,
		]);
	}

	function titleView() {
		if (!conf().showTitle) return null;
		const s = pick();
		if (!s || !s.busy) return null;
		const model = modelOf(s);
		const total = usageOf(s);
		const pct = model.limit > 0 ? Math.min(100, (total / model.limit) * 100) : null;
		const rate = rateOf(s);
		const bits = [];
		if (pct !== null) bits.push(Math.round(pct) + "%");
		if (rate !== null) bits.push(i18n.Number(rate, { maxFraction: 0 }) + " tok/s");
		if (!bits.length) return null;
		return { label: bits.join(" · "), title: s.title || t("untitled") };
	}

	let roundLimit = 12;
	let roundLimitKey = null;

	function visibleRounds(s, rounds) {
		const key = String(s.serverId || "") + "/" + s.id;
		if (roundLimitKey !== key) {
			roundLimitKey = key;
			roundLimit = 12;
		}
		return rounds.slice(0, roundLimit);
	}

	const roundSeen = new Map();

	// Mark only the round that arrived since the last render: the directory animates on a
	// new prompt, never on the five-second refresh.
	function freshRound(s, rounds) {
		const key = String(s.serverId || "") + "/" + s.id;
		const head = rounds.length ? rounds[0].id : null;
		const prior = roundSeen.get(key);
		if (!prior || prior !== head) {
			roundSeen.set(key, head);
			return head;
		}
		return null;
	}

	// Composition of the last step, not the whole window: cache, fresh input and output
	// share one quiet bar, so the reader can tell a cold turn from a cached one.
	function renderContextStep(s, width) {
		const usage = s.usage || {};
		const cache = Number(usage.cacheRead || 0) + Number(usage.cacheWrite || 0);
		const input = Number(usage.input || 0);
		const output = Number(usage.output || 0) + Number(usage.reasoning || 0);
		const total = cache + input + output;
		if (!total) return null;
		const raw = [cache, input, output].map((n) => (n / total) * 100);
		const pcts = raw.map((n) => Math.floor(n));
		let remainder = 100 - pcts.reduce((sum, n) => sum + n, 0);
		const order = raw.map((value, index) => ({ index, frac: value - pcts[index] }))
			.filter((item) => [cache, input, output][item.index] > 0)
			.sort((a, b) => b.frac - a.frac);
		for (let i = 0; i < remainder && order.length; i++) pcts[order[i % order.length].index]++;
		const parts = [
			{ key: "cache", n: cache, pct: pcts[0], label: t("context.cache"), fill: "text-weak", opacity: 0.55 },
			{ key: "input", n: input, pct: pcts[1], label: t("context.input"), fill: "text-weak", opacity: 1 },
			{ key: "output", n: output, pct: pcts[2], label: t("context.output"), fill: "text-weak", opacity: 0.8 },
		];
		const barW = Math.max(40, Math.round(width || 280));
		let left = 0;
		const segments = [];
		for (const part of parts) {
			const w = Math.round((barW * part.pct) / 100);
			if (w > 0) {
				segments.push(ui.box({
					key: "hub-context-" + part.key,
					w,
					h: 4,
					fill: part.fill,
					opacity: part.opacity,
					pin: { left, top: 0 },
				}));
			}
			left += w;
		}
		return ui.col({ w: "full", gap: 5 }, [
			section(t("context.lastStep"), txt(compact(total) + " tok", { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true })),
			ui.box({ w: "full", h: 4, minH: 4, radius: 1, fill: "surface-3", clip: true }, segments),
			ui.row({ w: "full", gap: 10, align: "center" }, parts.map((part) => txt(part.label + " " + part.pct + "%", {
				key: "hub-context-label-" + part.key,
				size: TYPE.meta,
				mono: true,
				tabular: true,
				color: part.n ? "text-muted" : "text-faint",
				noWrap: true,
			}))),
		]);
	}

	function renderPanel(props) {
		const p = conf();
		const s = pick(props ? props.sessionId : undefined);
		if (!s) return renderEmpty();

		const width = (props && props.width) || 300;
		const pad = width < 280 ? 10 : 14;
		const avail = Math.max(120, width - pad * 2);
		const status = statusOf(s);
		const model = modelOf(s);
		const updated = s.updated || now();
		const total = usageOf(s);
		const pct = model.limit > 0 ? Math.min(100, (total / model.limit) * 100) : null;
		const color = pct === null ? "text-faint" : percentColor(pct);
		const timing = turnTiming(s);
		const pathChars = Math.max(20, Math.floor(avail / 6.2));

		const updateBadge = updateState.state === "available"
			? ui.row({
				key: "hub-update-badge",
				gap: 4,
				align: "center",
				px: 4,
				py: 1,
				radius: 3,
				fill: "status-info-bg",
				hover: "surface-2",
				press: "surface-3",
				onPress: () => openPackage(),
			}, [
				txt("↑", { size: TYPE.meta, color: p.accent, noWrap: true }),
				txt(updateState.latest, { size: TYPE.meta, mono: true, color: "text-muted", noWrap: true }),
			])
			: null;

		const header = ui.col({ w: "full", px: pad, pt: pad, pb: 10, gap: 7, shrink: false }, [
			ui.row({ w: "full", gap: 6, align: "center" }, [
				dot(status.color, s.busy ? { loop: anim("blink:2:0.35") } : null),
				txt(t("status." + status.key), { size: TYPE.body, weight: "medium", color: status.color, noWrap: true }),
				ui.spacer(),
				updateBadge,
				txt(model.name, {
					size: 10,
					mono: true,
					color: "text-muted",
					truncate: true,
					shrink: true,
					minW: 0,
					maxW: Math.max(80, avail / 2),
				}),
			]),
			txt(s.title || t("untitled"), {
				key: "hub-title",
				size: TYPE.title,
				weight: "semibold",
				color: "text-chrome",
				truncate: true,
				w: "full",
			}),
			txt(middlePath(s.directory || "", pathChars), {
				key: "hub-path",
				size: TYPE.meta,
				mono: true,
				color: "text-weak",
				truncate: true,
				w: "full",
				help: s.directory || "",
			}),
			ui.row({ w: "full", gap: 8, align: "center" }, [
				txt(t("context"), { size: TYPE.meta, color: "text-weak", noWrap: true }),
				pct === null ? null : segmentBar(pct, color, 10, 5),
				metric(pct === null ? 0 : pct, pct === null ? "—" : Math.round(pct) + "%", {
					minW: 30,
					w: 30,
					color: color,
				}),
				ui.spacer(),
				timing ? txt(timing.text, { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true }) : null,
			]),
			rule(),
		]);

		const body = [];
		if (p.showAgents) {
			const kids = childrenOf(s.id);
			if (kids.length) {
				const rows = kids.slice(0, 3).map((kid) => {
					const st = statusOf(kid);
					return ui.row({ key: "hub-agent-" + kid.id, w: "full", gap: 6, align: "center" }, [
						dot(st.color),
						txt(kid.title || t("untitled"), { size: TYPE.body, color: "text-muted", truncate: true, grow: 1, shrink: true, minW: 0 }),
						txt(t("status." + st.key), { size: TYPE.meta, color: st.color, noWrap: true }),
					]);
				});
				body.push(ui.col({ key: "hub-agents", w: "full", gap: 4, enter: anim("fade slide-up"), exit: anim("fade"), layout: layoutOn() }, [
					section(t("agents"), txt(String(kids.length), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true })),
					...rows,
					kids.length > 3 ? txt(moreText(kids.length - 3), { size: TYPE.meta, color: "text-muted" }) : null,
				]));
			}
		}

		const ctxStep = renderContextStep(s, avail);
		if (ctxStep) body.push(ctxStep);
		body.push(renderWorkflow(s, avail));

		if (p.showChanges) {
			const changes = renderChanges(s);
			if (changes) body.push(changes);
		}

		if (p.showTodos) {
			const todos = renderTodos(s, avail);
			if (todos) body.push(todos);
		}

		if (p.showTurns) {
			const rounds = roundsFor(s);
			if (rounds.length) {
				let activeId = null;
				try {
					activeId = timeline.ActiveMessage();
				} catch (_) {}
				const shown = visibleRounds(s, rounds);
				const fresh = freshRound(s, rounds);
				const roundRows = shown.map((round) => {
					const active = activeId ? round.ids.indexOf(activeId) >= 0 : false;
					const lines = [
						ui.row({ w: "full", gap: 6, align: "center" }, [
							ui.box({ key: "hub-rail-" + round.id, w: 2, h: 17, shrink: false, radius: 1, fill: "text-weak", opacity: active ? 1 : 0 }),
							txt(clock(round.ts), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true, w: 38 }),
							txt(oneLine(round.text), {
								key: "hub-round-text-" + round.id,
								size: TYPE.body,
								color: active ? "text-chrome" : "text-muted",
								truncate: true,
								grow: 1,
								shrink: true,
								minW: 0,
							}),
						]),
					];
					if (round.reply) {
						lines.push(ui.row({ w: "full", gap: 6, align: "center" }, [
							ui.box({ key: "hub-rail2-" + round.id, w: 2, h: 13, shrink: false, fill: "text-chrome", opacity: 0 }),
							txt(t("ai"), { size: TYPE.meta, color: "text-muted", noWrap: true, w: 12 }),
							txt(clock(round.replyTs), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true, w: 38 }),
							txt(oneLine(round.reply), { size: TYPE.meta, color: "text-muted", truncate: true, grow: 1, shrink: true, minW: 0 }),
						]));
					}
					if (p.showReceipts) {
						const stats = statsFor(round.id);
						if (stats) {
							const bits = [];
							if (stats.tools) bits.push(stats.tools + " " + t("receipt.tools"));
							if (stats.tok) bits.push(compact(stats.tok) + " " + t("receipt.tok"));
							if (stats.ms) bits.push(shortElapsed(stats.ms));
							lines.push(ui.row({ w: "full", gap: 6, align: "center" }, [
								ui.box({ key: "hub-rail3-" + round.id, w: 2, h: 13, shrink: false, fill: "text-chrome", opacity: 0 }),
								txt("↳", { size: TYPE.meta, color: "text-faint", noWrap: true, w: 10 }),
								txt(bits.join(" · "), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", truncate: true, grow: 1, shrink: true, minW: 0 }),
							]));
						}
					}
					return ui.col({
						key: "hub-round-" + round.id,
						w: "full",
						gap: 2,
						px: 0,
						py: 4,
						radius: 5,
						hover: "surface-2",
						press: "surface-3",
						onPress: () => {
							try {
								timeline.ScrollToMessage(s.id, round.id, { highlight: true });
							} catch (_) {}
						},
						enter: round.id === fresh ? anim("fade slide-down") : undefined,
					}, lines);
				});
				body.push(ui.col({ w: "full", gap: 2 }, [
					section(t("recent"), txt(rounds.length + " " + t("recent.unit"), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true })),
					...roundRows,
					rounds.length > shown.length
						? ui.row({ key: "hub-rounds-more", w: "full", justify: "center", py: 3, radius: 4, hover: "surface-2", press: "surface-3", onPress: () => { roundLimit += 12; try { panel.Refresh(); } catch (_) {} } }, [
							txt(moreText(rounds.length - shown.length), { size: TYPE.meta, color: "text-muted", noWrap: true }),
						])
						: null,
				]));
			}
		}

		return ui.col({
			w: "full",
			h: "full",
			fill: solidColor("bg-base", "#0d1117"),
			enter: anim("fade slide-up"),
			exit: anim("fade"),
			layout: layoutOn(),
		}, [
			header,
			ui.col({ w: "full", grow: 1, shrink: true, minH: 0, px: pad, pt: 12, pb: 0, gap: 12, scrollY: true, clip: true }, body),
			ui.row({ w: "full", px: pad, pt: 6, pb: pad, shrink: false }, [
				txt(updatedText(now() - updated), { size: TYPE.meta, color: "text-muted", noWrap: true }),
			]),
		]);
	}

	const CONTROL_W = 180;

	// The host's select ignores `w`, so every control sits in the same right-aligned column.
	function control(child) {
		return ui.row({ w: CONTROL_W, justify: "end", align: "center" }, [child]);
	}

	function switchRow(key, title, description) {
		return ui.settingsRow(
			{ id: "hub." + key, title: title, description: description },
			control(ui.switch({
				key: "hub-switch-" + key,
				checked: conf()[key] === true,
				label: title,
				onChange: (event) => setPref(key, event.checked === true),
			})),
		);
	}

	function selectRow(id, title, description, value, options) {
		return ui.settingsRow(
			{ id: id, title: title, description: description },
			control(ui.select({
				key: "hub-select-" + id,
				label: title,
				options: options,
				value: value,
				onChange: (event) => {
					if (event && event.value !== undefined) {
						const key = id.replace("hub.", "");
						setPref(key, key === "fontScale" ? Number(event.value) : event.value);
					}
				},
			})),
		);
	}

	function colorRow(key, title, description) {
		const options = ACCENTS.map((c) => ({ value: c.value, label: lang() === "zh" ? c.zh : c.en }));
		return selectRow("hub." + key, title, description, conf()[key], options);
	}

	function langRow() {
		return selectRow("hub.lang", t("row.lang"), t("row.langDesc"), conf().lang, [
			{ value: "zh", label: "中文" },
			{ value: "en", label: "English" },
		]);
	}

	function thresholdRow(key, title, values) {
		const options = values.map((v) => ({ value: String(v), label: v + "%" }));
		return ui.settingsRow(
			{ id: "hub." + key, title: title, description: t("row.thresholdDesc") },
			control(ui.select({
				key: "hub-select-" + key,
				label: title,
				options: options,
				value: String(conf()[key]),
				onChange: (event) => {
					const n = Number(event.value);
					if (n > 0) setPref(key, n);
				},
			})),
		);
	}

	function versionRow() {
		const st = updateState;
		let description = t("row.versionDesc");
		if (st.state === "available") description = t("update.available") + " · v" + st.latest;
		else if (st.state === "current") description = t("update.current") + " · " + VERSION;
		else if (st.state === "checking") description = t("update.checking");
		else if (st.state === "failed") description = t("update.failed");
		const open = st.state === "available";
		const button = ui.button({
			key: "hub-version-button",
			text: open ? t("update.open") : t("update.check"),
			variant: open ? "primary" : "outline",
			w: CONTROL_W,
			disabled: st.state === "checking",
			onPress: () => {
				if (open) return openPackage();
				task.spawn(async () => {
					await checkUpdate(true);
				});
			},
		});
		return ui.settingsRow(
			{ id: "hub.version", title: t("row.version") + " " + VERSION, description: description },
			control(button),
		);
	}

	function renderSettings() {
		return ui.col({ w: "full", gap: 16 }, [
			ui.settingsList({ title: t("sec.surfaces") }, [
				langRow(),
				switchRow("showBar", t("row.bar"), t("row.barDesc")),
				switchRow("showPanel", t("row.panel"), t("row.panelDesc")),
			]),
			ui.settingsList({ title: t("sec.font") }, [
				switchRow("fontMono", t("row.fontMono"), t("row.fontMonoDesc")),
				selectRow("hub.fontScale", t("row.fontScale"), t("row.fontScaleDesc"), String(conf().fontScale), [
					{ value: "0.9", label: t("size.small") },
					{ value: "1", label: t("size.normal") },
					{ value: "1.1", label: t("size.large") },
				]),
			]),
			ui.settingsList({ title: t("sec.content") }, [
				switchRow("showAgents", t("row.agents"), t("row.agentsDesc")),
				switchRow("showTurns", t("row.recent"), t("row.recentDesc")),
				switchRow("showChanges", t("row.changes"), t("row.changesDesc")),
				switchRow("showTodos", t("row.todos"), t("row.todosDesc")),
				switchRow("showReceipts", t("row.receipts"), t("row.receiptsDesc")),
			]),
			ui.settingsList({ title: t("sec.feedback") }, [
				selectRow("hub.motion", t("row.motion"), t("row.motionDesc"), conf().motion || "full", [
					{ value: "full", label: t("motion.full") },
					{ value: "quiet", label: t("motion.quiet") },
					{ value: "off", label: t("motion.off") },
				]),
				switchRow("notifyDone", t("row.notify"), t("row.notifyDesc")),
				switchRow("chime", t("row.chime"), t("row.chimeDesc")),
				switchRow("keepAwake", t("row.awake"), t("row.awakeDesc")),
				switchRow("showTitle", t("row.title"), t("row.titleDesc")),
			]),
			ui.settingsList({ title: t("sec.colors") }, [
				colorRow("accent", t("row.accent"), t("row.accentDesc")),
				colorRow("warnColor", t("row.warnColor"), ""),
				colorRow("dangerColor", t("row.dangerColor"), ""),
				thresholdRow("warnAt", t("row.warn"), [50, 60, 70, 80]),
				thresholdRow("dangerAt", t("row.danger"), [80, 90, 95]),
			]),
			ui.settingsList({ title: t("sec.about") }, [
				switchRow("checkUpdates", t("row.check"), t("row.checkDesc")),
				versionRow(),
			]),
		]);
	}

	let bar = null;
	try {
		bar = ctx.AddSlot({
			id: "hub-bar",
			at: "window.bottom",
			order: 0,
			render: (view, props) => renderBar(props),
		});
	} catch (err) {
		console.error("[hub] window.bottom unavailable", err);
	}

	const panel = ctx.AddPanel({
		id: "hub",
		title: "Hub",
		description: "This session at a glance",
		icon: "hub",
		order: 50,
		first: true,
		fallback: true,
		render: (view, props) => renderPanel(props),
	});

	settingsPage = ctx.AddSettingsPage({
		id: "hub",
		title: "Hub",
		description: "The bar, the session panel, changes, receipts and feedback.",
		icon: "hub",
		entries: [
			{ id: "hub.lang", title: "Language", keywords: "hub language 语言" },
			{ id: "hub.fontMono", title: "Monospace", keywords: "hub font mono 等宽" },
			{ id: "hub.fontScale", title: "Text size", keywords: "hub font size 字号" },
			{ id: "hub.showBar", title: "Bottom bar", keywords: "hub bar hud" },
			{ id: "hub.showPanel", title: "Auto-open panel", keywords: "hub panel open" },
			{ id: "hub.showAgents", title: "Agents", keywords: "hub agents" },
			{ id: "hub.showTurns", title: "Turns directory", keywords: "hub turns recent jump" },
			{ id: "hub.showChanges", title: "Changes strip", keywords: "hub changes diff files 变更" },
			{ id: "hub.showTodos", title: "Todo list", keywords: "hub todos 待办" },
			{ id: "hub.showReceipts", title: "Turn receipts", keywords: "hub receipts tools tokens 回执" },
			{ id: "hub.notifyDone", title: "Notifications", keywords: "hub notify notification 通知" },
			{ id: "hub.chime", title: "Chime", keywords: "hub sound chime 提示音" },
			{ id: "hub.keepAwake", title: "Keep awake", keywords: "hub awake power sleep 唤醒" },
			{ id: "hub.showTitle", title: "Titlebar cue", keywords: "hub titlebar 标题栏" },
			{ id: "hub.motion", title: "Motion", keywords: "hub motion animation 动效" },
			{ id: "hub.accent", title: "Accent", keywords: "hub color accent" },
			{ id: "hub.warnColor", title: "Warning colour", keywords: "hub color warning" },
			{ id: "hub.dangerColor", title: "Danger colour", keywords: "hub color danger" },
			{ id: "hub.warnAt", title: "Warn at", keywords: "hub context warning" },
			{ id: "hub.dangerAt", title: "Danger at", keywords: "hub context danger" },
			{ id: "hub.version", title: "Version", keywords: "hub version npm update 版本 更新" },
			{ id: "hub.checkUpdates", title: "Check for updates", keywords: "hub update npm 更新" },
		],
		render: () => renderSettings(),
	});


	try {
		footerContribution = ctx.AddSlot({
			id: "hub-receipt",
			at: "session.message.footer",
			order: 20,
			render: (view, props) => renderReceipt(props),
		});
	} catch (err) {
		console.error("[hub] session.message.footer unavailable", err);
	}

	let titleItem = null;
	try {
		titleItem = ctx.AddTitlebarItem({
			id: "hub",
			show: () => titleView(),
			run: () => {
				try { layout.OpenPanel("hub", { mode: "open" }); } catch (_) {}
			},
		});
	} catch (err) {
		console.error("[hub] titlebar unavailable", err);
	}

	try {
		diffDialogRef = ctx.AddDialog({
			id: "hub-changes",
			title: t("changes.dialog"),
			size: "x-large",
			onDismiss: () => {
				try { if (diffDoc) diffDoc.Close(); } catch (_) {}
				diffDoc = null;
			},
			render: (view, props) => renderDiffDialog(view, props),
		});
	} catch (err) {
		console.error("[hub] changes dialog unavailable", err);
	}

	function refresh() {
		if (stopped) return;
		try {
			if (bar) bar.Refresh();
		} catch (_) {}
		try {
			panel.Refresh();
		} catch (_) {}
		try {
			if (footerContribution) footerContribution.Refresh();
		} catch (_) {}

		try {
			if (titleItem) titleItem.Refresh();
		} catch (_) {}
	}

	try {
		sessions.Changed.Connect((session) => {
			watchSession(session);
			try {
				if (session && session.id && session.id === sessions.Routed()?.id) syncPower(session);
			} catch (_) {}
			refresh();
		});
	} catch (_) {}
	try {
		sessions.RoutedChanged.Connect(refresh);
	} catch (_) {}
	try {
		timeline.Changed.Connect(() => {
			if (conf().showTurns) refresh();
		});
	} catch (_) {}
	try {
		timeline.ActiveMessageChanged.Connect(() => {
			if (conf().showTurns) refresh();
		});
	} catch (_) {}

	prefs.Changed.Connect(() => {
		try { syncPower(sessions.Routed()); } catch (_) {}
		refresh();
		try {
			if (settingsPage) settingsPage.Refresh();
		} catch (_) {}
	});

	function ensure(session) {
		if (!session || stopped || !conf().showPanel) return;
		try {
			if (layout.PanelState("hub", session.id) === "closed") {
				layout.OpenPanel("hub", { sessionId: session.id, mode: "open" });
			}
		} catch (_) {}
	}

	try {
		sessions.RoutedChanged.Connect((session) => ensure(session));
	} catch (_) {}

	task.spawn(async () => {
		for (let i = 0; i < 40; i++) {
			if (stopped) return;
			try {
				ensure(sessions.Routed());
			} catch (_) {}
			await task.wait(0.5);
		}
	});

	task.spawn(async () => {
		let ticks = 0;
		while (!stopped) {
			await task.wait(5);
			try {
				const routed = sessions.Routed();
				if (routed) {
					watchSession(routed);
					syncPower(routed);
				}
				if (!stopped && routed?.busy) panel.Refresh();
			} catch (_) {}
			if (stopped) break;
			if (++ticks % 6 === 0) refresh();
		}
	});

	ctx.AddCommand({
		id: "open",
		title: "Hub: Open panel",
		description: "Open this session's Hub panel",
		group: "Hub",
		section: "general",
		run: () => later(() => { try { layout.OpenPanel("hub", { mode: "open" }); } catch (_) {} }),
	});

	ctx.AddCommand({
		id: "toggle-bar",
		title: "Hub: Toggle bar",
		description: "Show or hide the bottom HUD bar",
		group: "Hub",
		section: "general",
		run: () => setPref("showBar", !conf().showBar),
	});

	ctx.AddCommand({
		id: "changes",
		title: "Hub: Changes",
		description: "Open this session's file changes",
		group: "Hub",
		section: "general",
		run: () => {
			const s = pick();
			if (s) openDiff(s, "");
		},
	});

	ctx.AddCommand({
		id: "settings",
		title: "Hub: Settings",
		description: "Open the Hub settings page",
		group: "Hub",
		section: "general",
		run: () => later(() => { try { layout.OpenSettings("hub"); } catch (_) {} }),
	});

	// One lookup of the published version per window, and silence when the host has no Http.
	task.spawn(async () => {
		await task.wait(3);
		if (!stopped) await checkUpdate(false);
	});

	embeds?.Changed.Connect((id) => {
		if (!stopped && id === workflowEmbed.id) panel.Refresh();
	});
	embeds?.Message?.Connect((id, event) => {
		if (stopped || id !== workflowEmbed.id || event?.type !== "hub-workflow-rendered") return;
		workflowEmbed.renderedScope = event.scope;
		panel.Refresh();
	});
	theme?.Changed?.Connect(() => panel.Refresh());
	app?.ReducedMotionChanged.Connect(() => panel.Refresh());

	ctx.Disposing.Connect(() => {
		stopped = true;
		try { if (powerLock) powerLock.Release(); } catch (_) {}
		powerLock = null;
		try { if (diffDoc) diffDoc.Close(); } catch (_) {}
		diffDoc = null;
		if (workflowEmbed.id) embeds.Close(workflowEmbed.id);
		if (workflowImage.id) images.Release(workflowImage.id);
	});
});

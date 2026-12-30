// OpenCode Hub for official OpenCode Rune 1.15.
//
// One plugin, two surfaces over the same snapshot: a slim bottom bar and a side panel.
// Official APIs only: Sessions, Models, Timeline, Layout, System, I18n, Store and the UI nodes.

const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");
// The version is baked in: a plugin cannot read its own manifest, and Rune trusts a folder
// plugin by the hash of its files. scripts/version-check.js keeps this, plugin.toml and
// package.json in step.
const VERSION = "0.9.4";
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
		agents: "Agents",
		recent: "Turns",
		ai: "AI",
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
		"row.hamster": "Directory hamster",
		"row.hamsterDesc": "Show the hamster below the turns directory.",
		"hamster.feed": "Click to feed a seed",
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
		"row.autoUpdate": "Install updates automatically",
		"row.autoUpdateDesc": "At startup, download the newer npm release and install it; Rune loads it after a restart.",
		"update.applied": "Installed",
		"update.applying": "Installing…",
		"update.restart": "Restart Rune to load it (it asks to be trusted again)",
		"update.install": "Install",
		"update.autoFailed": "Update failed",
		"changes.title": "Changes",
		"changes.none": "No file changes",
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
		"workflow.title": "Workflow",
		"workflow.steps": "steps",
		"workflow.expand": "Open whole turn",
		"workflow.collapse": "Collapse turn",
		"workflow.parallel": "parallel",
		"workflow.earlier": "earlier steps",
		"workflow.noTools": "No tool calls in this turn",
		"workflow.loading": "Reading the turn…",
		"workflow.unavailable": "Workflow unavailable",
		"workflow.turnFailed": "This turn failed",
		"workflow.waitPermission": "Waiting for permission",
		"workflow.waitQuestion": "Waiting for your answer",
		"workflow.step": "Step",
		"workflow.failed": "Failed",
		"workflow.done": "Done",
		"workflow.running": "Running",
		"workflow.receiving": "Receiving",
		"workflow.pending": "Queued",
		"verb.read": "Read",
		"verb.write": "Write",
		"verb.edit": "Edit",
		"verb.search": "Search",
		"verb.run": "Run",
		"verb.fetch": "Fetch",
		"verb.agent": "Agent",
		"verb.todos": "Todos",
		"verb.graph": "Graph",
		"verb.skill": "Skill",
		"verb.mcp": "MCP",
		"verb.tool": "Tool",
		"verb.tools": "Tools",
		"recent.unit": "turns",
		"row.workspace": "Workspace chip",
		"row.workspaceDesc": "Show the current folder in the bar; click it for a searchable list of this project's folders.",
		"ws.label": "Workspaces",
		"ws.subtitle": "Main repo is the root. Pick a node to open a session.",
		"ws.search": "Filter by workspace, path or session title…",
		"status.unknown": "Unknown",
		"ws.retry": "Retry",
		"ws.expand": "Expand sessions",
		"ws.collapse": "Collapse sessions",
		"ws.untitled": "Untitled session",
		"ws.noAnchor": "Couldn't locate the user turn",
		"ws.loading": "Checking workspaces…",
		"ws.unavailable": "Session status unavailable",
		"ws.children": "Counts include subagents",
		"ws.section": "Workspace graph",
		"ws.matches": "Matching nodes",
		"ws.current": "Current workspace",
		"ws.root": "Main repo",
		"ws.open": "Open session",
		"ws.confirmTitle": "Open session?",
		"ws.confirmBody": "Open a session in this folder?",
		"ws.confirmYes": "Open",
		"ws.confirmCancel": "Cancel",
		"ws.delete": "Delete folder",
		"ws.deleteTitle": "Delete this folder?",
		"ws.deleteBody": "This permanently deletes the worktree directory. Continue?",
		"ws.deleteYes": "Delete",
		"ws.deleteFailed": "Could not delete folder",
		"ws.deleted": "Folder deleted",
		"ws.copy": "Copy path",
		"ws.copied": "Path copied",
		"ws.reveal": "Open containing folder",
		"ws.newDraft": "New session here",
		"ws.openTab": "Open its tab",
		"ws.empty": "No folder matches this filter.",
		"ws.clear": "Clear filter",
		"ws.close": "Close",
		"ws.hint": "↑↓ move · ↵ open · esc close",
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
		agents: "子会话",
		recent: "对话目录",
		ai: "AI",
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
		"row.hamster": "目录仓鼠",
		"row.hamsterDesc": "在对话目录下方显示小仓鼠。",
		"hamster.feed": "点击喂瓜子",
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
		"row.autoUpdate": "自动安装更新",
		"row.autoUpdateDesc": "启动时下载 npm 上的新版本并安装，重启 Rune 后生效。",
		"update.applied": "已安装",
		"update.applying": "正在安装…",
		"update.restart": "重启 Rune 后生效（会再次请求信任）",
		"update.install": "安装",
		"update.autoFailed": "更新失败",
		"changes.title": "变更",
		"changes.none": "没有文件变更",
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
		"workflow.title": "工作流",
		"workflow.steps": "步",
		"workflow.expand": "展开整轮",
		"workflow.collapse": "收起整轮",
		"workflow.parallel": "并行",
		"workflow.earlier": "个更早步骤",
		"workflow.noTools": "本轮没有工具调用",
		"workflow.loading": "正在读取本轮…",
		"workflow.unavailable": "工作流不可用",
		"workflow.turnFailed": "本轮失败",
		"workflow.waitPermission": "等待授权",
		"workflow.waitQuestion": "等待回答",
		"workflow.step": "步骤",
		"workflow.failed": "失败",
		"workflow.done": "完成",
		"workflow.running": "运行中",
		"workflow.receiving": "接收中",
		"workflow.pending": "排队",
		"verb.read": "读取",
		"verb.write": "写入",
		"verb.edit": "编辑",
		"verb.search": "搜索",
		"verb.run": "执行",
		"verb.fetch": "抓取",
		"verb.agent": "代理",
		"verb.todos": "待办",
		"verb.graph": "图谱",
		"verb.skill": "技能",
		"verb.mcp": "MCP",
		"verb.tool": "工具",
		"verb.tools": "工具",
		"recent.unit": "轮",
		"row.workspace": "工作区入口",
		"row.workspaceDesc": "在底栏显示当前目录，点击打开当前项目的目录列表。",
		"ws.label": "工作区",
		"ws.subtitle": "以主仓库为根，选择一个节点打开会话。",
		"ws.search": "按工作区、路径或会话标题筛选…",
		"status.unknown": "未知",
		"ws.retry": "重试",
		"ws.expand": "展开会话",
		"ws.collapse": "收起会话",
		"ws.untitled": "未命名会话",
		"ws.noAnchor": "无法定位到具体轮次",
		"ws.loading": "正在确认工作区…",
		"ws.unavailable": "会话状态暂不可用",
		"ws.children": "计数含子代理",
		"ws.section": "工作区节点图",
		"ws.matches": "匹配节点",
		"ws.current": "当前工作区",
		"ws.root": "主仓库",
		"ws.open": "打开会话",
		"ws.confirmTitle": "是否打开会话？",
		"ws.confirmBody": "是否在此目录打开会话？",
		"ws.confirmYes": "打开",
		"ws.confirmCancel": "取消",
		"ws.delete": "删除目录",
		"ws.deleteTitle": "删除此目录？",
		"ws.deleteBody": "这会永久删除该工作树目录，继续吗？",
		"ws.deleteYes": "删除",
		"ws.deleteFailed": "删除目录失败",
		"ws.deleted": "目录已删除",
		"ws.copy": "复制路径",
		"ws.copied": "已复制路径",
		"ws.reveal": "打开所在文件夹",
		"ws.newDraft": "在此新建会话",
		"ws.openTab": "打开已有标签",
		"ws.empty": "没有符合筛选条件的目录。",
		"ws.clear": "清除筛选",
		"ws.close": "关闭",
		"ws.hint": "↑↓ 选择 · ↵ 打开 · esc 关闭",
	},
};

const DEFAULTS = {
	showBar: true,
	showPanel: true,
	showAgents: true,
	showTurns: true,
	showHamster: true,
	showWorkspace: true,
	fontMono: false,
	fontScale: 1,
	warnAt: 70,
	dangerAt: 90,
	accent: "#3FB950",
	warnColor: "#D29922",
	dangerColor: "#F85149",
	// The npm lookup is the plugin's only network request; a manual check still works with it off.
	checkUpdates: true,
	// Installing needs the host's Process service and a writable plugin folder; without either
	// the check still runs and the row offers the npm page instead.
	autoUpdate: true,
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
	const images = service("Images");
	const tabs = service("Tabs");
	const composer = service("Composer");

	let defaultLang = "en";
	try {
		const tag = String(i18n.Locale().tag || "").toLowerCase();
		if (tag.indexOf("zh") === 0) defaultLang = "zh";
	} catch (_) {}

	let stopped = false;
	let panelRev = 0;
	let settingsPage = null;
	let confCache = null;

	function conf() {
		if (confCache) return confCache;
		const p = Object.assign({}, DEFAULTS, prefs.Get());
		if (p.lang !== "zh" && p.lang !== "en") p.lang = defaultLang;
		confCache = p;
		return p;
	}

	// Every getter funnels through conf(), so one cache invalidation covers the surface.
	function invalidateConf() {
		confCache = null;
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
		const next = Object.assign({}, conf());
		next[key] = value;
		prefs.Set(next);
		invalidateConf();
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

	// Session-keyed caches hold one small record per session ever opened. Drop the oldest
	// so a window left open for weeks does not grow them without bound.
	function capMap(map, max) {
		while (map.size > max) map.delete(map.keys().next().value);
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

	// The check asks the registry for the published version once per window. A newer release is
	// then installed in place (see autoUpdate below), or offered as the package page when the
	// host cannot run a program.
	const updateState = { state: "idle", latest: null, error: null, checkedAt: 0, integrity: null, applied: null, applying: false, autoError: null };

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

	// Rune installs folder plugins and has no installer API, but the host can run a program, so
	// an update is one /bin/sh script: download the published tarball, check the version it
	// carries, then replace init.js, plugin.toml and icons in the installed folder. Nothing
	// loads the new files until Rune restarts - the running window keeps its copy in memory.
	const proc = service("Process");
	const PKG_TARBALL = "https://registry.npmjs.org/" + PKG_NAME + "/-/" + PKG_NAME + "-";
	const PKG_TARBALL_ALT = "https://registry.npmmirror.com/" + PKG_NAME + "/-/" + PKG_NAME + "-";

	function installDirArgs() {
		const out = [];
		try {
			const data = String(app.PluginDataDir() || "");
			if (data) out.push(data.replace(/plugin-data[/\\][^/\\]+$/, "plugins/opencode-hub"));
		} catch (_) {}
		out.push("$HOME/Library/Application Support/rune-opencode/plugins/opencode-hub");
		out.push("$HOME/.local/share/rune-opencode/plugins/opencode-hub");
		out.push("${XDG_DATA_HOME:-$HOME/.local/share}/rune-opencode/plugins/opencode-hub");
		return out.map((dir) => '"' + dir.replace(/"/g, "") + '"').join(" ");
	}

	function updateScript(version, integrity) {
		if (!/^\d+\.\d+\.\d+$/.test(version)) return null;
		if (typeof integrity !== "string" || !/^sha512-[A-Za-z0-9+/]{86}==$/.test(integrity)) {
			return "echo 'missing npm SHA-512 integrity' >&2; exit 6";
		}
		return `set -eu
dir=
for d in ${installDirArgs()}; do
  if [ ! -L "$d" ] && [ -f "$d/plugin.toml" ] && grep -Fxq 'id = "opencode-hub"' "$d/plugin.toml"; then dir=$d; break; fi
done
[ -n "$dir" ] || { echo 'no installed plugin folder' >&2; exit 3; }
tmp="$(dirname "$dir")/.opencode-hub-update"
mkdir -m 700 "$tmp" || { echo "update busy or recovery needed: $tmp" >&2; exit 7; }
cleanup() {
  if [ -d "$tmp/old" ] && [ ! -e "$dir" ]; then
    mv "$tmp/old" "$dir" || { echo "restore backup from $tmp/old" >&2; exit 8; }
  fi
  rm -rf "$tmp"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
complete() {
  grep -Fxq 'const VERSION = "${version}";' "$1/init.js" &&
  grep -Fxq 'id = "opencode-hub"' "$1/plugin.toml" &&
  grep -Fxq 'version = "${version}"' "$1/plugin.toml" &&
  [ -s "$1/icons/hub.svg" ] &&
  [ -s "$1/icons/workspace-pulse.svg" ] &&
  [ -s "$1/icons/line-md-home.svg" ] &&
  [ -s "$1/icons/line-md-check.svg" ] &&
  [ -s "$1/icons/line-md-clipboard.svg" ] &&
  [ -s "$1/icons/line-md-folder.svg" ] &&
  [ -s "$1/icons/line-md-close.svg" ]
}
if complete "$dir"; then echo already; exit 0; fi
fetch_package() {
  curl -fsSL --connect-timeout 8 --max-time 20 --retry 2 --retry-delay 1 -o "$tmp/pkg.tgz" "$1"
}
fetch_package "${PKG_TARBALL}${version}.tgz" || fetch_package "${PKG_TARBALL_ALT}${version}.tgz"
openssl dgst -sha512 -binary "$tmp/pkg.tgz" > "$tmp/hash"
got=$(openssl base64 -A -in "$tmp/hash")
[ "$got" = "${integrity.slice(7)}" ] || { echo 'checksum mismatch' >&2; exit 6; }
tar -xzf "$tmp/pkg.tgz" -C "$tmp" package/init.js package/plugin.toml package/icons/hub.svg package/icons/workspace-pulse.svg package/icons/line-md-home.svg package/icons/line-md-check.svg package/icons/line-md-clipboard.svg package/icons/line-md-folder.svg package/icons/line-md-close.svg
src="$tmp/package"
complete "$src" || { echo 'invalid plugin package' >&2; exit 4; }
if command -v node >/dev/null 2>&1; then node --check "$src/init.js"; fi
for item in "$dir"/* "$dir"/.[!.]* "$dir"/..?*; do
  [ -e "$item" ] || [ -L "$item" ] || continue
  case "$item" in */init.js|*/plugin.toml|*/icons) continue;; esac
  cp -RPp "$item" "$src/"
done
mv "$dir" "$tmp/old"
mv "$src" "$dir"
echo "updated $dir"`;
	}

	function autoUpdate(version) {
		if (!proc || !version || updateState.applying) return Promise.resolve();
		if (updateState.applied === version) return Promise.resolve();
		const script = updateScript(version, updateState.integrity);
		if (!script) return Promise.resolve();
		updateState.applying = true;
		updateState.autoError = null;
		refreshSettings();
		return proc
			.RunAsync({ program: "/bin/sh", args: ["-c", script], timeout: 180 })
			.then((out) => {
				updateState.applying = false;
				const said = String((out && out.stdout) || "");
				if (!out || out.ok !== true) {
					updateState.autoError = String((out && (out.stderr || out.error || out.stdout)) || "").trim().split("\n").pop() || ("exit " + (out && out.code));
					console.warn("[hub] update failed:", updateState.autoError);
					return;
				}
				updateState.applied = version;
				updateState.state = "applied";
				updateState.autoError = null;
				if (toast && said.indexOf("already") < 0) {
					toast.Show({
						title: t("update.applied") + " " + VERSION + " → " + version,
						description: t("update.restart"),
						actions: [{ label: t("update.later"), variant: "secondary" }],
					});
				}
			})
			.catch((err) => {
				updateState.applying = false;
				updateState.autoError = String((err && err.message) || err);
			})
			.then(() => {
				refreshSettings();
				refresh();
			});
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
				updateState.integrity = (body && body.dist && body.dist.integrity) || null;
				updateState.error = null;
				updateState.state = semverNewer(latest, VERSION) ? "available" : "current";
				// A newer release is installed here rather than merely announced; the row keeps
				// the npm page for hosts without the Process service.
				if (updateState.state === "available" && conf().autoUpdate) autoUpdate(latest);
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
					if (conf().autoUpdate && proc) return;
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

// A module owns its overflow: its section header stays put and only its rows scroll.
// The panel body itself never scrolls, so the reader can move through one list without
// losing the workflow, the changes or the directory heading above it.
	function scrollBody(key, children, props) {
	return ui.col(Object.assign({
		key: key,
		w: "full",
		gap: 2,
		shrink: true,
		minH: 0,
		scrollY: true,
		clip: true,
	}, props || {}), children);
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

	function baseName(path) {
		const p = String(path || "");
		const slash = p.lastIndexOf("/");
		return slash >= 0 ? p.slice(slash + 1) : p;
	}

	// The host exposes no project or worktree list, so the folders a window knows are the ones
	// its sessions and open tabs name. A worktree with neither stays invisible here, and a
	// project is only the id its sessions carry: nothing official resolves it to a name.
	const FOLDER_LIMIT = 30;
	const WS_AVATARS = [
		"avatar-orange", "avatar-yellow", "avatar-cyan", "avatar-green",
		"avatar-red", "avatar-pink", "avatar-blue", "avatar-purple",
	];

	function wsStatus(s) {
		if (s.status === "error" || s.status === "waiting-permission" || s.status === "waiting-question") return s.status;
		if (s.busy || s.status === "busy") return "busy";
		return s.status === "idle" ? "idle" : "unknown";
	}

	function wsCounts() {
		return { errors: 0, waiting: 0, running: 0 };
	}

	function wsSummary(counts, total) {
		const { errors, waiting, running } = counts;
		if (lang() === "zh") return (total ? "需关注 " + (errors + waiting) + " · " : "") + "异常 " + errors + " · 待处理 " + waiting + " · 运行中 " + running;
		return (total ? "Attention " + (errors + waiting) + " · " : "") + "Errors " + errors + " · Waiting " + waiting + " · Running " + running;
	}

	function wsCandidates(state) {
		const map = new Map();
		function add(directory) {
			const dir = wsNormalizedDir(directory);
			if (!map.has(dir)) map.set(dir, { server: state.serverId, directory: dir, updated: 0, sessions: [], counts: wsCounts() });
			return map.get(dir);
		}
		add(state.directory).current = true;
		for (const s of sessions.List({ server: "*" })) {
			if (s.serverId !== state.serverId || !s.directory) continue;
			const row = add(s.directory);
			row.updated = Math.max(row.updated, Number(s.updated) || 0);
			const status = wsStatus(s);
			row.sessions.push({ id: s.id, title: s.title, parentId: s.parentId, updated: s.updated, status });
			if (status === "error") row.counts.errors++;
			else if (status === "waiting-permission" || status === "waiting-question") row.counts.waiting++;
			else if (status === "busy") row.counts.running++;
		}
		for (const tab of tabs ? tabs.List() : []) {
			if (tab.server === state.serverId && tab.directory) add(tab.directory).tabId ||= tab.id;
		}
		return map;
	}

	function copyPath(path) {
		try {
			system.CopyText(String(path || ""));
		} catch (_) {
			return;
		}
		if (toast) {
			try {
				toast.Show({ title: t("ws.copied"), description: String(path || "") });
			} catch (_) {}
		}
	}

	function composerDirectory() {
		try {
			return String((composer && composer.Directory()) || "");
		} catch (_) {
			return "";
		}
	}



	let wsOpen = null;
	let wsDialogRef = null;
	const wsExpanded = new Set();
	let wsFilter = "";
	let wsSearch = null;
	let wsSnapshot = { phase: "loading" };
	let wsScope = "";
	let wsLocations = new Map();
	let wsGeneration = 0;
	let wsQueued = false;
	let wsReading = false;
	let wsDirty = false;
	let wsCheckSeq = 0;
	try {
		if (typeof ctx.CreateEditor === "function") {
			wsSearch = ctx.CreateEditor("");
			wsSearch.Changed.Connect((text) => {
				wsFilter = String(text || "");
				if (wsOpen) {
					try { wsDialogRef?.Refresh?.(); } catch (_) {}
				}
			});
		}
	} catch (_) {
		wsSearch = null;
	}

	function closeWorkspaces() {
		wsOpen = null;
		wsCheckSeq++;
		try {
			if (dialogs) dialogs.Close();
		} catch (_) {}
	}

	function wsKey(row) {
		return row.server + "\u0000" + row.directory;
	}

	function wsName(row) {
		return baseName(row.directory) || row.directory || "/";
	}

	function wsTone(name) {
		let hash = 0;
		for (const ch of String(name || "")) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0;
		return WS_AVATARS[hash % WS_AVATARS.length];
	}

	function wsGlyph(name) {
		const chars = Array.from(String(name || "").replace(/^\.+/, ""));
		return (chars[0] || "?").toUpperCase();
	}

	function wsNormalizedDir(path) {
		const value = String(path || "");
		return value.length > 1 ? value.replace(/\/+$/, "") : value;
	}

	function wsSamePath(a, b) {
		return !!a && !!b && wsNormalizedDir(a) === wsNormalizedDir(b);
	}

	function wsIsRoot(row) {
		return wsSamePath(row.directory, wsSnapshot.canonical);
	}


	function wsCount(shown, total) {
		if (lang() === "zh") return shown === total ? shown + " 个工作区" : shown + " / " + total + " 个工作区";
		const noun = total === 1 ? "workspace" : "workspaces";
		return shown === total ? shown + " " + noun : shown + " of " + total + " " + noun;
	}

	function wsMatches(row, query) {
		if (!query) return true;
		const hay = (wsName(row) + " " + row.directory + " " + row.server).toLowerCase();
		return query.split(/\s+/).every((part) => hay.includes(part));
	}

	function wsAct(run) {
		return () => {
			closeWorkspaces();
			later(run);
		};
	}

	function wsStartDraft(row) {
		try {
			layout.OpenDraft({ serverKey: row.server || undefined, directory: row.directory });
		} catch (_) {}
	}

	let wsOpening = false;
	let wsDeleting = false;

	function wsOpenRow(row) {
		closeWorkspaces();
		wsFocusRow(row);
	}

	function wsFocusRow(row) {
		if (row.tabId) {
			later(() => {
				try { tabs.Focus(row.tabId); } catch (_) {}
			});
		} else {
			later(() => wsStartDraft(row));
		}
	}

	// A node is a whole-workspace choice: ask before the graph closes and the session opens.
	function wsConfirmOpen(row) {
		if (wsOpening) return;
		const ask = dialogs && dialogs.ConfirmAsync;
		if (typeof ask !== "function") {
			wsOpenRow(row);
			return;
		}
		wsOpening = true;
		const seq = wsCheckSeq;
		let pending;
		try {
			pending = ask.call(dialogs, {
				title: t("ws.confirmTitle"),
				body: row.directory + "\n" + t("ws.confirmBody"),
				confirmLabel: t("ws.confirmYes"),
				cancelLabel: t("ws.confirmCancel"),
			});
		} catch (_) {
			wsOpening = false;
			wsOpenRow(row);
			return;
		}
		Promise.resolve(pending).then((ok) => {
			wsOpening = false;
			if (!ok || seq !== wsCheckSeq || !wsOpen) return;
			wsOpenRow(row);
		}, () => { wsOpening = false; });
	}

	// The row is clickable, so its small action buttons sit inside it. A bubbled press names
	// the button it came from; only a press from the row itself asks to open the workspace.
	function wsPrimary(row) {
		const rowKey = "hub-ws-row-" + wsKey(row);
		return (event) => {
			const from = event && event.key;
			if (from && from !== rowKey) return;
			wsConfirmOpen(row);
		};
	}

	function wsDeleteRow(row) {
		if (wsDeleting || wsIsRoot(row)) return;
		const ask = dialogs && dialogs.ConfirmAsync;
		if (typeof ask !== "function") return;
		wsDeleting = true;
		const seq = wsCheckSeq;
		let pending;
		try {
			pending = ask.call(dialogs, {
				title: t("ws.deleteTitle"),
				body: row.directory + "\n" + t("ws.deleteBody"),
				confirmLabel: t("ws.deleteYes"),
				cancelLabel: t("ws.confirmCancel"),
				destructive: true,
			});
		} catch (_) {
			wsDeleting = false;
			return;
		}
		Promise.resolve(pending).then((ok) => {
			wsDeleting = false;
			if (!ok || seq !== wsCheckSeq || !wsOpen) return;
			wsDeleteNow(row);
		}, () => { wsDeleting = false; });
	}

	function wsDeleteNow(row) {
		const state = wsOpen;
		const wsProjectId = wsSnapshot.projectId;
		if (!state || !wsProjectId) return;
		const scope = wsScope;
		task.spawn(async () => {
			let res = null;
			try {
				res = await server.RequestAsync("DELETE", "/api/worktree", { projectID: wsProjectId, directory: row.directory, force: true }, state.serverId ? { server: state.serverId } : undefined);
			} catch (_) {}
			if (!res || !res.ok) {
				try { toast.Show({ title: t("ws.deleteFailed"), description: String((res && (res.error || res.text)) || "") }); } catch (_) {}
				return;
			}
			if (wsScope === scope) {
				wsLocations.set(row.directory, null);
				wsSchedule();
			}
			try { toast.Show({ title: t("ws.deleted"), description: row.directory }); } catch (_) {}
		});
	}

	let wsPendingJump = null;
	function wsCancelJump() {
		if (wsPendingJump) clearTimeout(wsPendingJump.timer);
		wsPendingJump = null;
	}

	function wsTryJump(routeChanged = false) {
		const jump = wsPendingJump;
		if (!jump) return;
		const routed = sessions.Routed();
		if (routed?.id !== jump.id || routed.serverId !== jump.server) {
			if (routeChanged) wsCancelJump();
			return;
		}
		try {
			const anchor = timeline.Turns(jump.id).slice().reverse().find(turn => turn.role === "user" && turn.messageId);
			if (!anchor && jump.wait) return;
			wsCancelJump();
			if (anchor && timeline.ScrollToMessage(jump.id, anchor.messageId, { highlight: true })) return;
		} catch (error) {
			wsCancelJump();
			console.error("[hub] workspace session navigation failed", error);
		}
		toast?.Show({ title: t("ws.noAnchor"), description: jump.title });
	}

	function wsJump(row, session, seq) {
		if (!wsOpen || wsCheckSeq !== seq) return;
		wsCancelJump();
		closeWorkspaces();
		const routed = sessions.Routed();
		const wait = routed?.id !== session.id || routed.serverId !== row.server;
		const jump = wsPendingJump = { id: session.id, server: row.server, title: session.title, wait };
		if (wait) {
			// 计时器仅结束等待；只有宿主确认目标路由且提供锚点时才滚动。
			jump.timer = setTimeout(() => {
				if (wsPendingJump !== jump) return;
				wsCancelJump();
				toast?.Show({ title: t("ws.noAnchor"), description: jump.title });
			}, 5000);
			let opened;
			try {
				opened = tabs.Open({ server: row.server, sessionId: session.id });
			} catch (error) {
				console.error("[hub] workspace session tab unavailable", error);
			}
			if (!opened) {
				wsCancelJump();
				toast?.Show({ title: t("ws.noAnchor"), description: row.directory });
				wsFocusRow(row);
				return;
			}
		}
		wsTryJump();
	}

	function wsTopSessions(row, query) {
		const folder = wsMatches(row, query);
		const top = row.sessions.filter(s => !s.parentId && (folder || wsTitleMatches(s, query)));
		const rank = { error: 0, "waiting-permission": 1, "waiting-question": 1, busy: 2, idle: 3, unknown: 4 };
		return top.sort((a, b) => rank[a.status] - rank[b.status] || (b.updated || 0) - (a.updated || 0) || a.id.localeCompare(b.id));
	}

	function wsDetails(row) {
		const seq = wsCheckSeq;
		const query = wsFilter.trim().toLowerCase();
		if (!query && !wsExpanded.has(wsKey(row))) return [];
		const top = wsTopSessions(row, query);
		const kids = new Map();
		for (const s of row.sessions) {
			if (s.parentId && s.status !== "idle" && s.status !== "unknown") kids.set(s.parentId, (kids.get(s.parentId) || 0) + 1);
		}
		const nodes = [];
		let idle = 0;
		for (const s of top) {
			if (nodes.length === 50) break;
			if (!query && s.status === "idle" && ++idle > 3) continue;
			const activeKids = kids.get(s.id) || 0;
			const label = [s.title || t("ws.untitled"), t("status." + s.status), s.updated ? clock(s.updated) : "", activeKids ? (lang() === "zh" ? activeKids + " 个活跃子代理" : activeKids + (activeKids === 1 ? " active subagent" : " active subagents")) : ""].filter(Boolean).join(" · ");
			nodes.push(ui.row({ key: "hub-ws-session-" + s.id, w: "full", px: 12, py: 4, gap: 6, align: "center", label, focusable: true, cursor: "pointer", hover: "surface-hover", onPress: () => wsJump(row, s, seq) }, [
				dot(STATUS[s.status]?.color || "text-muted"),
				txt(label, { size: TYPE.meta, noWrap: true, truncate: true, minW: 0, shrink: true, help: label }),
			]));
		}
		const more = top.length - nodes.length;
		if (more) nodes.push(txt(lang() === "zh" ? "另有 " + more + (query ? " 个匹配结果" : " 个会话") : more + (query ? " more matches" : " more sessions"), { size: TYPE.meta, color: "text-muted" }));
		return nodes;
	}

	function wsTitleMatches(s, query) {
		return !s.parentId && query.split(/\s+/).every(word => String(s.title || "").toLowerCase().includes(word));
	}
	function workspaceRow(row) {
		const id = wsKey(row);
		const name = wsName(row);
		const root = wsIsRoot(row);
		return ui.option(
			{
				key: "hub-ws-row-" + id,
				w: "full",
				direction: "row",
				gap: 10,
				align: "center",
				px: 12,
				py: 9,
				radius: 10,
				selected: row.current,
				fill: root ? "surface-1" : undefined,
				border: root ? "border-strong" : "border-weak",
				hover: "surface-hover",
				press: "surface-press",
				hoverGroup: true,
				focusable: true,
				cursor: "pointer",
				label: name + " — " + row.directory + (root ? " — " + t("ws.root") : "") + (row.current ? " — " + t("ws.current") : ""),
				help: t("ws.open"),
				onPress: wsPrimary(row),
			},
			[
				ui.box({
					key: "hub-ws-avatar-" + id,
					w: 30,
					h: 30,
					radius: 7,
					center: true,
					shrink: false,
					fill: wsTone(name),
					border: "avatar-ring",
				}, [
					txt(wsGlyph(name), { size: 13, weight: "semibold", color: "avatar-text", noWrap: true }),
				]),
				ui.col({ key: "hub-ws-text-" + id, grow: 1, shrink: true, minW: 0, gap: 2 }, [
					ui.row({ key: "hub-ws-title-" + id, w: "full", gap: 6, align: "center", minW: 0 }, [
						!wsFilter.trim() && row.sessions.some(s => !s.parentId) ? ui.iconButton({
							key: "hub-ws-expand-" + id, icon: wsExpanded.has(id) ? "chevron-down" : "chevron-right", variant: "ghost", size: "small",
							label: t(wsExpanded.has(id) ? "ws.collapse" : "ws.expand") + " — " + name,
							onPress: () => {
								if (wsExpanded.has(id)) wsExpanded.delete(id); else wsExpanded.add(id);
								wsDialogRef.Refresh();
							},
						}) : null,
						txt(name, {
							size: 13,
							weight: "semibold",
							color: "text-strong",
							noWrap: true,
							truncate: true,
							shrink: true,
							minW: 0,
								grow: 1,
							}),
						]),
					txt(wsSummary(row.counts, false) + (row.updated ? " · " + clock(row.updated) : ""), { size: TYPE.meta, color: "text-muted", noWrap: true, truncate: true }),
					txt(middlePath(row.directory, 72), {
						size: TYPE.meta,
						mono: true,
						color: "text-weaker",
						noWrap: true,
						truncate: true,
						minW: 0,
						help: row.directory,
					}),
				]),
				ui.row({ key: "hub-ws-actions-" + id, gap: 4, align: "center", shrink: false }, [
					root
						? ui.iconButton({ key: "hub-ws-root-" + id, icon: "line-md-home", label: t("ws.root"), help: t("ws.root"), variant: "ghost", size: "small", color: "icon-weak", shrink: false })
						: null,
					row.current
						? ui.iconButton({ key: "hub-ws-here-" + id, icon: "line-md-check", label: t("ws.current"), help: t("ws.current"), variant: "ghost", size: "small", color: "icon-weak", shrink: false })
						: null,
					ui.iconButton({ key: "hub-ws-copy-" + id, icon: "line-md-clipboard", label: t("ws.copy"), help: t("ws.copy"), variant: "ghost", size: "small", color: "icon-weak", shrink: false, onPress: wsAct(() => copyPath(row.directory)) }),
					ui.iconButton({ key: "hub-ws-reveal-" + id, icon: "line-md-folder", label: t("ws.reveal"), help: t("ws.reveal"), variant: "ghost", size: "small", color: "icon-weak", shrink: false, onPress: wsAct(() => { try { system.Reveal(row.directory); } catch (_) {} }) }),
					!root ? ui.iconButton({ key: "hub-ws-delete-" + id, icon: "line-md-close", label: t("ws.delete"), help: t("ws.delete"), variant: "ghost", size: "small", color: "status-danger", shrink: false, onPress: () => wsDeleteRow(row) }) : null,
				]),
			],
		);
	}

	// A file-tree branch: the main checkout is the section root and its worktrees share one
	// left rail, each with a short stub into an indented node. The rail turns accent when
	// the active checkout is a worktree. The final child ends its line at the stub instead of
	// continuing below the last node.
	function workspaceBranch(row, i, last, line) {
		const stub = ui.box({ key: "hub-ws-branch-stub-" + i, w: 14, h: 1, fill: line, shrink: false });
		const gutter = last
			? ui.col({ key: "hub-ws-branch-gutter-" + i, w: 18, h: "full", shrink: false, align: "start", gap: 0 }, [
				ui.frame({ key: "hub-ws-branch-line-" + i, w: 18, h: "50%", border: line, borderWidth: 1, borderSides: [0, 0, 0, 1] }, []),
				stub,
			])
			: ui.frame({ key: "hub-ws-branch-gutter-" + i, w: 18, h: "full", direction: "row", align: "center", border: line, borderWidth: 1, borderSides: [0, 0, 0, 1] }, [stub]);
		return ui.row({ key: "hub-ws-branch-" + i, w: "full", gap: 0, align: "stretch", py: 7, shrink: true }, [
			gutter,
			ui.col({ key: "hub-ws-branch-node-" + i, grow: 1, minW: 0, shrink: true }, [workspaceRow(row), ...wsDetails(row)]),
		]);
	}

	function workspaceTree(rows) {
		const root = rows.find(wsIsRoot);
		if (!root) return rows.flatMap(row => [workspaceRow(row), ...wsDetails(row)]);
		const kids = rows.filter((row) => row !== root);
		if (!kids.length) return [workspaceRow(root), ...wsDetails(root)];
		const active = kids.some((row) => row.current);
		const line = active ? "accent" : "border-strong";
		return [
			workspaceRow(root),
			...wsDetails(root),
			ui.col({ key: "hub-ws-tree", w: "full", gap: 0, shrink: true }, kids.map((row, i) => workspaceBranch(row, i, i === kids.length - 1, line))),
		];
	}

	// Ask the host's own location resolver, the same check OpenDraft will make, instead of
	// trusting a session's stored projectId. It proves the directory is still there and names
	// the canonical checkout: worktrees share it, another repo with the same name does not.
	async function wsLocation(directory, serverId) {
		const path = "/api/location?location%5Bdirectory%5D=" + encodeURIComponent(directory);
		try {
			const res = await server.RequestAsync("GET", path, undefined, { server: serverId });
			if (res?.status === 404) return null;
			if (!res?.ok || !res.json?.project?.canonical) throw new Error(res?.error || "Invalid location response, HTTP " + res?.status);
			return res.json.project;
		} catch (error) {
			// 部分宿主只在错误文本中给出目录的 HTTP 状态。
			if (error?.status === 404 || /http status: 404$/.test(String(error))) return null;
			throw error;
		}
	}

	function wsPaint() {
		bar?.Refresh();
		if (wsOpen) wsDialogRef?.Refresh();
	}

	function wsScopeKey(s, directory) {
		return JSON.stringify([s?.serverId, s?.projectId, directory]);
	}

	function wsSchedule() {
		if (stopped || wsQueued) return;
		wsQueued = true;
		Promise.resolve().then(() => {
			wsQueued = false;
			if (!stopped) wsRefresh();
		});
	}

	// 只复用当前项目的目录核验结果；每次打开弹窗重新核验，不缓存会话增量。
	async function wsRefresh(force = false) {
		if (stopped) return;
		if (!force && wsReading) {
			wsDirty = true;
			return;
		}
		const generation = ++wsGeneration;
		wsReading = true;
		wsDirty = false;
		try {
			const s = sessions.Routed();
			const directory = s?.directory || composerDirectory();
			if (!s?.serverId || !directory || !conf().showWorkspace || !conf().showBar) {
				wsSnapshot = { phase: "unavailable" };
				wsScope = "";
				if (wsOpen) closeWorkspaces();
				return;
			}
			const scope = wsScopeKey(s, directory);
			if (wsOpen && (wsOpen.serverId !== s.serverId || wsOpen.directory !== directory)) closeWorkspaces();
			if (force || scope !== wsScope) wsLocations = new Map();
			wsScope = scope;
			const locations = wsLocations;
			const rows = wsCandidates({ serverId: s.serverId, directory });
			const pending = [...rows.keys()].filter(dir => !locations.has(dir));
			if (pending.length) {
				wsSnapshot = { phase: "loading" };
				wsPaint();
				// 限制首次核验的并发，避免一个窗口同时请求所有历史目录。
				const queue = pending.values();
				async function check() {
					for (const dir of queue) {
						if (stopped || generation !== wsGeneration) return;
						const project = await wsLocation(dir, s.serverId);
						if (stopped || generation !== wsGeneration) return;
						locations.set(dir, project);
					}
				}
				await Promise.all(Array.from({ length: Math.min(4, pending.length) }, check));
				if (stopped || generation !== wsGeneration || wsDirty) return;
			}
			const project = locations.get(wsNormalizedDir(directory));
			const canonical = wsNormalizedDir(project?.canonical);
			if (!canonical) throw new Error("No canonical workspace");
			const allowed = [];
			const counts = wsCounts();
			let hidden = 0;
			for (const [dir, row] of rows) {
				const location = locations.get(dir);
				if (!location) hidden++;
				if (!wsSamePath(location?.canonical, canonical)) continue;
				for (const key of Object.keys(counts)) counts[key] += row.counts[key];
				allowed.push(row);
			}
			if (!rows.has(canonical)) allowed.push({ server: s.serverId, directory: canonical, sessions: [], updated: 0, counts: wsCounts() });
			wsSnapshot = { phase: "ready", canonical, projectId: project.id, rows: allowed, counts, hidden };
			allowed.sort((a, b) => Number(wsIsRoot(b)) - Number(wsIsRoot(a)) || Number(!!b.current) - Number(!!a.current) || b.updated - a.updated);
		} catch (error) {
			if (stopped || generation !== wsGeneration) return;
			console.error("[hub] workspace status unavailable", error);
			wsSnapshot = { phase: "unavailable", error: String(error) };
		} finally {
			if (!stopped && generation === wsGeneration) {
				wsReading = false;
				if (wsDirty) wsSchedule();
				else wsPaint();
			}
		}
	}

	function wsHiddenText(n) {
		if (lang() === "zh") return "已隐藏 " + n + " 个不存在的目录";
		return n + (n === 1 ? " missing folder hidden" : " missing folders hidden");
	}

	function renderWorkspaces() {
		const state = wsOpen;
		if (!state) return null;
		if (wsSnapshot.phase !== "ready") {
			const failed = wsSnapshot.phase === "unavailable";
			return ui.frame({ key: "hub-ws-frame", w: "full", h: "full", focusReturn: "hub-bar-ws" }, [
				ui.dialogHeader({ title: t("ws.label"), closeLabel: t("ws.close") }),
				ui.col({ key: "hub-ws-state", grow: 1, gap: 10, align: "center", justify: "center" }, [
					txt(t("ws." + wsSnapshot.phase), { size: TYPE.body, color: failed ? "status-danger" : "text-muted", help: wsSnapshot.error }),
					failed ? ui.button({ key: "hub-ws-retry", text: t("ws.retry"), onPress: () => wsRefresh(true) }) : null,
				]),
			]);
		}
		const { rows: all, hidden } = wsSnapshot;
		const query = wsFilter.trim().toLowerCase();
		const matched = query ? all.filter((row) => wsMatches(row, query) || row.sessions.some(s => wsTitleMatches(s, query))) : all;
		const shown = matched.slice(0, FOLDER_LIMIT);
		const list = shown.length
			? ui.listbox({
					key: "hub-ws-list",
					w: "full",
					gap: 10,
					grow: 1,
					shrink: true,
					minH: 0,
					scrollY: true,
					clip: true,
					focusGroup: true,
					label: t("ws.label"),
					}, workspaceTree(shown))
			: ui.col({
					key: "hub-ws-empty",
					w: "full",
					grow: 1,
					minH: 0,
					align: "center",
					justify: "center",
					gap: 8,
					px: 16,
				}, [
					ui.icon("magnifying-glass", { size: 22, color: "icon-weaker" }),
					txt(t("ws.empty"), { size: TYPE.body, color: "text-muted" }),
					wsSearch
						? ui.button({
								key: "hub-ws-clear",
								text: t("ws.clear"),
								variant: "ghost",
								size: "small",
								onPress: () => {
									try {
										wsSearch.SetText("");
										wsSearch.Focus();
									} catch (_) {}
								},
							})
						: null,
				]);
		return ui.frame({ key: "hub-ws-frame", w: "full", h: "full", minH: 0, focusReturn: "hub-bar-ws" }, [
			ui.dialogHeader({
				key: "hub-ws-header",
				title: t("ws.label"),
				description: t("ws.subtitle"),
				closeLabel: t("ws.close"),
				wrapTitle: false,
				shrink: false,
			}),
			ui.divider({ key: "hub-ws-header-rule", shrink: false }),
			ui.col({ key: "hub-ws-body", w: "full", grow: 1, minH: 0, gap: 10, px: 16, pt: 12, pb: 12 }, [
				ui.col({ key: "hub-ws-summary", gap: 3, shrink: false }, [
					txt(wsName({ directory: wsSnapshot.canonical }) + " · " + t("ws.children"), { size: TYPE.meta, color: "text-muted", noWrap: true, truncate: true }),
					txt(wsSummary(wsSnapshot.counts, true), { size: TYPE.body, weight: "medium", color: "text-strong" }),
				]),
				wsSearch
					? ui.field({
							key: "hub-ws-search",
							w: "full",
							editor: wsSearch,
							icon: "magnifying-glass",
							placeholder: t("ws.search"),
							clearable: wsFilter.length > 0,
							focusDown: shown.length ? "hub-ws-list" : undefined,
							shrink: false,
							onSubmit: (event) => {
								const text = String((event && event.text) || query).trim().toLowerCase();
								const first = all.find(row => wsMatches(row, text) || row.sessions.some(s => wsTitleMatches(s, text)));
								if (!first) return;
								if (wsMatches(first, text)) wsPrimary(first)();
								else wsJump(first, wsTopSessions(first, text)[0], wsCheckSeq);
							},
						})
					: null,
				section(query ? t("ws.matches") : t("ws.section"), txt(wsCount(shown.length, all.length), {
					size: TYPE.meta,
					mono: true,
					tabular: true,
					color: "text-muted",
					noWrap: true,
				})),
				list,
				matched.length > shown.length
					? txt(moreText(matched.length - shown.length), { size: TYPE.meta, color: "text-muted", noWrap: true })
					: null,
				hidden > 0 ? txt(wsHiddenText(hidden), { size: TYPE.meta, color: "text-faint", noWrap: true }) : null,
			]),
			ui.divider({ key: "hub-ws-footer-rule", shrink: false }),
			ui.row({
				key: "hub-ws-footer",
				w: "full",
				px: 16,
				py: 10,
				gap: 8,
				align: "center",
				justify: "start",
				shrink: false,
			}, [
				txt(t("ws.hint"), { size: TYPE.meta, color: "text-faint", noWrap: true, truncate: true, minW: 0, shrink: true }),
			]),
		]);
	}

	function openFolders(s, dir) {
		if (!dialogs || !wsDialogRef) {
			copyPath(dir);
			return;
		}
		wsExpanded.clear();
		wsFilter = "";
		if (wsSearch) {
			try { wsSearch.SetText(""); } catch (_) {}
		}

		wsDeleting = false;
		wsOpen = { serverId: s.serverId, directory: dir };
		wsCheckSeq++;
		wsSnapshot = { phase: "loading" };
		try {
			dialogs.Open("hub-workspaces");
			wsRefresh(true);
			setTimeout(() => {
				if (!wsOpen) return;
				try { wsSearch?.Focus(); } catch (_) {}
			}, 0);
		} catch (_) {
			wsOpen = null;
			copyPath(dir);
		}
	}

	function workspaceChip(s, dir) {
		const { phase, counts } = wsSnapshot;
		const summary = counts ? wsSummary(counts, true) : t("ws." + phase);
		const attention = counts ? counts.errors + counts.waiting : 0;
		const badge = phase === "unavailable" ? "?" : attention ? "● " + attention : counts?.running ? String(counts.running) : "";
		return ui.row(
			{ key: "hub-bar-ws", label: wsName({ directory: dir }) + " — " + summary, help: dir + " — " + summary, gap: 4, align: "center", px: 5, py: 1, radius: 5, hover: "surface-2", press: "surface-3", onPress: () => openFolders(s, dir) },
			[
				ui.box({ key: "hub-ws-iconbox", w: 16, h: 16, center: true, shrink: false, loop: anim("blink:3:0.55") }, [
					ui.icon("workspace-pulse", { key: "hub-ws-icon", size: 14, color: "icon-base" }),
				]),
				txt(baseName(dir) || dir, {
					size: 10,
					mono: true,
					color: "text-muted",
					noWrap: true,
					truncate: true,
					maxW: 150,
					shrink: true,
					minW: 0,
					lineHeight: 14,
					help: dir,
				}),
				ui.box({ key: "hub-ws-chevronbox", w: 14, h: 16, center: true, shrink: false }, [
					ui.icon("chevron-down", { key: "hub-ws-chevron", size: 10, color: "icon-weak" }),
				]),
				badge ? txt(badge, { key: "hub-ws-badge", size: 10, color: attention ? "status-warning" : "text-muted", noWrap: true, help: summary }) : null,
			],
		);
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
		capMap(rateCache, 64);
		task.spawn(async () => {
			let value = null;
			try {
				const path = "/api/session/" + encodeURIComponent(s.id) + "/message?type=assistant&limit=5&order=desc";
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
			capMap(rateCache, 64);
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
		capMap(changeCache, 64);
		return value;
	}

	function fileLetter(status) {
		return { added: "A", modified: "M", deleted: "D", renamed: "R" }[status] || "M";
	}

	function fileColor(status) {
		return { added: "status-success", deleted: "status-danger", renamed: "status-info" }[status] || "status-warning";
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

	function harvestAssistantRow(s, m, parentHint) {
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
		const parent = m.parentID || m.parentId || parentHint;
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
		if (r.ms) bits.push(shortElapsed(r.ms));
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
		hamsterGrow(session.id);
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
		capMap(turnState, 64);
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
		];
		const folder = conf().showWorkspace ? s.directory || composerDirectory() : "";
		if (folder) {
			parts.push(workspaceChip(s, folder));
			parts.push(divider("hub-div-ws"));
		}
		parts.push(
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
		);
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
		if (hit && (hit.busy || now() - hit.at < ROUND_TTL)) return;
		const entry = hit || { at: 0, rounds: null, busy: false };
		entry.busy = true;
		roundCache.set(s.id, entry);
		capMap(roundCache, 32);
		task.spawn(async () => {
			try {
				const out = [];
				let cursor = null;
				for (let page = 0; page < 8 && out.length < 30; page++) {
					const query = cursor ? "cursor=" + encodeURIComponent(cursor) : "order=desc";
					const path = "/api/session/" + encodeURIComponent(s.id) + "/message?type=user&limit=30&" + query;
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
					cursor = res.json.cursor?.next;
					if (!cursor || !rows.length) break;
				}
				const rounds = out.slice(0, 30);
				try {
					let acursor = null;
					const seenCursors = new Set();
					// One request can span many assistant pages; stop at the oldest visible request.
					while (true) {
						const query = acursor ? "cursor=" + encodeURIComponent(acursor) : "order=desc";
						const apath = "/api/session/" + encodeURIComponent(s.id) + "/message?type=assistant&limit=30&" + query;
						const ares = await server.RequestAsync("GET", apath, undefined, s.serverId ? { server: s.serverId } : undefined);
						if (!ares || !ares.ok || !ares.json) break;
						const arows = Array.isArray(ares.json.data) ? ares.json.data : [];
						for (const m of arows) {
							// Rounds are newest-first; the newest earlier request owns an unparented reply.
							const round = rounds.find(r => r.ts && r.ts <= ((m.time && m.time.created) || 0));
							harvestAssistantRow(s, m, round && round.id);
						}
						acursor = ares.json.cursor?.next;
						const last = arows[arows.length - 1];
						const oldestReply = (last && last.time && last.time.created) || 0;
						const oldestRound = rounds.length && rounds[rounds.length - 1].ts;
						if (!acursor || !arows.length || (oldestReply && oldestRound && oldestReply <= oldestRound) || seenCursors.has(acursor)) break;
						seenCursors.add(acursor);
					}
				} catch (_) {}
				if (out.length) entry.rounds = rounds;
			} catch (_) {
			} finally {
				entry.busy = false;
				// A failed or empty fetch still consumed an attempt: without the timestamp,
				// every render would kick the same request again.
				entry.at = now();
				refreshPanel();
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
		if (!hit || !hit.rounds || now() - hit.at >= ROUND_TTL) kickRounds(s);
		if (hit && hit.rounds && hit.rounds.length) return linkRounds(s, hit.rounds);
		return roundsOf(s.id);
	}

	const workflowCache = new Map();

	async function loadWorkflow(s) {
		const messages = [];
		let cursor;
		let prompt = null;
		let todos = null;
		// shortcut: at most three recent pages per refresh; add historical paging if needed.
		for (let page = 0; page < 3; page++) {
			const query = cursor ? "cursor=" + encodeURIComponent(cursor) : "order=desc";
			const path = "/api/session/" + encodeURIComponent(s.id) + "/message?limit=20&" + query;
			const res = await server.RequestAsync("GET", path, undefined, s.serverId ? { server: s.serverId } : undefined);
			if (!res?.ok || !Array.isArray(res.json?.data)) throw new Error("Workflow messages unavailable");
			for (const message of res.json.data) {
				if (message.type === "user") {
					prompt = message;
					break;
				}
				if (message.type !== "assistant" || !Array.isArray(message.content)) continue;
				messages.push(message);
				for (const part of message.content) {
					if (!todos && part.type === "tool" && /todo/i.test(String(part.name || ""))) {
						todos = workflowTodos(part);
					}
				}
			}
			cursor = res.json.cursor?.next;
			if (prompt || !cursor || !res.json.data.length) break;
		}
		messages.sort((a, b) => (a.time?.created || 0) - (b.time?.created || 0));
		// One assistant message is one step. Parallel tool parts inside it stay together,
		// so the rail shows what the agent did, not a sorted pile of calls.
		const steps = [];
		const calls = [];
		for (const message of messages) {
			const stepCalls = [];
			for (const part of message.content) {
				if (part.type !== "tool" || typeof part.name !== "string" || !part.name.trim()) continue;
				const call = workflowCall(part, calls.length);
				calls.push(call);
				stepCalls.push(call);
			}
			if (!stepCalls.length) continue;
			steps.push({
				id: message.id || "step-" + steps.length,
				index: steps.length + 1,
				ts: message.time?.created || 0,
				status: workflowStepStatus(stepCalls),
				calls: stepCalls,
			});
		}
		return { prompt, steps, calls, todos: todos && todos.length ? todos : null };
	}

	function workflowFor(s) {
		const key = JSON.stringify([s.serverId, s.id]);
		let entry = workflowCache.get(key);
		if (!entry) {
			entry = { next: 0 };
			workflowCache.set(key, entry);
			capMap(workflowCache, 32);
		}
		if (!entry.fetching && (now() >= entry.next || entry.wasBusy !== s.busy || (now() >= entry.changedAt && entry.version !== s.messagesVersion)) && server) {
			entry.fetching = true;
			const busy = s.busy;
			entry.wasBusy = busy;
			entry.version = s.messagesVersion;
			task.spawn(async () => {
				try {
					const next = await loadWorkflow(s);
					const prior = new Map(entry.value?.steps.map((step) => [step.id, step.status]));
					for (const step of next.steps) {
						const previous = prior.get(step.id);
						const finished = step.status === "completed" || step.status === "error";
						if (finished && previous && previous !== step.status && previous !== "completed" && previous !== "error") step.pulse = "return";
						else if (finished && !prior.has(step.id) && entry.value) step.pulse = "both";
						else if (!finished && !prior.has(step.id)) step.pulse = "call";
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
					if (!stopped) refreshPanel();
				}
			});
		}
		return entry;
	}

	// Live Trace: a turn is a timeline, not a node graph. The current step is the only
	// bright object; the rest is annotation. These are the fixed measures the view composes.
	const workflowHeroHeight = 70;
	const workflowHeroErrorHeight = 92;
	const workflowTickHeight = 36;
	const workflowRecentHeight = 25;
	const workflowNoteHeight = 18;
	const workflowToggleHeight = 26;
	const workflowExpandedHeight = 360;
	const workflowMaxRecent = 3;
	const workflowMaxSteps = 8;
	const workflowCollapsedMin = 156;

	function workflowString(value) {
		return typeof value === "string" && value.trim() ? value.trim() : "";
	}

	function workflowFirstString(...values) {
		for (const value of values) {
			const text = workflowString(value);
			if (text) return text;
		}
		return "";
	}

	function workflowClip(value, max) {
		const raw = String(value || "").trim();
		if (!raw) return "";
		const text = oneLine(raw);
		if (text.length <= max) return text;
		return text.slice(0, Math.max(1, max - 1)).trimEnd() + "…";
	}

	function workflowFirstLine(value) {
		return workflowString(value).split(/\r?\n/)[0].trim();
	}

	function workflowBase(value) {
		const path = workflowString(value).replace(/\\/g, "/").replace(/\/+$/, "");
		const parts = path.split("/").filter(Boolean);
		return parts.length ? parts[parts.length - 1] : path;
	}

	function workflowDiff(input, metadata) {
		const list = metadata?.files || input?.files;
		if (!Array.isArray(list)) return null;
		let added = 0;
		let removed = 0;
		for (const item of list) {
			if (!item || typeof item !== "object") continue;
			added += Number(item.additions ?? item.added) || 0;
			removed += Number(item.deletions ?? item.removed) || 0;
		}
		return { files: list.length, added: added, removed: removed };
	}

	function workflowTodos(part) {
		const list = part.state?.input?.todos || part.state?.metadata?.todos || part.metadata?.todos;
		if (!Array.isArray(list)) return null;
		return list
			.map((item) => ({
				content: String((item && (item.content || item.title)) || "").trim(),
				status: String((item && item.status) || "pending"),
			}))
			.filter((item) => item.content)
			.slice(0, 12);
	}

	function workflowError(part) {
		const error = part.state?.error;
		if (!error) return "";
		if (typeof error === "string") return workflowClip(error, 180);
		return workflowClip(error.message || error.type || "", 180);
	}

	// Nested calls live inside an execute result. Keep only what can be shown:
	// the tool name, its semantic target, and a short error. The payload stays out.
	function workflowNestedItem(item, index) {
		const raw = item && typeof item === "object" ? item : {};
		const name = workflowFirstString(raw.tool, raw.name, raw.toolName, typeof item === "string" ? item : "");
		if (!name) return null;
		const input = raw.input && typeof raw.input === "object" ? raw.input
			: raw.arguments && typeof raw.arguments === "object" ? raw.arguments : {};
		const failure = raw.error;
		return {
			id: name + "-" + index,
			name: name,
			status: workflowFirstString(raw.status),
			primary: workflowPrimary(name, input, null),
			error: workflowClip(typeof failure === "string" ? failure : failure?.message || "", 120),
		};
	}

	function workflowNestedItems(metadata) {
		const list = metadata?.toolCalls;
		if (!Array.isArray(list)) return [];
		return list.map((item, index) => workflowNestedItem(item, index)).filter(Boolean);
	}

	// MCP tools arrive as mcp__x, x.mcp.y, mcp-x or magpie.x; compare one normalized
	// form so a new naming style only has to be taught here.
	function isMcpName(name) {
		return /^mcp__|(^|_)mcp(_|$)|magpie_/.test(String(name || "").toLowerCase().replace(/[-.]/g, "_"));
	}

	// A tool call is shown by what it was aimed at, not by its payload. Keep the tool
	// name as the secondary line; this function gives the chip its primary label.
	function workflowPrimary(name, input, metadata, nested) {
		const raw = input && typeof input === "object" ? input : {};
		const inner = nested || workflowNestedItems(metadata);
		if (inner.length) {
			const first = inner.find((item) => item.primary) || inner[0];
			const label = first?.primary || first?.name || "";
			return workflowClip(inner.length > 1 ? label + " +" + (inner.length - 1) : label, 64);
		}
		if (isMcpName(name)) {
			const tool = workflowFirstString(raw.name, raw.tool, raw.toolName, raw.method);
			if (tool) return workflowClip(tool, 64);
		}
		if (/skill/i.test(name)) {
			const skill = workflowFirstString(raw.name, raw.skill, raw.command, raw.prompt);
			if (skill) return workflowClip(skill, 64);
		}
		const file = workflowFirstString(raw.filePath, raw.path, raw.file, raw.filename, raw.file_path);
		if (file && /(read|write|edit|patch|notebook|file)/i.test(name)) return workflowClip(workflowBase(file), 64);
		const command = workflowFirstString(raw.command, raw.cmd, raw.script);
		if (command && /(bash|shell|terminal|exec|run|build|test|execute)/i.test(name)) return workflowClip(workflowFirstLine(command), 64);
		const query = workflowFirstString(raw.pattern, raw.query, raw.search, raw.glob);
		if (query && /(grep|glob|search|rg|list_files)/i.test(name)) return workflowClip(query, 64);
		const url = workflowFirstString(raw.url, raw.uri, raw.href);
		if (url && /(web|fetch|http|browser|url)/i.test(name)) {
			try {
				const parsed = new URL(url);
				return workflowClip(parsed.hostname + parsed.pathname, 64);
			} catch (_) {
				return workflowClip(url, 64);
			}
		}
		const todoList = Array.isArray(raw.todos) ? raw.todos : Array.isArray(metadata?.todos) ? metadata.todos : null;
		if (todoList && /todo/i.test(name)) return lang() === "zh" ? todoList.length + " 项待办" : todoList.length + " todos";
		const description = workflowFirstString(raw.description, raw.title, raw.label, raw.prompt);
		if (description && /(task|subagent|agent)/i.test(name)) return workflowClip(description, 64);
		const generic = workflowFirstString(raw.description, raw.title, raw.label, raw.prompt, raw.query);
		if (generic) return workflowClip(generic, 64);
		if (file) return workflowClip(workflowBase(file), 64);
		return workflowClip(name, 64);
	}

	function workflowCall(part, ordinal) {
		const name = part.name.trim();
		const input = part.state?.input;
		const metadata = part.state?.metadata || part.metadata;
		const created = part.time?.created || part.time?.ran || 0;
		const nested = workflowNestedItems(metadata);
		return {
			id: String(part.id || name + "-" + created + "-" + ordinal),
			name: name,
			status: part.state?.status || "pending",
			time: part.time || {},
			primary: workflowPrimary(name, input, metadata, nested),
			nested: nested,
			diff: workflowDiff(input, metadata),
			error: workflowError(part),
		};
	}

	function workflowStepStatus(calls) {
		if (!calls || !calls.length) return "pending";
		let status = "completed";
		for (const call of calls) {
			const state = call.status || "pending";
			if (state === "error") return "error";
			if (state === "running" || state === "streaming") status = "running";
			else if (state === "pending" && status !== "running") status = "pending";
			for (const nested of call.nested || []) {
				if (nested.error || nested.status === "error") return "error";
				if (nested.status === "running" || nested.status === "streaming") status = "running";
			}
		}
		return status;
	}

	function workflowCallMs(call) {
		const start = Number.isFinite(call.time?.ran) ? call.time.ran : call.time?.created;
		const end = call.time?.completed;
		return Number.isFinite(start) && Number.isFinite(end) && end >= start ? end - start : null;
	}

	function workflowStepStats(step, nowMs, live) {
		let start = Infinity;
		let end = 0;
		let active = false;
		for (const call of step.calls) {
			const from = Number.isFinite(call.time?.ran) ? call.time.ran : call.time?.created;
			if (Number.isFinite(from)) start = Math.min(start, from);
			if (call.status === "running" || call.status === "streaming") active = true;
			if (Number.isFinite(call.time?.completed)) end = Math.max(end, call.time.completed);
		}
		if (active && live) end = Math.max(end, nowMs);
		const ms = Number.isFinite(start) && end >= start ? end - start : null;
		return { start: Number.isFinite(start) ? start : 0, end: end, ms: ms, active: active && live };
	}

	function workflowMaxConcurrent(calls, live) {
		const events = [];
		const nowMs = now();
		for (const call of calls) {
			const start = Number.isFinite(call.time?.ran) ? call.time.ran : call.time?.created;
			const end = Number.isFinite(call.time?.completed) ? call.time.completed
				: live && (call.status === "running" || call.status === "streaming") ? nowMs : null;
			if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) continue;
			events.push([start, 1], [end, -1]);
		}
		events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
		let open = 0;
		let max = 0;
		for (const event of events) {
			open += event[1];
			max = Math.max(max, open);
		}
		return Math.max(1, max);
	}

	const workflowOpen = new Map();
	const workflowSelected = new Map();

	function workflowScope(s) {
		return JSON.stringify([s.serverId, s.id]);
	}

	// Selection is per turn: opening the next prompt starts with nothing selected.
	function workflowSelectedStep(s, turnId) {
		const key = workflowScope(s);
		const saved = workflowSelected.get(key);
		if (!saved) return "";
		if (saved.turnId !== turnId) {
			workflowSelected.delete(key);
			return "";
		}
		return saved.stepId;
	}

	function workflowToggleStep(s, turnId, stepId) {
		const key = workflowScope(s);
		const saved = workflowSelected.get(key);
		if (saved && saved.turnId === turnId && saved.stepId === stepId) workflowSelected.delete(key);
		else {
			workflowSelected.set(key, { turnId: turnId, stepId: stepId });
			capMap(workflowSelected, 32);
		}
		refreshPanel();
	}

	function workflowIsExpanded(s, promptId) {
		const key = workflowScope(s);
		const saved = workflowOpen.get(key);
		if (saved && saved !== promptId) {
			workflowOpen.delete(key);
			return false;
		}
		return saved === promptId;
	}

	function workflowToggleTurn(s, promptId) {
		const key = workflowScope(s);
		if (workflowOpen.get(key) === promptId) workflowOpen.delete(key);
		else {
			workflowOpen.set(key, promptId);
			capMap(workflowOpen, 32);
		}
		refreshPanel();
	}

	function workflowColor(status) {
		if (status === "error") return "status-danger";
		if (status === "running" || status === "streaming") return "status-warning";
		if (status === "completed") return "status-success";
		return "text-faint";
	}

	function workflowStatusLabel(status) {
		if (status === "error") return t("workflow.failed");
		if (status === "completed") return t("workflow.done");
		if (status === "streaming") return t("workflow.receiving");
		if (status === "running") return t("workflow.running");
		return t("workflow.pending");
	}

	function workflowVerb(name) {
		const n = String(name || "").toLowerCase().replace(/[-.]/g, "_");
		if (/(read|cat|file_read|notebook_read)/.test(n)) return t("verb.read");
		if (/(write|create|file_write)/.test(n)) return t("verb.write");
		if (/(edit|patch|apply)/.test(n)) return t("verb.edit");
		if (/(grep|glob|search|rg|list_files)/.test(n)) return t("verb.search");
		if (/(bash|shell|terminal|exec|run|build|test|execute)/.test(n)) return t("verb.run");
		if (/(web|fetch|http|browser|url)/.test(n)) return t("verb.fetch");
		if (/(task|subagent|agent)/.test(n)) return t("verb.agent");
		if (/(todo)/.test(n)) return t("verb.todos");
		if (/(codegraph|graph)/.test(n)) return t("verb.graph");
		if (/skill/.test(n)) return t("verb.skill");
		if (isMcpName(n)) return t("verb.mcp");
		return t("verb.tool");
	}

	function workflowStepVerbNames(names) {
		const seen = new Set(names.map((name) => workflowVerb(name)));
		return seen.size === 1 ? Array.from(seen)[0] : t("verb.tools");
	}

	function workflowStepDiff(calls) {
		let added = 0;
		let removed = 0;
		for (const call of calls) {
			if (!call.diff) continue;
			added += call.diff.added || 0;
			removed += call.diff.removed || 0;
		}
		return added || removed ? { added: added, removed: removed } : null;
	}

	function workflowStepViews(steps, s, nowMs) {
		const live = !!s.busy;
		return steps.map((step, ordinal) => {
			const status = workflowStepStatus(step.calls);
			const stats = workflowStepStats(step, nowMs, live);
			const active = live && (status === "running" || status === "streaming");
			const focus = step.calls.find((call) => call.status === "error")
				|| step.calls.find((call) => call.status === "running" || call.status === "streaming")
				|| step.calls.find((call) => call.status === "pending")
				|| step.calls[step.calls.length - 1];
			const names = [];
			const nestedLabels = [];
			for (const call of step.calls) {
				names.push(call.name);
				for (const nested of call.nested || []) {
					names.push(nested.name);
					if (nested.primary && !nestedLabels.includes(nested.primary)) nestedLabels.push(nested.primary);
				}
			}
			const toolNames = Array.from(new Set(names));
			const diff = workflowStepDiff(step.calls);
			const nestedError = step.calls.flatMap((call) => call.nested || []).map((nested) => nested.error).find(Boolean) || "";
			const error = step.calls.map((call) => call.error).find(Boolean) || nestedError;
			const index = String(ordinal + 1).padStart(2, "0");
			const verb = workflowStepVerbNames(names);
			return {
				id: String(step.id),
				status: status,
				active: active,
				index: index,
				verb: verb,
				primary: focus?.primary || t("workflow.noTools"),
				toolNames: toolNames.join(", "),
				nestedText: nestedLabels.slice(0, 3).join(" · "),
				parallel: workflowMaxConcurrent(step.calls, live),
				diffText: diff ? "+" + diff.added + " −" + diff.removed : "",
				error: error,
				meta: stats.ms === null ? "—" : shortElapsed(stats.ms),
				pulse: step.pulse,
				title: [t("workflow.step") + " " + index, verb, focus?.primary, error].filter(Boolean).join(" · "),
			};
		});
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
		}, [child]);
	}

	function workflowHero(s, step, state, width, turnId, selected) {
		const height = state.error ? workflowHeroErrorHeight : workflowHeroHeight;
		const meta = [];
		if (state.hint) meta.push(state.hint);
		if (step.toolNames) meta.push(step.toolNames);
		if (step.nestedText) meta.push(step.nestedText);
		if (step.parallel > 1) meta.push(t("workflow.parallel") + " " + step.parallel);
		if (step.diffText) meta.push(step.diffText);
		const children = [
			ui.row({ w: "full", gap: 6, align: "center" }, [
				txt(t("workflow.step") + " " + step.index, { size: 9, mono: true, tabular: true, color: "text-muted", noWrap: true }),
				txt(step.verb, { size: 10, weight: "medium", color: "text-strong", noWrap: true }),
				ui.spacer(),
				txt(state.label, { size: 9, color: state.color, noWrap: true }),
				txt(step.meta, { size: 9, mono: true, tabular: true, color: "text-muted", w: 40, textAlign: "end", noWrap: true }),
			]),
			txt(step.primary, { size: 12, weight: "medium", color: state.error ? "status-danger" : "text-chrome", truncate: true, noWrap: true, w: "full" }),
			meta.length ? txt(meta.join(" · "), { size: 9, mono: true, color: "text-muted", truncate: true, noWrap: true, w: "full" }) : null,
		];
		if (state.error) children.push(txt(state.error, { size: 9, color: "status-danger", maxLines: 2, w: "full", wrap: true }));
		if (state.active) children.push(ui.box({ w: "full", h: 2, minH: 2, shrink: false, radius: 1, fill: "surface-3", clip: true }, [
			ui.box({ w: Math.max(24, Math.round((width - 24) * 0.36)), h: 2, radius: 1, fill: state.color, loop: anim("blink:1.8:0.55") }),
		]));
		return ui.row({
			key: "hub-trace-hero",
			w: "full",
			h: height,
			minH: height,
			shrink: false,
			align: "stretch",
			fill: selected ? "surface-2" : undefined,
			outline: selected ? "border-strong" : undefined,
			outlineWidth: selected ? 1 : 0,
			radius: 6,
			clip: true,
			hover: "surface-3",
			press: "surface-3",
			onPress: () => workflowToggleStep(s, turnId, step.id),
			help: step.title,
		}, [
			ui.box({ w: 2, h: "full", shrink: false, fill: state.color }),
			ui.col({ grow: 1, minW: 0, px: 10, py: 7, gap: 2 }, children),
		]);
	}

	function workflowTicks(s, steps, selectedId, width, turnId) {
		const trace = steps;
		const stripW = Math.max(80, width - 22);
		const slot = stripW / trace.length;
		const cells = trace.map((step, index) => {
			const selected = step.id === selectedId;
			const color = workflowColor(step.status);
			return ui.col({
				key: "hub-trace-tick-" + step.id,
				w: slot,
				h: 22,
				shrink: false,
				align: "center",
				gap: 2,
				pin: { left: Math.round(index * slot), top: 0 },
				onPress: () => workflowToggleStep(s, turnId, step.id),
				help: step.title,
			}, [
				ui.box({
					w: 7, h: 7, radius: 4, shrink: false,
					fill: color,
					opacity: selected ? 1 : step.status === "pending" ? 0.35 : 0.82,
					outline: selected ? color : undefined,
					outlineWidth: selected ? 1 : 0,
				}),
				txt(step.index, { size: 9, mono: true, tabular: true, color: selected ? "text-strong" : "text-muted", noWrap: true }),
			]);
		});
		return ui.box({ key: "hub-trace-ticks", w: "full", h: workflowTickHeight, minH: workflowTickHeight, shrink: false, px: 10, clip: true }, [
			ui.box({ w: "full", h: 1, shrink: false, fill: "border-weak", pin: { left: 0, top: 3 } }),
			...cells,
		]);
	}

	function workflowRecentRow(s, step, turnId, selectedId) {
		const color = workflowColor(step.status);
		const selected = step.id === selectedId;
		const meta = step.error ? workflowClip(step.error, 28) : step.diffText || step.meta;
		return ui.row({
			key: "hub-trace-recent-" + step.id,
			w: "full",
			h: workflowRecentHeight,
			minH: workflowRecentHeight,
			shrink: false,
			gap: 6,
			align: "center",
			px: 6,
			radius: 4,
			fill: selected ? "surface-2" : undefined,
			hover: "surface-2",
			press: "surface-3",
			onPress: () => workflowToggleStep(s, turnId, step.id),
			enter: step.pulse ? anim("fade slide-up") : undefined,
			help: step.title,
		}, [
			txt(step.index, { size: 9, mono: true, tabular: true, color: selected ? "text-strong" : "text-faint", w: 18, noWrap: true }),
			ui.box({ w: 6, h: 6, radius: 3, shrink: false, fill: color, opacity: step.status === "pending" ? 0.4 : 0.86 }),
			txt(step.verb, { size: 9, color: "text-muted", noWrap: true }),
			txt(step.primary, { size: 10, color: step.error ? "status-danger" : selected ? "text-chrome" : "text-strong", truncate: true, grow: 1, shrink: true, minW: 0 }),
			txt(meta, { size: 9, mono: true, tabular: true, color: step.error ? "status-danger" : "text-muted", w: 44, textAlign: "end", noWrap: true }),
		]);
	}

	function workflowToggle(s, promptId, expanded) {
		return ui.row({
			key: "hub-trace-toggle",
			w: "full",
			h: workflowToggleHeight,
			minH: workflowToggleHeight,
			shrink: false,
			px: 10,
			gap: 6,
			align: "center",
			hover: "surface-2",
			press: "surface-3",
			onPress: () => workflowToggleTurn(s, promptId),
		}, [
			txt(expanded ? t("workflow.collapse") : t("workflow.expand"), { size: 9, color: "text-muted", noWrap: true }),
			ui.spacer(),
			txt(expanded ? "↑" : "→", { size: 9, color: "text-faint", noWrap: true }),
		]);
	}

	function workflowCollapsed(s, visible, recent, hidden, focus, state, bodyH, width, turnId, selectedId) {
		const blocks = [workflowHero(s, focus, state, width, turnId, !!selectedId && focus.id === selectedId)];
		if (visible.length > 1) blocks.push(workflowTicks(s, visible, selectedId, width, turnId));
		if (recent.length) blocks.push(ui.col({ w: "full", gap: 0 }, recent.map((step) => workflowRecentRow(s, step, turnId, selectedId))));
		if (hidden) blocks.push(ui.row({ key: "hub-trace-earlier", w: "full", h: workflowNoteHeight, minH: workflowNoteHeight, shrink: false, align: "center" }, [
			txt("+" + hidden + " " + t("workflow.earlier"), { size: 9, color: "text-muted", noWrap: true }),
		]));
		return ui.col({ key: "hub-trace-collapsed", w: "full", h: bodyH, minH: bodyH, shrink: false, px: 10, py: 6, gap: 6, clip: true }, blocks);
	}

	function workflowExpanded(s, visible, selectedId, width, turnId) {
		const innerW = Math.max(80, width - 22);
		const rowW = Math.max(48, innerW - 18);
		const gap = 2;
		let y = 0;
		let lastHeight = 34;
		const rows = [];
		const nodes = [];
		for (const step of visible) {
			const selected = step.id === selectedId;
			const height = step.error ? 42 : 34;
			const color = workflowColor(step.status);
			const meta = step.error ? [t("workflow.failed"), step.toolNames, step.nestedText, step.error].filter(Boolean).join(" · ") : [workflowStatusLabel(step.status), step.toolNames, step.nestedText, step.parallel > 1 ? t("workflow.parallel") + " " + step.parallel : "", step.diffText].filter(Boolean).join(" · ");
			rows.push(ui.row({
				key: "hub-trace-step-" + step.id,
				pin: { left: 18, top: y },
				w: rowW,
				h: height,
				minH: height,
				shrink: false,
				align: "stretch",
				gap: 0,
				fill: selected ? "surface-2" : undefined,
				radius: 4,
				clip: true,
				hover: "surface-2",
				press: "surface-3",
				onPress: () => workflowToggleStep(s, turnId, step.id),
				enter: step.pulse ? anim("fade slide-up") : undefined,
				help: step.title,
			}, [
				selected ? ui.box({ w: 2, h: "full", shrink: false, fill: color }) : null,
				ui.col({ grow: 1, minW: 0, px: 6, py: 3, gap: 1 }, [
					ui.row({ w: "full", gap: 5, align: "center" }, [
						txt(step.index, { size: 9, mono: true, tabular: true, color: selected ? "text-strong" : "text-faint", w: 18, noWrap: true }),
						txt(step.verb, { size: 10, weight: "medium", color: selected ? "text-chrome" : "text-muted", noWrap: true }),
						txt(step.primary, { size: 10, color: step.error ? "status-danger" : "text-strong", truncate: true, grow: 1, shrink: true, minW: 0 }),
						txt(step.meta, { size: 9, mono: true, tabular: true, color: "text-muted", w: 38, textAlign: "end", noWrap: true }),
					]),
					txt(meta, { size: 9, mono: true, color: step.error ? "status-danger" : "text-muted", truncate: true, noWrap: true, w: "full" }),
				]),
			]));
			nodes.push(ui.box({
				key: "hub-trace-node-" + step.id,
				pin: { left: selected ? 3 : 4, top: y + 4 },
				w: selected ? 9 : 7,
				h: selected ? 9 : 7,
				radius: 5,
				shrink: false,
				fill: color,
				opacity: selected ? 1 : 0.72,
				outline: selected ? color : undefined,
				outlineWidth: selected ? 1 : 0,
			}));
			lastHeight = height;
			y += height + gap;
		}
		const contentH = Math.max(1, y - gap);
		const lastY = y - gap - lastHeight;
		const spine = ui.box({ key: "hub-trace-spine", w: 1, h: Math.max(1, lastY), shrink: false, fill: "border-weak", pin: { left: 7, top: 8 } });
		const viewH = workflowExpandedHeight - 1 - workflowToggleHeight - 12;
		return ui.col({
			key: "hub-trace-expanded-scroll",
			w: "full",
			grow: 1,
			shrink: true,
			minH: 0,
			scrollY: contentH > viewH,
			stickBottom: true,
			clip: true,
			px: 10,
			pt: 6,
			pb: 6,
		}, [
			ui.box({ key: "hub-trace-expanded-content", w: "full", h: contentH, minH: contentH, shrink: false, clip: true }, [spine, ...nodes, ...rows]),
		]);
	}

	function workflowHeader(s, steps, calls) {
		const count = steps.length ? steps.length + " " + t("workflow.steps") + " · " + calls.length + " " + t("workflow.calls") : null;
		const timing = s.busy ? (turnTiming(s)?.text || t("turn.this")) : s.updated ? t("turn.last") + " · " + agoText(now() - s.updated) : null;
		const right = count || timing ? ui.row({ gap: 8, align: "center" }, [
			count ? txt(count, { size: 9, mono: true, tabular: true, color: "text-muted", noWrap: true }) : null,
			timing ? txt(timing, { size: 9, mono: true, tabular: true, color: "text-muted", noWrap: true }) : null,
		]) : null;
		return section(t("workflow.title"), right);
	}

	function renderWorkflow(s, width) {
		const entry = workflowFor(s);
		const steps = entry.value?.steps || [];
		const calls = entry.value?.calls || [];
		const title = workflowHeader(s, steps, calls);
		if (entry.error || !entry.value || !steps.length) {
			const message = entry.error ? t("workflow.unavailable") : entry.value ? t("workflow.noTools") : t("workflow.loading");
			return ui.col({ w: "full", gap: 6 }, [title, workflowFrame(s, workflowCollapsedMin, ui.col({ w: "full", h: "full", align: "center", justify: "center" }, [
				txt(message, { size: 11, color: "text-muted" }),
			]))]);
		}
		const nowMs = now();
		const views = workflowStepViews(steps, s, nowMs);
		const visible = views.slice(-workflowMaxSteps);
		const hidden = views.length - visible.length;
		const prompt = entry.value.prompt;
		const promptId = String(prompt?.id || visible[0]?.id || "turn");
		const current = visible.filter((step) => step.active).pop() || visible[visible.length - 1];
		const selectedId = workflowSelectedStep(s, promptId);
		const selected = visible.find((step) => step.id === selectedId) || null;
		const focus = selected || current;
		const recent = visible.filter((step) => step.id !== focus.id).slice(-workflowMaxRecent).reverse();
		const waiting = s.status === "waiting-permission" || s.status === "waiting-question";
		const turnError = s.status === "error";
		const lastError = views.filter((step) => step.error).pop()?.error || "";
		let state;
		if (waiting) {
			// A turn blocked on permission must stay visible even while a step is selected.
			state = { color: "status-warning", label: t("status." + s.status), active: false, hint: s.status === "waiting-question" ? t("workflow.waitQuestion") : t("workflow.waitPermission"), error: "" };
		} else if (turnError || current.status === "error") {
			state = { color: "status-danger", label: t("workflow.failed"), active: false, hint: "", error: current.error || lastError || t("workflow.turnFailed") };
		} else if (selected) {
			// Inspecting an older step: the hero follows the selected step, not the live tail.
			state = {
				color: workflowColor(focus.status),
				label: workflowStatusLabel(focus.status),
				active: !!focus.active && !!s.busy,
				hint: "",
				error: focus.error || "",
			};
		} else if (s.busy) {
			state = { color: "status-warning", label: t("workflow.running"), active: !!current.active, hint: "", error: "" };
		} else {
			state = { color: workflowColor(current.status), label: workflowStatusLabel(current.status), active: false, hint: "", error: current.error || "" };
		}
		const heroH = state.error ? workflowHeroErrorHeight : workflowHeroHeight;
		const tickH = visible.length > 1 ? workflowTickHeight : 0;
		const recentH = recent.length * workflowRecentHeight;
		const noteH = hidden ? workflowNoteHeight : 0;
		const blocks = 1 + (tickH ? 1 : 0) + (recentH ? 1 : 0) + (noteH ? 1 : 0);
		const bodyH = 12 + heroH + tickH + recentH + noteH + (blocks - 1) * 6;
		const collapsedH = Math.max(workflowCollapsedMin, bodyH + 1 + workflowToggleHeight);
		const expanded = workflowIsExpanded(s, promptId);
		const body = expanded
			? workflowExpanded(s, views, selected ? selected.id : "", width, promptId)
			: workflowCollapsed(s, visible, recent, hidden, focus, state, bodyH, width, promptId, selected ? selected.id : "");
		const ruleBottom = ui.box({ key: "hub-trace-toggle-rule", w: "full", h: 1, minH: 1, shrink: false, fill: "border-weak" });
		const frame = workflowFrame(s, expanded ? workflowExpandedHeight : collapsedH, ui.col({ w: "full", h: "full", gap: 0, clip: true }, [
			body,
			ruleBottom,
			workflowToggle(s, promptId, expanded),
		]));
		return ui.col({ w: "full", gap: 6 }, [title, frame]);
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
		const rows = todos.map((item, index) =>
			ui.row({ key: "hub-todo-" + index, w: "full", gap: 6, align: "center" }, [
				ui.box({ w: 7, h: 7, radius: 2, shrink: false, fill: item.status === "completed" ? "status-success" : item.status === "in_progress" ? "status-warning" : "surface-3" }),
				txt(item.content, { size: TYPE.body, color: item.status === "completed" ? "text-faint" : "text-muted", truncate: true, grow: 1, shrink: true, minW: 0 }),
				item.status === "in_progress" ? txt("›", { size: TYPE.meta, color: "status-warning", noWrap: true }) : null,
			]),
		);
		return ui.col({ key: "hub-todos", w: "full", gap: 6, shrink: false, enter: anim("fade slide-up"), exit: anim("fade"), layout: layoutOn() }, [
			section(t("todos.title"), txt(done + "/" + todos.length, { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true })),
			ui.box({ key: "hub-todo-progress", w: "full", h: 2, minH: 2, radius: 1, fill: "surface-3", clip: true }, [
				done > 0 ? ui.box({ key: "hub-todo-progress-fill", w: Math.max(1, filled), h: 2, fill: "status-success", pin: { left: 0, top: 0 } }) : null,
			]),
			scrollBody("hub-todos-scroll", rows, { gap: 5, maxH: 132 }),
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
		return ui.col({ key: "hub-changes", w: "full", gap: 6, shrink: false, enter: anim("fade slide-up"), exit: anim("fade"), layout: layoutOn() }, [
			head,
			scrollBody("hub-changes-scroll", rows, { maxH: 136 }),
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
					refreshPanel();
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

	const roundSeen = new Map();

	// Mark only the round that arrived since the last render: the directory animates on a
	// new prompt, never on the five-second refresh.
	function freshRound(s, rounds) {
		const key = String(s.serverId || "") + "/" + s.id;
		const head = rounds.length ? rounds[0].id : null;
		const prior = roundSeen.get(key);
		if (!prior || prior !== head) {
			roundSeen.set(key, head);
			capMap(roundSeen, 64);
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
		return ui.col({ w: "full", gap: 6 }, [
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

	const hamsterTerrain = [
		"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
		"aaaaaaaaaafaaaaaaaaaaaaaaafaaaaaaaaaaaaaaaaaaaaa",
		"aaaaaaaaaaaaaaaaaalaaaaaaaaaaaafaaaaalllaaaaaaaa",
		"aaaaaaaaaafaaaaaaaaaaaaaaacaaaaaaaaalllllaaaaaaa",
		"aaaaaaaaaaaaaaaaaaaaaaaafaaaaaaaaaaallmllaaafaaa",
		"aaaaafffaaaaaaaaaaaaaaaaaaaaaaaaaaaaalllaaaaaaaa",
		"cccccccccccccccccccccccccccccccccccccccccccccccc",
		"ccccccccccccjjjccccccccccccccccccccccccccccccccc",
		"cccccccccccccccccccccccccccccccccccccccccccccccc",
		"cccccccccccccccccccccccccccccccccccccccccccccccc",
		"cccccccccccccccccccccccccccccccccccccccccccccccc",
		"ccccccccccccccccjjcccccccccccccccccccccccccccccc",
		"ccccccccccccjjjcccccciciiccccciicccccccccccccccc",
		"iiiiiiiijjjjiiiiiiiijjjjjjjjiiiiiiiiiiiiiiiijjjj",
		"jjjjiiiiiiiiiiiiiiiiiiiiiiiijjjjiiiiiiiijjjjiiii",
		"iiiiiiiiiiiiivvgviiiiiiiiiiiiiiijiiiijjjiiiiiiii",
		"iiiiiiiiigggvggviiiiiigvgiiiiiiiiiiiiixxgiiiiiii",
		"iiiiiiiigggvgggvgiiiivggvggiiiiiiiiiigxgvgigvggi",
		"vvgggggvvgggggggggggggggggggggggggggvvggggggvggg",
		"vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
		"tntonttttnnontnnotntttttttnnttttootntttttttnnttt",
		"ttttntttttttnntttttttntttttttnntttttttntttttttnn",
		"uuuuuuoonuuuuuunnuuuuuuunouuuuunnouuuuuuuoonuuuu",
		"uoouuuuuuuouuuuuuuoouuuuuuuouuuuuuuoouuuuuuuouuu",
	];
	// Sprites are drawn on the habitat's own grid: one character is one fine pixel, so the pet
	// and the grass share a pixel size instead of the pet reading as a sticker.
	const SPRITE = 40;
	const hamsterFrames = { running: 8, waiting: 6, sleeping: 8, eating: 6 };

	function spriteGrid() {
		const rows = [];
		for (let y = 0; y < SPRITE; y++) rows.push(new Array(SPRITE).fill("."));
		return rows;
	}
	// An impatient hop: the whole sprite moves up, so the feet leave the ground for a frame.
	function lift(grid, by) {
		for (let y = 0; y + by < grid.length; y++) grid[y] = grid[y + by];
		for (let y = grid.length - by; y < grid.length; y++) grid[y] = new Array(SPRITE).fill(".");
		return grid;
	}

	function plot(grid, x, y, color) {
		const xi = Math.round(x);
		const yi = Math.round(y);
		if (yi >= 0 && yi < SPRITE && xi >= 0 && xi < SPRITE) grid[yi][xi] = color;
	}

	function disc(grid, cx, cy, rx, ry, color) {
		for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
			for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
				const dx = (x - cx) / rx;
				const dy = (y - cy) / ry;
				if (dx * dx + dy * dy <= 1) plot(grid, x, y, color);
			}
		}
	}

	function stroke(grid, x0, y0, x1, y1, color) {
		const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
		for (let i = 0; i <= steps; i++) plot(grid, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, color);
	}

	// One part per layer, outlined on its own, so a head still reads against the body under it.
	function layer(grid, draw, edge, tone) {
		const part = spriteGrid();
		draw(part);
		if (tone) shade(part);
		if (edge) {
			const ring = [];
			const filled = (y, x) => y >= 0 && y < SPRITE && x >= 0 && x < SPRITE && part[y][x] !== ".";
			for (let y = 0; y < SPRITE; y++) {
				for (let x = 0; x < SPRITE; x++) {
					if (part[y][x] === "." && (filled(y - 1, x) || filled(y + 1, x) || filled(y, x - 1) || filled(y, x + 1))) ring.push([x, y]);
				}
			}
			for (const [x, y] of ring) part[y][x] = edge;
		}
		for (let y = 0; y < SPRITE; y++) {
			for (let x = 0; x < SPRITE; x++) if (part[y][x] !== ".") grid[y][x] = part[y][x];
		}
	}

	// Form shading: fur catches the light on its upper left and falls into shadow on its lower
	// right, which is what turns a flat disc into a body. Only the mid fur tone moves, so the
	// belly, the ears and the paws keep their own colours.
	function shade(part) {
		const filled = (y, x) => y >= 0 && y < SPRITE && x >= 0 && x < SPRITE && part[y][x] !== ".";
		const lit = [];
		const dark = [];
		for (let y = 0; y < SPRITE; y++) {
			for (let x = 0; x < SPRITE; x++) {
				if (part[y][x] !== "h") continue;
				if (!filled(y - 1, x) || !filled(y, x - 1)) lit.push([x, y]);
				else if (!filled(y + 1, x) || !filled(y, x + 1)) dark.push([x, y]);
			}
		}
		for (const [x, y] of lit) part[y][x] = "H";
		for (const [x, y] of dark) part[y][x] = "b";
	}

	function hamsterFace(grid, cx, cy, blink) {
		if (blink) {
			for (const dx of [-4, -3, -2, 2, 3, 4]) plot(grid, cx + dx, cy, "b");
		} else {
			for (const dx of [-4, 3]) {
				plot(grid, cx + dx, cy - 1, "W");
				plot(grid, cx + dx + 1, cy - 1, "d");
				plot(grid, cx + dx, cy, "d");
				plot(grid, cx + dx + 1, cy, "d");
			}
		}
		plot(grid, cx - 1, cy + 2, "P");
		plot(grid, cx, cy + 2, "P");
		plot(grid, cx, cy + 3, "d");
	}

	// Sitting upright, facing the viewer: the pose behind waiting and eating. The whole animal
	// is one silhouette, so the head grows out of the body instead of sitting on it.
	function hamsterUpright(grid, base, opts) {
		const cx = 20;
		const cheek = opts.chew ? 2.9 : 2.3;
		layer(grid, (part) => {
			disc(part, cx, base - 9, 8, 8.5, "h");
			disc(part, cx, base - 20, 7.4, 6.4, "h");
			disc(part, cx - 5, base - 25, 2.6, 3, "b");
			disc(part, cx + 5, base - 25, 2.6, 3, "b");
			disc(part, cx - 5, base - 1, 2.6, 1.5, "b");
			disc(part, cx + 5, base - 1, 2.6, 1.5, "b");
		}, "d", true);
		disc(grid, cx, base - 6, 5.2, 5.5, "e");
		disc(grid, cx - 5, base - 25, 1.2, 1.6, "p");
		disc(grid, cx + 5, base - 25, 1.2, 1.6, "p");
		disc(grid, cx, base - 23, 3.4, 1.5, "H");
		disc(grid, cx - 4, base - 18, 3, cheek, "e");
		disc(grid, cx + 4, base - 18, 3, cheek, "e");
		disc(grid, cx, base - 17, 2.4, 1.7, "e");
		hamsterFace(grid, cx, base - 20, opts.blink);
		for (const dx of opts.hold ? [-3, 3] : [-4, 4]) {
			plot(grid, cx + dx, base - 12, "p");
			plot(grid, cx + dx, base - 11, "p");
		}
	}

	function hamsterBubble(grid, x, y) {
		layer(grid, (part) => {
			disc(part, x, y, 4.2, 4.8, "e");
			plot(part, x - 3, y + 5, "e");
			plot(part, x - 4, y + 6, "e");
		}, "d");
		for (let i = 0; i < 3; i++) plot(grid, x, y - 2 + i, "d");
		plot(grid, x, y + 2, "d");
	}

	function hamsterEating(grid, base, frame) {
		hamsterUpright(grid, base, { hold: true, chew: frame % 2 === 1 });
		layer(grid, (part) => {
			disc(part, 20, base - 13, 2.2, 1.8, "s");
			plot(part, 20, base - 14, "x");
		}, "d");
		if (frame % 6 >= 3) {
			plot(grid, 16, base - 8, "s");
			plot(grid, 25, base - 6, "e");
		}
	}

	function hamsterSleeping(grid, base, frame) {
		const breath = frame % 4 < 2 ? 0 : 1;
		layer(grid, (part) => {
			disc(part, 21, base - 6 - breath, 13, 6 + breath, "h");
			disc(part, 11, base - 8 - breath, 6, 5.4, "h");
			disc(part, 8, base - 13 - breath, 2.4, 2.8, "b");
			disc(part, 34, base - 3, 1.4, 1.5, "p");
			disc(part, 14, base - 1, 2.4, 1.4, "b");
			disc(part, 27, base - 1, 2.4, 1.4, "b");
		}, "d", true);
		disc(grid, 22, base - 11 - breath, 9, 2.2, "b");
		disc(grid, 24, base - 3, 8, 2.4, "e");
		disc(grid, 8, base - 13 - breath, 1.1, 1.4, "p");
		disc(grid, 9, base - 6 - breath, 2.6, 2, "e");
		for (const dx of [-1, 0, 1]) plot(grid, 9 + dx, base - 9 - breath, "b");
		plot(grid, 5, base - 7 - breath, "P");
		// Three z's, each drifting up and out in turn.
		const spots = [[29, base - 17], [32, base - 23], [35, base - 29]];
		for (let i = 0; i < spots.length; i++) {
			if ((frame + i * 2) % 8 > 4) continue;
			const [x, y] = spots[i];
			for (let k = 0; k < 3; k++) {
				plot(grid, x + k, y, "l");
				plot(grid, x + k, y + 3, "l");
			}
			plot(grid, x + 2, y + 1, "l");
			plot(grid, x + 1, y + 2, "l");
		}
	}

	function hamsterRunning(grid, frame) {
		const cx = 20;
		const cy = 19;
		const r = 18;
		const feet = cy + r - 3;
		const lift = frame % 4 < 2 ? 0 : -1;
		layer(grid, (part) => {
			for (let y = cy - r; y <= cy + r; y++) {
				for (let x = cx - r; x <= cx + r; x++) {
					const d = Math.hypot(x - cx, y - cy);
					if (d <= r && d > r - 2.3) plot(part, x, y, d > r - 1.1 ? "t" : "u");
				}
			}
			const turn = (frame / hamsterFrames.running) * Math.PI * 2;
			for (let k = 0; k < 3; k++) {
				const a = turn + (k * Math.PI * 2) / 3;
				stroke(part, cx, cy, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), "r");
			}
			disc(part, cx, cy, 1.8, 1.8, "n");
			stroke(part, cx, cy + 2, cx, 38, "r");
			for (let x = 11; x <= 29; x++) {
				plot(part, x, 38, "u");
				plot(part, x, 39, "t");
			}
		});
		// The far pair of legs runs behind the body, the near pair in front of it.
		layer(grid, (part) => {
			for (const k of [1, 3]) {
				const up = (frame + k) % 4 < 2 ? -1 : 0;
				disc(part, cx - 8 + k * 4, feet - 1 + up, 1.3, 1.6, "n");
			}
		}, "d");
		layer(grid, (part) => {
			for (const k of [0, 2]) {
				const up = (frame + k) % 4 < 2 ? -1 : 0;
				disc(part, cx - 8 + k * 4, feet - 1 + up, 1.4, 1.7, "b");
			}
			disc(part, cx - 2, feet - 6 + lift, 7.5, 5, "h");
			disc(part, cx + 6, feet - 8 + lift, 5, 4.6, "h");
			disc(part, cx + 4, feet - 13 + lift, 2.1, 2.4, "b");
			disc(part, cx - 10, feet - 6 + lift, 1.2, 1.2, "p");
		}, "d", true);
		disc(grid, cx - 2, feet - 9 + lift, 5, 2.2, "b");
		disc(grid, cx, feet - 3 + lift, 4.4, 2, "e");
		disc(grid, cx + 4, feet - 13 + lift, 1, 1.3, "p");
		disc(grid, cx + 9, feet - 7 + lift, 2.4, 1.9, "e");
		plot(grid, cx + 7, feet - 11 + lift, "W");
		plot(grid, cx + 8, feet - 11 + lift, "d");
		plot(grid, cx + 7, feet - 10 + lift, "d");
		plot(grid, cx + 8, feet - 10 + lift, "d");
		plot(grid, cx + 11, feet - 8 + lift, "P");
	}

	function hamsterSprite(pose, frame) {
		const grid = spriteGrid();
		if (pose === "running") hamsterRunning(grid, frame);
		else if (pose === "sleeping") hamsterSleeping(grid, 39, frame);
		else if (pose === "eating") hamsterEating(grid, 39, frame);
		else {
			hamsterUpright(grid, 39, { blink: frame === 4 });
			hamsterBubble(grid, 30, 9 - (frame % 3));
			if (frame === 1 || frame === 4) lift(grid, 1);
		}
		return grid;
	}
	const hamsterPalette = {
		"a": "#243851",
		"c": "#314960",
		"i": "#49666A",
		"j": "#5B7875",
		"l": "#EFCE86",
		"m": "#D8AA69",
		"f": "#6A8293",
		"k": "#2D5546",
		"q": "#3A6850",
		"r": "#65473C",
		"g": "#75A849",
		"v": "#486C3A",
		"t": "#775140",
		"u": "#634338",
		"o": "#A47156",
		"n": "#4D3A37",
		"x": "#F0B46A",
		"b": "#BA6E43",
		"h": "#D99053",
		"e": "#FFE1A4",
		"d": "#482E29",
		"p": "#E49782",
		"s": "#9C682D",
		"w": "#916D4F",
		"W": "#FFFFFF",
		"P": "#B9584B",
		"F": "#E6F58A",
		"R": "#8FA9BE"
	};
	// A second shade breaks up broad surfaces without adding noise to the sky or the face.
	Object.assign(hamsterPalette, { G: "#82AD52", V: "#527741", T: "#82604A", U: "#6E4C3E", I: "#506A69", H: "#E29D60" });
	const hamsterGround = 8 + 18 * 2;
	const hamsterLandscape = [
		...Array(8).fill(hamsterTerrain[0]),
		...hamsterTerrain.flatMap((row) => [row, row]),
		...Array(8).fill(hamsterTerrain[22]),
	].map((row, y) => [...row].map((color, x) => [color, color].map((pixel, half) => {
		const accent = "gvtui".includes(pixel) && hamsterPalette[pixel.toUpperCase()];
		return accent && (x * 37 + y * 23 + half * 11 + x * y) % 31 < 3 ? pixel.toUpperCase() : pixel;
	}).join("")).join(""));

	let hamsterBite = null;
	let hamsterAnimation = null;
	const hamsterInterval = { running: 0.08, waiting: 0.22, sleeping: 0.45, eating: 0.12 };

	// Daylight only recolours the habitat: the pet, the wheel and the soil read the same at noon.
	const hamsterDay = Object.assign({}, hamsterPalette, {
		a: "#5FA8DC",
		c: "#86C4EA",
		f: "#FFFFFF",
		l: "#FFE066",
		m: "#FFF4B8",
		i: "#6E9E92",
		j: "#86B3A2",
		k: "#3B7A4B",
		q: "#4E9260",
		g: "#8CCB52",
		v: "#5F9A3E",
		G: "#9AD660",
		V: "#6BAA48",
		I: "#7FB0A2",
	});
	// Clear the night sky before placing the sun across the full panel.
	const hamsterLandscapeDay = hamsterLandscape.map((row, y) => {
		const terrain = y < 8 ? 0 : y < 8 + hamsterTerrain.length * 2 ? Math.floor((y - 8) / 2) : 22;
		if (terrain === 7) return row.replace(/j/g, "f");
		if (terrain < 1 || terrain > 5) return row;
		return row.replace(/[fclm]/g, "a");
	});

	const SCENE_COLS = hamsterLandscape[0].length;
	const SCENE_ROWS = hamsterLandscape.length;
	// Four surface pixels per fine pixel is two device pixels per point: an integer ratio on
	// Retina, a clean halving elsewhere, never the blur of a fractional stretch.
	const SURFACE_PX = 4;

	function hamsterInkOf(palette) {
		const little = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
		const ink = {};
		for (const key of Object.keys(palette)) {
			const n = parseInt(palette[key].slice(1), 16);
			const r = (n >> 16) & 255;
			const g = (n >> 8) & 255;
			const b = n & 255;
			ink[key] = (little ? ((255 << 24) | (b << 16) | (g << 8) | r) : ((r << 24) | (g << 16) | (b << 8) | 255)) >>> 0;
		}
		return ink;
	}

	const hamsterInks = { night: hamsterInkOf(hamsterPalette), day: hamsterInkOf(hamsterDay) };
	let hamsterMode = null;
	let hamsterInk = hamsterInks.night;
	let hamsterHex = hamsterPalette;
	let hamsterScene = hamsterLandscape;

	const hamsterScenes = new Map();
	const HAMSTER_SCENES = 4;

	let sunStep = -1;
	function hamsterSync() {
		const date = new Date(now());
		const minutes = date.getHours() * 60 + date.getMinutes() - 360;
		const step = minutes >= 0 && minutes < 720 ? Math.floor(minutes / 10) : -1;
		const mode = step < 0 ? "night" : "day";
		if (mode === hamsterMode && step === sunStep) return false;
		sunStep = step;
		hamsterMode = mode;
		hamsterInk = hamsterInks[mode];
		hamsterHex = mode === "day" ? hamsterDay : hamsterPalette;
		hamsterScene = mode === "day" ? hamsterLandscapeDay : hamsterLandscape;
		for (const scene of hamsterScenes.values()) {
			scene.tick = null;
			scene.key = null;
		}
		// The panel memo was built with the old colours: ask for a rebuild so the box fallback,
		// which paints from the palette rather than from a surface, follows the hour too.
		refreshPanel();
		return true;
	}

	// PanelState answers "closed" | "listed" | "selected" | "visible": only the first two keep the
	// loop from running. A host that cannot answer is trusted, because a panel that draws the
	// habitat is a panel that shows it.
	function hamsterVisible(sessionId) {
		try {
			const state = layout.PanelState("hub", sessionId);
			return state === "visible" || state === "selected";
		} catch (_) {
			return true;
		}
	}

	function hamsterPose(sessionId, status) {
		const waiting = status === "waiting-permission" || status === "waiting-question";
		return hamsterBite?.sessionId === sessionId ? "eating" : waiting ? "waiting" : status === "busy" ? "running" : "sleeping";
	}

	const hamsterSprites = new Map();

	// One sprite per pose and frame, built once and kept: a tick costs a map lookup.
	function hamsterArt(pose, frame) {
		const key = pose + ":" + frame;
		let art = hamsterSprites.get(key);
		if (!art) {
			art = {
				rows: hamsterSprite(pose, frame).map((row) => row.join("")),
				left: 46 - SPRITE / 2,
			};
			hamsterSprites.set(key, art);
		}
		return art;
	}

	// Stable per-session randomness. Keep the middle clear for the wheel.
	function habitatLayout(sessionId, cols) {
		let seed = 2166136261;
		for (const ch of sessionId) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
		function pick(min, max) {
			seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
			return min + Math.floor(seed / 4294967296 * (max - min + 1));
		}
		const trees = [], clouds = [];
		const wing = Math.floor((cols - 48) / 2);
		for (const side of [0, 1]) {
			const count = pick(Math.ceil(wing / 42), Math.floor(wing / 20));
			const gap = wing / count;
			for (let i = 0; i < count; i++) {
				const x = Math.floor(i * gap) + pick(9, Math.floor(gap) - 9);
				trees.push({ x: side ? cols - 1 - x : x, height: pick(13, 23), radius: pick(4, 7),
					pine: pick(0, 2) === 0, phase: pick(0, 15) });
			}
		}
		const count = pick(Math.ceil(cols / 80), Math.floor(cols / 36));
		for (let i = 0; i < count; i++) {
			clouds.push({ x: Math.floor(i * cols / count) + pick(0, 12), y: pick(11, 19),
				width: pick(14, 28), height: pick(3, 6), peak: pick(4, 10), speed: pick(1, 3) });
		}
		return { trees, clouds };
	}

	function windTick() {
		return motionLevel() === "full" ? Math.floor(now() / 400) : 0;
	}

	function habitatRows(layout, cols, left, tick) {
		const rows = hamsterScene.map((row, y) => habitatRow(row, y, cols, left));
		function span(y, x, text) {
			const row = rows[y];
			rows[y] = row.slice(0, x) + text + row.slice(x + text.length);
		}
		for (const cloud of layout.clouds) {
			const x = (cloud.x + Math.floor(tick * cloud.speed / 4)) % cols;
			for (let dy = 0; dy < cloud.height; dy++) {
				const y = cloud.y + dy;
				for (let i = 0; i < cloud.width; i++) {
					const dx = (x + i) % cols;
					const rise = Math.max(cloud.height - Math.floor(Math.abs(i - cloud.peak) / 2),
						cloud.height - 2 - Math.floor(Math.abs(i - cloud.width * 0.72) / 3), 1);
					if (dy + rise >= cloud.height && !"lm".includes(rows[y][dx])) span(y, dx, "f");
				}
			}
		}
		for (const tree of layout.trees) {
			const top = hamsterGround - tree.height;
			const depth = tree.height - 5;
			const wind = Math.sin(tick * 0.52 + tree.phase);
			for (let dy = 0; dy < depth; dy++) {
				const t = dy / depth;
				const radius = Math.round(tree.radius * (tree.pine ? 0.14 + t * 0.65 + (dy % 4) / 13 : Math.sqrt(4 * t * (1 - t))));
				const x = tree.x + Math.round(wind * (1 - t) * 1.6);
				span(top + dy, x - radius, "q".repeat(Math.ceil(radius / 2)) + "k".repeat(1 + radius + Math.floor(radius / 2)));
			}
			for (let y = hamsterGround - 5; y < hamsterGround; y++) span(y, tree.x - 1, "rr");
		}
		return rows;
	}

	function habitatRow(row, y, cols, left) {
		const tile = hamsterScene[y].slice(0, 24);
		const right = cols - SCENE_COLS - left;
		const west = [...tile].reverse().join("").repeat(Math.ceil(left / tile.length));
		let line = west.slice(west.length - left) + row + tile.repeat(Math.ceil(right / tile.length)).slice(0, right);
		if (sunStep < 0) return line;
		const progress = sunStep / 72;
		const top = 12 - Math.round(10 * Math.sin(Math.PI * progress));
		const dy = y - top;
		if (dy < 0 || dy >= 8) return line;
		const inset = dy < 2 || dy >= 6 ? 2 : 0;
		const x = 4 + Math.round((cols - 18) * progress) + inset;
		const sun = inset ? "llllll" : dy < 4 ? "llllllllll" : "llllmmllll";
		return line.slice(0, x) + sun + line.slice(x + sun.length);
	}

	function hamsterBackground(scene, tick) {
		const { cols, left, width, background: out } = scene;
		const rows = habitatRows(scene.layout, cols, left, tick);
		const line = new Uint32Array(width);
		for (let y = 0; y < SCENE_ROWS; y++) {
			const row = rows[y];
			for (let x = 0; x < cols; x++) {
				const color = hamsterInk[row[x]];
				for (let k = 0; k < SURFACE_PX; k++) line[x * SURFACE_PX + k] = color;
			}
			for (let k = 0; k < SURFACE_PX; k++) out.set(line, (y * SURFACE_PX + k) * width);
		}
		scene.tick = tick;
	}

	function hamsterPaint(target, width, rows, left, top) {
		for (let y = 0; y < rows.length; y++) {
			const line = rows[y];
			for (let x = 0; x < line.length; x++) {
				const color = hamsterInk[line[x]];
				if (line[x] === "." || color === undefined) continue;
				const at = (top + y) * SURFACE_PX * width + (left + x) * SURFACE_PX;
				for (let dy = 0; dy < SURFACE_PX; dy++) {
					const row = at + dy * width;
					for (let dx = 0; dx < SURFACE_PX; dx++) target[row + dx] = color;
				}
			}
		}
	}

	// One surface per session, so two panels never fight over the same texture. The oldest
	// scene goes when a fifth session asks for one.
	function hamsterSceneFor(sessionId, avail) {
		hamsterSync();
		if (!images || typeof images.CreateSurface !== "function" || typeof images.UpdateRgba !== "function") return null;
		const cols = Math.max(SCENE_COLS, Math.floor(avail / 2));
		const width = cols * SURFACE_PX;
		const height = SCENE_ROWS * SURFACE_PX;
		let scene = hamsterScenes.get(sessionId);
		if (scene && (scene.width !== width || scene.height !== height)) {
			try { images.Release(scene.id); } catch (_) {}
			hamsterScenes.delete(sessionId);
			scene = null;
		}
		if (!scene) {
			const id = images.CreateSurface(width, height);
			if (!id) return null;
			const left = Math.floor((cols - SCENE_COLS) / 2);
			const pixels = new Uint32Array(width * height);
			scene = {
				id: id,
				width: width,
				height: height,
				cols: cols,
				left: left,
				layout: habitatLayout(sessionId, cols),
				background: new Uint32Array(pixels.length),
				pixels: pixels,
				bytes: new Uint8Array(pixels.buffer),
				key: null,
			};
		} else {
			hamsterScenes.delete(sessionId);
		}
		hamsterScenes.set(sessionId, scene);
		while (hamsterScenes.size > HAMSTER_SCENES) {
			const oldest = hamsterScenes.keys().next().value;
			try { images.Release(hamsterScenes.get(oldest).id); } catch (_) {}
			hamsterScenes.delete(oldest);
		}
		return scene;
	}

	// Stars in the empty band above the pet, each catching the light in turn. The phase rides on
	// the frame, so one pose and frame always paints the same picture.
	const hamsterStars = [[5, 1], [14, 3], [22, 0], [40, 2], [68, 1], [76, 3], [84, 0], [91, 2]];

	function hamsterTwinkle(target, width, left, frame) {
		if (hamsterMode === "day") return;
		for (let i = 0; i < hamsterStars.length; i++) {
			const color = hamsterInk[(frame + i * 3) % 7 < 2 ? "e" : "f"];
			const at = hamsterStars[i][1] * SURFACE_PX * width + (left + hamsterStars[i][0]) * SURFACE_PX;
			for (let dy = 0; dy < SURFACE_PX; dy++) {
				const row = at + dy * width;
				for (let dx = 0; dx < SURFACE_PX; dx++) target[row + dx] = color;
			}
		}
	}

	// ---- ambient life --------------------------------------------------------
	// Everything here rides on the pose frame, so one pose and frame always paints the same
	// picture and the surface cache keeps working.

	const hamsterGrowth = new Map();
	// Spots stay inside the landscape and clear of the pet, which never leaves its 40 px box.
	const SUNFLOWER_SPOTS = [20, 69, 77, 85, 92];
	const sunflowerRows = [
		["..g..", ".gvg.", "..v.."],
		["..g..", ".gv..", "..g.v", "..gv.", "..g..", "..g..", "..v.."],
		["..lll..", ".lllll.", "lllslll", "llsssll", "lllslll", ".lllll.", "..lll..", "...g...", "...g...", ".v.g...", "..vg...", "...g.v.", "...gv..", "...g...", "...v..."],
	];
	const SUNFLOWER_STAGES = sunflowerRows.length;

	// Every finished turn grows the habitat by one stage: a sprout, a stem, then a flower, and
	// a new spot once the last one has bloomed.
	function hamsterGrow(sessionId) {
		const turns = hamsterGrowth.get(sessionId) || 0;
		if (turns >= SUNFLOWER_SPOTS.length * SUNFLOWER_STAGES) return;
		hamsterGrowth.set(sessionId, turns + 1);
		const scene = hamsterScenes.get(sessionId);
		if (scene) scene.key = null;
		refreshPanel();
	}

	const hamsterFireflies = [[8, 30], [22, 37], [58, 28], [72, 34], [84, 31], [93, 38]];
	const fireflyDrift = [[0, 0], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1], [0, 0]];

	function hamsterDecor(sessionId, status, frame) {
		const sprites = [];
		const marks = [];
		const turns = hamsterGrowth.get(sessionId) || 0;
		for (let i = 0; i < SUNFLOWER_SPOTS.length; i++) {
			const stage = turns - i * SUNFLOWER_STAGES - 1;
			if (stage < 0) break;
			const rows = sunflowerRows[Math.min(stage, SUNFLOWER_STAGES - 1)];
			sprites.push({ rows: rows, left: SUNFLOWER_SPOTS[i] - (rows[0].length >> 1), top: hamsterGround - rows.length });
		}
		if (hamsterMode === "night") {
			for (let i = 0; i < hamsterFireflies.length; i++) {
				if ((frame + i * 3) % 8 > 4) continue;
				const drift = fireflyDrift[(frame + i * 2) % 8];
				marks.push([hamsterFireflies[i][0] + drift[0], hamsterFireflies[i][1] + drift[1], "F"]);
			}
		}
		// A failed turn rains on the habitat until the next one starts.
		if (status === "error") {
			for (let i = 0; i < 30; i++) {
				const x = (i * 37 + frame * 2) % SCENE_COLS;
				const y = (i * 19 + frame * 5) % (hamsterGround - 2);
				marks.push([x, y, "R"], [x - 1, y + 1, "R"], [x - 2, y + 2, "R"]);
			}
		}
		return { sprites: sprites, marks: marks };
	}

	function hamsterPlant(target, width, left, sprites) {
		for (const sprite of sprites) hamsterPaint(target, width, sprite.rows, left + sprite.left, sprite.top);
	}

	function hamsterMarks(target, width, left, marks) {
		for (const mark of marks) {
			const px = left + mark[0];
			// Clip to the landscape, not the padded surface, so a mark that ends at the edge
			// never paints into the padding.
			if (mark[0] < 0 || mark[0] >= SCENE_COLS || mark[1] < 0 || mark[1] >= SCENE_ROWS) continue;
			const ink = hamsterInk[mark[2]];
			const at = mark[1] * SURFACE_PX * width + px * SURFACE_PX;
			for (let dy = 0; dy < SURFACE_PX; dy++) {
				const row = at + dy * width;
				for (let dx = 0; dx < SURFACE_PX; dx++) target[row + dx] = ink;
			}
		}
	}

	// The box fallback paints from rows, so the same decor goes through the same landscape.
	function hamsterSceneWith(decor, rows, left) {
		for (const sprite of decor.sprites) {
			for (let y = 0; y < sprite.rows.length; y++) {
				const ty = sprite.top + y;
				if (ty < 0 || ty >= rows.length) continue;
				const line = sprite.rows[y];
				let row = rows[ty];
				for (let x = 0; x < line.length; x++) {
					const tx = left + sprite.left + x;
					if (line[x] === "." || tx < 0 || tx >= row.length) continue;
					row = row.slice(0, tx) + line[x] + row.slice(tx + 1);
				}
				rows[ty] = row;
			}
		}
		for (const mark of decor.marks) {
			if (mark[1] < 0 || mark[1] >= rows.length || mark[0] < 0 || mark[0] >= rows[mark[1]].length) continue;
			rows[mark[1]] = rows[mark[1]].slice(0, left + mark[0]) + mark[2] + rows[mark[1]].slice(left + mark[0] + 1);
		}
		return rows;
	}

	function hamsterSceneKey(sessionId, pose, frame, status) {
		return pose + ":" + frame + ":" + (status === "error" ? 1 : 0) + ":" + (hamsterGrowth.get(sessionId) || 0);
	}

	// Uploads only when the pose, the frame or the weather changed, so a loop that wakes for
	// nothing costs one string compare.
	function hamsterPresent(sessionId, pose, frame, status) {
		hamsterSync();
		const scene = hamsterScenes.get(sessionId);
		if (!scene) return false;
		const key = hamsterSceneKey(sessionId, pose, frame, status);
		const tick = windTick();
		if (scene.key === key && scene.tick === tick) return true;
		if (scene.tick !== tick) hamsterBackground(scene, tick);
		const art = hamsterArt(pose, frame);
		const decor = hamsterDecor(sessionId, status, frame);
		scene.pixels.set(scene.background);
		hamsterTwinkle(scene.pixels, scene.width, scene.left, frame);
		// The flowers stand behind the pet; the weather and the fireflies pass in front of it.
		hamsterPlant(scene.pixels, scene.width, scene.left, decor.sprites);
		hamsterPaint(scene.pixels, scene.width, art.rows, scene.left + art.left, hamsterGround - art.rows.length);
		hamsterMarks(scene.pixels, scene.width, scene.left, decor.marks);
		if (!images.UpdateRgba(scene.id, scene.bytes, scene.width, scene.height)) {
			try { images.Release(scene.id); } catch (_) {}
			hamsterScenes.delete(sessionId);
			return false;
		}
		scene.key = key;
		return true;
	}

	let hamsterDraws = 0;

	function hamsterAnimate(sessionId, pose, motion, status) {
		if (!motion || !hamsterVisible(sessionId)) {
			hamsterAnimation = null;
			return 0;
		}
		if (hamsterAnimation && hamsterAnimation.sessionId === sessionId && hamsterAnimation.pose === pose) {
			// The pose can stay put while the weather turns, so the loop takes the newer status.
			hamsterAnimation.status = status;
			return hamsterAnimation.frame;
		}
		const animation = { sessionId: sessionId, pose: pose, status: status, frame: 0, draws: hamsterDraws, quiet: 0 };
		hamsterAnimation = animation;
		task.spawn(async () => {
			while (hamsterAnimation === animation && !stopped) {
				await task.wait(hamsterInterval[pose]);
				if (hamsterAnimation !== animation || stopped) return;
				if (!conf().showHamster || !conf().showTurns || motionLevel() !== "full" || !hamsterVisible(sessionId)) {
					hamsterAnimation = null;
					return;
				}
				animation.frame = (animation.frame + 1) % hamsterFrames[pose];
				const uploaded = hamsterPresent(sessionId, pose, animation.frame, animation.status);
				// An upload makes the host redraw the panel. Three ticks without a redraw mean
				// this host does not, so ask for one rather than freeze.
				animation.quiet = hamsterDraws === animation.draws ? animation.quiet + 1 : 0;
				animation.draws = hamsterDraws;
				if (!uploaded || animation.quiet >= 3) {
					animation.quiet = 0;
					refreshPanel();
				}
			}
		});
		return 0;
	}

	function feedHamster(sessionId) {
		if (hamsterBite?.sessionId === sessionId || stopped) return;
		const bite = { sessionId };
		hamsterBite = bite;
		refreshPanel();
		task.spawn(async () => {
			await task.wait(1.3);
			if (stopped || hamsterBite !== bite) return;
			hamsterBite = null;
			if (hamsterVisible(sessionId)) refreshPanel();
		});
	}

	// The box renderer stays for a host that refuses a surface: same art, same cadence, one
	// panel refresh a frame.
	function hamsterBoxes(sessionId, pose, frame, avail, status) {
		hamsterSync();
		const art = hamsterArt(pose, frame);
		const artTop = hamsterGround - art.rows.length;
		const pixelHeight = 2;
		const cols = Math.max(SCENE_COLS, Math.floor(avail / pixelHeight));
		const left = Math.floor((cols - SCENE_COLS) / 2);
		const pixelWidth = avail / cols;
		const background = habitatRows(habitatLayout(sessionId, cols), cols, left, windTick());
		const sceneRows = hamsterSceneWith(hamsterDecor(sessionId, status, frame), background, left);
		const pixels = sceneRows.map((row0, y) => {
			const start = left + art.left;
			const i = y - artTop;
			const sprite = i >= 0 && i < art.rows.length ? art.rows[i] : null;
			let row = row0;
			if (sprite) {
				const layer = sprite.replace(/\./g, (_, offset) => row0[start + offset]);
				row = row0.slice(0, start) + layer + row0.slice(start + sprite.length);
			}
			return ui.row({ w: "full", h: pixelHeight, shrink: false, gap: 0 }, [
				...row.match(/(.)\1*/g).map((run) =>
					ui.box({ w: run.length * pixelWidth, h: pixelHeight, shrink: false, fill: hamsterHex[run[0]] }),
				),
			]);
		});
		return ui.col({ key: "hub-hamster", w: "full", shrink: false }, [
			ui.row({
				key: "hub-hamster-ranch", w: "full", h: SCENE_ROWS * pixelHeight, gap: 0,
				radius: 5, clip: true, help: t("hamster.feed"), onPress: () => feedHamster(sessionId),
			}, [ui.col({ key: "hub-hamster-" + pose, w: "full", gap: 0, enter: anim("fade") }, pixels)]),
		]);
	}

	function renderHamster(sessionId, status, avail) {
		hamsterDraws++;
		const pose = hamsterPose(sessionId, status);
		const frame = hamsterAnimate(sessionId, pose, motionLevel() === "full", status);
		const scene = hamsterSceneFor(sessionId, avail);
		if (scene && hamsterPresent(sessionId, pose, frame, status)) {
			return ui.row({ key: "hub-hamster", w: "full", justify: "center", shrink: false }, [
				ui.surface({
					key: "hub-hamster-surface",
					w: Math.min(scene.cols * 2, avail),
					h: SCENE_ROWS * 2,
					image: scene.id,
					fit: "fill",
					radius: 5,
					help: t("hamster.feed"),
					onPointerDown: () => feedHamster(sessionId),
				}),
			]);
		}
		return hamsterBoxes(sessionId, pose, frame, avail, status);
	}

	function panelVersion(props) {
		const p = props || {};
		return [
			panelRev,
			p.sessionId || "",
			p.instance || "",
			p.placement || "",
			p.active ? 1 : 0,
			p.compact ? 1 : 0,
			Math.round(p.width || 0),
			Math.round(p.height || 0),
		].join("|");
	}

	function renderPanel(view, props) {
		const p = conf();
		const s = pick(props ? props.sessionId : undefined);
		if (!s) return renderEmpty();

		const width = (props && props.width) || 300;
		const pad = width < 280 ? 10 : 14;
		const avail = Math.max(120, width - pad * 2);
		const status = statusOf(s);
		const updated = s.updated || now();
		// The habitat repaints itself on the GPU, and the host redraws the panel while it does.
		// Only an explicit refresh rebuilds the body, so an animating hamster costs one node.
		const main = view.Memo("hub-panel-" + s.id, panelVersion(props), () => panelMain(s, p, status, avail, pad));
		return ui.col({
			w: "full",
			h: "full",
			fill: solidColor("bg-base", "#0d1117"),
			enter: anim("fade slide-up"),
			exit: anim("fade"),
			layout: layoutOn(),
		}, [
			main,
			p.showTurns && p.showHamster ? ui.col({ w: "full", px: pad, shrink: false }, [renderHamster(s.id, status.key, avail)]) : null,
			ui.row({ w: "full", px: pad, pt: 6, pb: pad, shrink: false }, [
				txt(updatedText(now() - updated), { size: TYPE.meta, color: "text-muted", noWrap: true }),
			]),
		]);
	}

	function panelMain(s, p, status, avail, pad) {
		const model = modelOf(s);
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

		const header = ui.col({ w: "full", px: pad, pt: pad, pb: 0, gap: 6, shrink: false }, [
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
				body.push(ui.col({ key: "hub-agents", w: "full", gap: 6, enter: anim("fade slide-up"), exit: anim("fade"), layout: layoutOn() }, [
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
				const fresh = freshRound(s, rounds);
				const roundRows = rounds.map((round) => {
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
				body.push(ui.col({ key: "hub-recent", w: "full", grow: 1, shrink: true, minH: 160, gap: 6 }, [
					section(t("recent"), txt(rounds.length + " " + t("recent.unit"), { size: TYPE.meta, mono: true, tabular: true, color: "text-muted", noWrap: true })),
					scrollBody("hub-recent-scroll", roundRows, { grow: 1 }),
				]));
			}
		}

		return ui.col({ key: "hub-panel-main", w: "full", grow: 1, shrink: true, minH: 0 }, [
			header,
			ui.col({ key: "hub-panel-body", w: "full", grow: 1, shrink: true, minH: 0, px: pad, pt: 16, pb: 12, gap: 16, clip: true }, body),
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
		if (st.applying) description = t("update.applying") + " · " + VERSION + " → " + st.latest;
		else if (st.applied) description = t("update.applied") + " · " + st.applied + " · " + t("update.restart");
		else if (st.autoError) description = t("update.autoFailed") + " · " + st.autoError;
		else if (st.state === "available") description = t("update.available") + " · v" + st.latest;
		else if (st.state === "current") description = t("update.current") + " · " + VERSION;
		else if (st.state === "checking") description = t("update.checking");
		else if (st.state === "failed") description = t("update.failed");
		const open = st.state === "available" && !st.applied;
		const installable = open && !!proc;
		const button = ui.button({
			key: "hub-version-button",
			text: st.applied || st.applying ? t("update.applied") : installable ? t("update.install") : open ? t("update.open") : t("update.check"),
			variant: open ? "primary" : "outline",
			w: CONTROL_W,
			disabled: st.state === "checking" || st.applying || !!st.applied,
			onPress: () => {
				if (st.applied) return;
				if (installable) {
					task.spawn(async () => {
						await autoUpdate(st.latest);
					});
					return;
				}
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
				switchRow("showWorkspace", t("row.workspace"), t("row.workspaceDesc")),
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
				switchRow("showHamster", t("row.hamster"), t("row.hamsterDesc")),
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
				switchRow("autoUpdate", t("row.autoUpdate"), t("row.autoUpdateDesc")),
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
		render: (view, props) => renderPanel(view, props),
	});

	// Every data change lands here, so the counter is the panel's whole freshness contract:
	// a redraw the host starts on its own rebuilds nothing.
	function refreshPanel() {
		panelRev++;
		try { panel.Refresh(); } catch (_) {}
	}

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
			{ id: "hub.showWorkspace", title: "Workspace chip", keywords: "hub workspace folder path 工作区 目录" },
			{ id: "hub.showPanel", title: "Auto-open panel", keywords: "hub panel open" },
			{ id: "hub.showAgents", title: "Agents", keywords: "hub agents" },
			{ id: "hub.showTurns", title: "Turns directory", keywords: "hub turns recent jump" },
			{ id: "hub.showHamster", title: "Directory hamster", keywords: "hub hamster pet 仓鼠" },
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
			{ id: "hub.autoUpdate", title: "Update automatically", keywords: "hub update auto install 自动更新" },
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

	try {
		wsDialogRef = ctx.AddDialog({
			id: "hub-workspaces",
			title: t("ws.label"),
			size: "large",
			onDismiss: () => {
				wsOpen = null;
				wsCheckSeq++;
			},
			render: () => renderWorkspaces(),
		});
	} catch (err) {
		console.error("[hub] workspaces dialog unavailable", err);
	}

	function refresh() {
		if (stopped) return;
		try {
			if (bar) bar.Refresh();
		} catch (_) {}
		refreshPanel();
		try {
			if (footerContribution) footerContribution.Refresh();
		} catch (_) {}

		try {
			if (titleItem) titleItem.Refresh();
		} catch (_) {}
	}

	server.OnEvent("session.deleted", { server: "*" }).Connect(event => {
		if (event.type === "session.deleted" && event.serverId === sessions.Routed()?.serverId) wsSchedule();
	});
	try {
		sessions.Changed.Connect((session) => {
			watchSession(session);
			wsSchedule();
			try {
				if (session && session.id && session.id === sessions.Routed()?.id) syncPower(session);
			} catch (_) {}
			refresh();
		});
	} catch (_) {}
	try {
		sessions.RoutedChanged.Connect((session) => {
			wsTryJump(true);
			syncPower(session);
			if (wsScope === wsScopeKey(session, session?.directory)) wsSchedule();
			else wsRefresh(true);
			refresh();
		});
	} catch (_) {}
	try {
		timeline.Changed.Connect(() => {
			wsTryJump();
			if (conf().showTurns) refresh();
		});
	} catch (_) {}
	try {
		timeline.ActiveMessageChanged.Connect(() => {
			if (conf().showTurns) refresh();
		});
	} catch (_) {}

	wsSchedule();
	prefs.Changed.Connect(() => {
		invalidateConf();
		wsSchedule();
		try { syncPower(sessions.Routed()); } catch (_) {}
		refresh();
		try {
			if (settingsPage) settingsPage.Refresh();
		} catch (_) {}
	});

	function ensure(session) {
		if (!session || stopped || !conf().showPanel) return false;
		try {
			if (layout.PanelState("hub", session.id) === "closed") {
				layout.OpenPanel("hub", { sessionId: session.id, mode: "open" });
			}
			return true;
		} catch (_) {
			return false;
		}
	}

	try {
		sessions.RoutedChanged.Connect((session) => ensure(session));
	} catch (_) {}

	task.spawn(async () => {
		for (let i = 0; i < 40; i++) {
			if (stopped) return;
			try {
				const s = sessions.Routed();
				if (s && ensure(s)) return;
			} catch (_) {}
			await task.wait(0.5);
		}
	});

	task.spawn(async () => {
		let ticks = 0;
		while (!stopped) {
			await task.wait(5);
			if (stopped) break;
			let refreshed = false;
			try {
				const routed = sessions.Routed();
				syncPower(routed);
				hamsterSync();
				if (routed) watchSession(routed);
				if (!stopped && routed?.busy) {
					refresh();
					refreshed = true;
				}
			} catch (_) {}
			if (stopped) break;
			// A busy tick already refreshed everything; skip the 30s sweep on the same tick.
			if (++ticks % 6 === 0 && !refreshed) refresh();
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

	theme?.Changed?.Connect(() => refreshPanel());
	app?.ReducedMotionChanged.Connect(() => refreshPanel());

	ctx.Disposing.Connect(() => {
		stopped = true;
		wsCancelJump();
		try { if (powerLock) powerLock.Release(); } catch (_) {}
		powerLock = null;
		try { if (diffDoc) diffDoc.Close(); } catch (_) {}
		diffDoc = null;
		for (const scene of hamsterScenes.values()) {
			try { images.Release(scene.id); } catch (_) {}
		}
		hamsterScenes.clear();
	});
});

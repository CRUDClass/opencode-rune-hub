// OpenCode Hub for official OpenCode Rune 1.15.
//
// One plugin, two surfaces over the same snapshot: a slim bottom bar and a side panel.
// Official APIs only: Sessions, Models, Timeline, Layout, System, I18n, Store and the UI nodes.

const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");

const STATUS = {
	idle: { key: "idle", color: "#8B949E" },
	busy: { key: "busy", color: "#3FB950" },
	"waiting-permission": { key: "waiting-permission", color: "#D29922" },
	"waiting-question": { key: "waiting-question", color: "#D29922" },
	error: { key: "error", color: "#F85149" },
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
		"row.recentDesc": "Last 30 turns; click one to jump to it.",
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
		"u.s": "s",
		"u.m": "m",
		"u.h": "h",
		"u.d": "d",
		"u.justNow": "updated just now",
		"u.updated": "updated",
		"u.ago": "ago",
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
		"row.recentDesc": "显示最近 30 轮，点击跳转到该轮。",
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
		"u.s": "秒",
		"u.m": "分钟",
		"u.h": "小时",
		"u.d": "天",
		"u.justNow": "刚刚更新",
		"u.updated": "更新于",
		"u.ago": "前",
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
};

module.exports = plugin.defineWindow((ctx) => {
	const sessions = ctx.GetService("Sessions");
	const models = ctx.GetService("Models");
	const timeline = ctx.GetService("Timeline");
	const layout = ctx.GetService("Layout");
	const system = ctx.GetService("System");
	const i18n = ctx.GetService("I18n");
	const prefs = ctx.GetService("Store").Value("ui", DEFAULTS);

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

	function fs(n) {
		const scale = Number(conf().fontScale) || 1;
		return Math.round(n * scale);
	}

	function txt(value, props) {
		const p = props || {};
		const out = Object.assign({}, p, { size: fs(p.size || 13) });
		if (conf().fontMono) out.mono = true;
		return ui.text(value, out);
	}

	function now() {
		try {
			const v = Number(system.Now());
			return v > 0 ? v : Date.now();
		} catch (_) {
			return Date.now();
		}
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

	function turnsOf(id) {
		let turns = [];
		try {
			turns = timeline.Turns(id) || [];
		} catch (_) {}
		return turns.slice(-30).reverse();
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

	function dot(color) {
		return ui.box({ key: "dot-" + color, w: 6, h: 6, radius: 3, fill: color });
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

	function renderEmpty() {
		return ui.col({ w: "full", h: "full", pad: 16, gap: 8, align: "center", justify: "center" }, [
			txt(t("empty.title"), { size: 12, weight: "medium", color: "text-weak" }),
			txt(t("empty.body"), {
				size: 10,
				color: "text-faint",
				textAlign: "center",
			}),
		]);
	}

	function renderBarInner(props) {
		const s = pick(props ? props.sessionId : undefined);
		if (!s) {
			return null;
		}
		const status = statusOf(s);
		const model = modelOf(s);
		const total = usageOf(s);
		const pct = model.limit > 0 ? Math.min(100, (total / model.limit) * 100) : null;
		const color = pct === null ? "text-faint" : percentColor(pct);
		const kids = childrenOf(s.id);
		const sep = () => txt("│", { size: 10, color: "#8B949E" });

		const parts = [
			dot(status.color),
			txt(t("status." + status.key), { size: 10, weight: "medium", color: status.color, noWrap: true }),
			sep(),
			txt(model.name, {
				size: 10,
				mono: true,
				color: "text-muted",
				noWrap: true,
				truncate: true,
				maxW: 220,
				shrink: true,
				minW: 0,
			}),
			sep(),
			txt(pct === null ? t("context") + " —" : t("context") + " " + Math.round(pct) + "%", {
				size: 10,
				mono: true,
				tabular: true,
				color: pct === null ? "text-faint" : color,
				noWrap: true,
			}),
		];
		if (pct !== null) parts.push(segmentBar(pct, color, 10, 5));
		parts.push(sep());
		parts.push(txt(money(s.cost || 0), { size: 10, mono: true, tabular: true, color: "text-muted", noWrap: true }));
		if (kids.length) {
			parts.push(sep());
			parts.push(
				txt(agentCount(kids.length), {
					size: 10,
					mono: true,
					color: "text-muted",
					noWrap: true,
				}),
			);
		}

		parts.push(ui.spacer());
		parts.push(
			txt(duration(now() - (s.created || s.updated || now())), {
				size: 9,
				mono: true,
				tabular: true,
				color: "text-faint",
				noWrap: true,
			}),
		);

		return ui.row({ w: "full", h: 26, px: 12, gap: 7, align: "center", clip: true }, parts);
	}

	function renderBar(props) {
		if (!conf().showBar) return null;
		return renderBarInner(props);
	}

	function renderPanel(props) {
		const p = conf();
		const s = pick(props ? props.sessionId : undefined);
		if (!s) return renderEmpty();

		const width = (props && props.width) || 300;
		const status = statusOf(s);
		const model = modelOf(s);
		const total = usageOf(s);
		const pct = model.limit > 0 ? Math.min(100, (total / model.limit) * 100) : null;
		const color = pct === null ? "text-faint" : percentColor(pct);
		const updated = s.updated || now();

		const children = [
			ui.row({ w: "full", gap: 6, align: "center" }, [
				dot(status.color),
				txt(t("status." + status.key), { size: 11, weight: "medium", color: status.color, noWrap: true }),
				ui.spacer(),
				txt(model.name, {
					size: 11,
					mono: true,
					color: "text-muted",
					truncate: true,
					shrink: true,
					minW: 0,
					maxW: 220,
				}),
			]),
			txt(s.title || t("untitled"), {
				size: 13,
				weight: "medium",
				color: "text-chrome",
				truncate: true,
				w: "full",
			}),
			txt(s.directory || "", {
				size: 10,
				mono: true,
				color: "text-faint",
				truncate: true,
				w: "full",
			}),
			rule(),
			ui.row({ w: "full", align: "end" }, [
				txt(t("context"), { size: 10, color: "text-weak", noWrap: true }),
				ui.spacer(),
				txt(pct === null ? "—" : Math.round(pct) + "%", {
					size: 20,
					mono: true,
					tabular: true,
					color: pct === null ? "text-faint" : color,
					noWrap: true,
				}),
			]),
			pct === null
				? txt(t("noLimit"), { size: 9, color: "#8B949E" })
				: segmentBar(pct, color, width < 280 ? 18 : 24, null),
			ui.row({ w: "full", align: "center" }, [
				txt(
					model.limit > 0 ? compact(total) + " / " + compact(model.limit) : compact(total) + " " + t("tokens"),
					{ size: 10, mono: true, tabular: true, color: "text-muted", noWrap: true },
				),
				ui.spacer(),
				txt(t("lastStep"), { size: 9, color: "text-faint", noWrap: true }),
			]),
			rule(),
			fact(t("cost"), money(s.cost || 0)),
			fact(t("duration"), duration(now() - (s.created || updated))),
			fact(t("messages"), String(s.messages || 0)),
		];

		if (p.showAgents) {
			const kids = childrenOf(s.id);
			if (kids.length) {
				children.push(rule());
				children.push(
					ui.row({ w: "full", align: "center" }, [
						txt(t("agents"), { size: 10, color: "text-weak", noWrap: true }),
						ui.spacer(),
						txt(String(kids.length), { size: 10, mono: true, color: "text-faint", noWrap: true }),
					]),
				);
				for (const kid of kids.slice(0, 5)) {
					const st = statusOf(kid);
					children.push(
						ui.row({ w: "full", gap: 6, align: "center" }, [
							dot(st.color),
							txt(kid.title || t("untitled"), {
								size: 11,
								color: "text-muted",
								truncate: true,
								grow: 1,
								shrink: true,
							}),
							txt(t("status." + st.key), { size: 9, color: st.color, noWrap: true }),
						]),
					);
				}
				if (kids.length > 5) {
					children.push(
						txt(moreText(kids.length - 5), { size: 9, color: "#8B949E" }),
					);
				}
			}
		}

		if (p.showTurns) {
			const turns = turnsOf(s.id);
			if (turns.length) {
				let activeId = null;
				try {
					activeId = timeline.ActiveMessage();
				} catch (_) {}
				children.push(rule());
				children.push(
					ui.row({ w: "full", align: "center" }, [
						txt(t("recent"), { size: 10, color: "text-weak", noWrap: true }),
						ui.spacer(),
						txt(String(turns.length), { size: 10, mono: true, color: "text-faint", noWrap: true }),
					]),
				);
				for (const turn of turns) {
					const active = activeId === turn.messageId;
					children.push(
						ui.row(
							{
								key: "hub-turn-" + turn.id,
								w: "full",
								gap: 6,
								align: "center",
								px: 6,
								py: 4,
								radius: 6,
								hover: "surface-2",
								press: "surface-3",
								selected: active,
								onPress: () => {
									try {
										timeline.ScrollToMessage(s.id, turn.messageId);
									} catch (_) {}
								},
							},
							[
								txt(turn.role === "user" ? t("you") : t("ai"), {
									size: 9,
									color: "text-faint",
									noWrap: true,
									w: 20,
								}),
								txt(clock(turn.timestamp), {
									size: 9,
									mono: true,
									tabular: true,
									color: "text-faint",
									noWrap: true,
								}),
								txt(oneLine(turn.text), {
									size: 10,
									color: active ? "text-chrome" : "text-muted",
									truncate: true,
									grow: 1,
									shrink: true,
								}),
							],
						),
					);
				}
			}
		}

		children.push(ui.spacer());
		children.push(rule());
		children.push(
			txt(updatedText(now() - updated), {
				size: 9,
				color: "text-faint",
				noWrap: true,
			}),
		);

		return ui.col({ w: "full", h: "full", pad: width < 280 ? 10 : 14, gap: 10, scrollY: true }, children);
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
			]),
			ui.settingsList({ title: t("sec.colors") }, [
				colorRow("accent", t("row.accent"), t("row.accentDesc")),
				colorRow("warnColor", t("row.warnColor"), ""),
				colorRow("dangerColor", t("row.dangerColor"), ""),
				thresholdRow("warnAt", t("row.warn"), [50, 60, 70, 80]),
				thresholdRow("dangerAt", t("row.danger"), [80, 90, 95]),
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
		description: "The bottom bar and the session panel.",
		icon: "hub",
		entries: [
			{ id: "hub.lang", title: "Language", keywords: "hub language 语言" },
			{ id: "hub.fontMono", title: "Monospace", keywords: "hub font mono 等宽" },
			{ id: "hub.fontScale", title: "Text size", keywords: "hub font size 字号" },
			{ id: "hub.showBar", title: "Bottom bar", keywords: "hub bar hud" },
			{ id: "hub.showPanel", title: "Auto-open panel", keywords: "hub panel open" },
			{ id: "hub.showAgents", title: "Agents", keywords: "hub agents" },
			{ id: "hub.showTurns", title: "Turns directory", keywords: "hub turns recent jump" },
			{ id: "hub.accent", title: "Accent", keywords: "hub color accent" },
			{ id: "hub.warnColor", title: "Warning colour", keywords: "hub color warning" },
			{ id: "hub.dangerColor", title: "Danger colour", keywords: "hub color danger" },
			{ id: "hub.warnAt", title: "Warn at", keywords: "hub context warning" },
			{ id: "hub.dangerAt", title: "Danger at", keywords: "hub context danger" },
		],
		render: () => renderSettings(),
	});

	function refresh() {
		if (stopped) return;
		try {
			if (bar) bar.Refresh();
		} catch (_) {}
		try {
			panel.Refresh();
		} catch (_) {}
	}

	try {
		sessions.Changed.Connect(refresh);
	} catch (_) {}
	try {
		sessions.RoutedChanged.Connect(refresh);
	} catch (_) {}
	try {
		timeline.Changed.Connect(() => {
			if (conf().showTurns) refresh();
		});
	} catch (_) {}

	prefs.Changed.Connect(() => {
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
		while (!stopped) {
			await task.wait(30);
			refresh();
		}
	});

	ctx.AddCommand({
		id: "open",
		title: "Hub: Open panel",
		description: "Open this session's Hub panel",
		group: "Hub",
		section: "general",
		run: () => layout.OpenPanel("hub", { mode: "open" }),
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
		id: "settings",
		title: "Hub: Settings",
		description: "Open the Hub settings page",
		group: "Hub",
		section: "general",
		run: () => layout.OpenSettings("hub"),
	});

	ctx.Disposing.Connect(() => {
		stopped = true;
	});
});

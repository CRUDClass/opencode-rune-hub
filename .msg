发布 OpenCode Hub 0.3.2 对话目录

因：多轮会话之后想回到之前某一轮只能手动滚动，侧栏原来只显示最近 5 轮且不可点击。
改：面板新增对话目录（最近 30 轮，当前轮高亮），点击行调用 Timeline.ScrollToMessage 跳转；设置项 showRecent 改为 showTurns；README 同步字体、语言、配色与目录说明。
果：node --check 通过；本机 Rune dev-1402 加载 trust 95aecde8aa60 并截图确认目录、面板与底部条正常。

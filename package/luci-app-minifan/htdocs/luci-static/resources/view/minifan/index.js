'use strict';

'require view';
'require rpc';
'require uci';
'require ui';
'require poll';

/*
 * Mini Fan LuCI Dashboard
 *
 * DEMO_MODE = true：
 *   使用模拟数据，可直接预览页面。
 *
 * DEMO_MODE = false：
 *   调用 luci.minifan ubus 后端。
 */

var DEMO_MODE = true;

/* ========================= RPC 接口 ========================= */

var callStatus = rpc.declare({
	object: 'luci.minifan',
	method: 'status',
	expect: {}
});

var callControl = rpc.declare({
	object: 'luci.minifan',
	method: 'control',
	params: [
		'power',
		'mode',
		'speed',
		'target_temperature'
	],
	expect: {}
});

var callSetPower = rpc.declare({
	object: 'luci.minifan',
	method: 'set_power',
	params: [ 'power' ],
	expect: {}
});

var callSetSpeed = rpc.declare({
	object: 'luci.minifan',
	method: 'set_speed',
	params: [ 'speed' ],
	expect: {}
});

var callSetMode = rpc.declare({
	object: 'luci.minifan',
	method: 'set_mode',
	params: [ 'mode' ],
	expect: {}
});

var callTestConnection = rpc.declare({
	object: 'luci.minifan',
	method: 'test_connection',
	expect: {}
});

/* ========================= SVG 图标 ========================= */

var SVG_NS = 'http://www.w3.org/2000/svg';

var ICONS = {
	fan: [
		[ 'circle', { cx: 12, cy: 12, r: 1.7 } ],
		[ 'path', {
			d: 'M12 10.3c-1.8-3.8-.4-6.6 1.8-6.6 2.4 0 3.4 3.8.8 6.1-.7.7-1.6.8-2.6.5Z'
		} ],
		[ 'path', {
			d: 'M13.7 12c3.8-1.8 6.6-.4 6.6 1.8 0 2.4-3.8 3.4-6.1.8-.7-.7-.8-1.6-.5-2.6Z'
		} ],
		[ 'path', {
			d: 'M12 13.7c1.8 3.8.4 6.6-1.8 6.6-2.4 0-3.4-3.8-.8-6.1.7-.7 1.6-.8 2.6-.5Z'
		} ],
		[ 'path', {
			d: 'M10.3 12c-3.8 1.8-6.6.4-6.6-1.8 0-2.4 3.8-3.4 6.1-.8.7.7.8 1.6.5 2.6Z'
		} ]
	],

	activity: [
		[ 'path', {
			d: 'M3 12h4l2.3-6 4.2 12 2.2-6H21'
		} ]
	],

	thermometer: [
		[ 'path', {
			d: 'M14 14.8V5a4 4 0 0 0-8 0v9.8a6 6 0 1 0 8 0Z'
		} ],
		[ 'path', { d: 'M10 6v10' } ],
		[ 'circle', { cx: 10, cy: 17, r: 2.2 } ]
	],

	gauge: [
		[ 'path', { d: 'M4 17a8 8 0 1 1 16 0' } ],
		[ 'path', { d: 'm12 13 4-4' } ],
		[ 'path', {
			d: 'M6.3 13H4.5M19.5 13h-1.8M8 8.2 6.8 7M16 8.2 17.2 7'
		} ]
	],

	mode: [
		[ 'circle', { cx: 12, cy: 12, r: 8 } ],
		[ 'circle', { cx: 12, cy: 12, r: 3 } ],
		[ 'path', {
			d: 'M12 4v2M20 12h-2M12 20v-2M4 12h2'
		} ]
	],

	sliders: [
		[ 'path', {
			d: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6'
		} ]
	],

	chart: [
		[ 'path', { d: 'M4 19V5M4 19h16' } ],
		[ 'path', { d: 'm7 15 4-4 3 2 5-6' } ]
	],

	info: [
		[ 'circle', { cx: 12, cy: 12, r: 9 } ],
		[ 'path', { d: 'M12 11v5M12 8h.01' } ]
	],

	bolt: [
		[ 'path', {
			d: 'm13 2-8 12h7l-1 8 8-12h-7l1-8Z'
		} ]
	],

	refresh: [
		[ 'path', {
			d: 'M20 6v5h-5M4 18v-5h5'
		} ],
		[ 'path', {
			d: 'M18.5 9A7 7 0 0 0 6.7 6.7L4 11M5.5 15A7 7 0 0 0 17.3 17.3L20 13'
		} ]
	],

	check: [
		[ 'path', { d: 'm5 12 4 4L19 6' } ]
	],

	wifi: [
		[ 'path', {
			d: 'M4 9a12 12 0 0 1 16 0M7 12a8 8 0 0 1 10 0M10 15a4 4 0 0 1 4 0'
		} ],
		[ 'circle', { cx: 12, cy: 18, r: 1 } ]
	],

	power: [
		[ 'path', {
			d: 'M12 3v9M7.1 5.8a8 8 0 1 0 9.8 0'
		} ]
	],

	clock: [
		[ 'circle', { cx: 12, cy: 12, r: 9 } ],
		[ 'path', { d: 'M12 7v5l3 2' } ]
	],

	device: [
		[ 'rect', {
			x: 4,
			y: 5,
			width: 16,
			height: 14,
			rx: 2
		} ],
		[ 'path', {
			d: 'M8 9h8M8 13h3M14 13h2M8 16h8'
		} ]
	],

	antenna: [
		[ 'circle', { cx: 12, cy: 12, r: 2 } ],
		[ 'path', {
			d: 'M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13'
		} ]
	]
};

function icon(name, className) {
	var svg = document.createElementNS(SVG_NS, 'svg');
	var nodes = ICONS[name] || ICONS.info;

	svg.setAttribute('viewBox', '0 0 24 24');
	svg.setAttribute('fill', 'none');
	svg.setAttribute('stroke', 'currentColor');
	svg.setAttribute('stroke-width', '1.8');
	svg.setAttribute('stroke-linecap', 'round');
	svg.setAttribute('stroke-linejoin', 'round');
	svg.setAttribute('aria-hidden', 'true');

	for (var i = 0; i < nodes.length; i++) {
		var node = document.createElementNS(SVG_NS, nodes[i][0]);
		var attrs = nodes[i][1];

		for (var key in attrs)
			node.setAttribute(key, attrs[key]);

		svg.appendChild(node);
	}

	return E('span', {
		'class': className || 'mf-inline-icon'
	}, [ svg ]);
}

/* ========================= 通用函数 ========================= */

function numberValue(value, fallback) {
	var number = Number(value);

	return isFinite(number) ? number : fallback;
}

function boolValue(value) {
	return value === true ||
		value === 1 ||
		value === '1' ||
		value === 'true' ||
		value === 'on';
}

function clamp(value, min, max) {
	return Math.max(min, Math.min(max, value));
}

function formatTemperature(value) {
	return isFinite(value)
		? value.toFixed(1) + ' °C'
		: '--.- °C';
}

function formatRpm(value) {
	return isFinite(value)
		? String(Math.round(value))
		: '----';
}

function formatPercent(value) {
	return isFinite(value)
		? Math.round(value) + ' %'
		: '-- %';
}

function formatRssi(value) {
	var label;

	if (!isFinite(value))
		return '-- dBm';

	if (value >= -55)
		label = _('Excellent');
	else if (value >= -67)
		label = _('Good');
	else if (value >= -75)
		label = _('Fair');
	else
		label = _('Weak');

	return Math.round(value) + ' dBm (' + label + ')';
}

function formatUptime(seconds) {
	seconds = Math.max(
		0,
		Math.floor(numberValue(seconds, 0))
	);

	var days = Math.floor(seconds / 86400);
	var hours = Math.floor((seconds % 86400) / 3600);
	var minutes = Math.floor((seconds % 3600) / 60);

	if (days > 0)
		return '%dd %dh %dm'.format(days, hours, minutes);

	if (hours > 0)
		return '%dh %dm'.format(hours, minutes);

	return '%dm'.format(minutes);
}

function timeLabel(timestamp) {
	var date = new Date(timestamp);

	return ('0' + date.getHours()).slice(-2) +
		':' +
		('0' + date.getMinutes()).slice(-2);
}

function notify(message, type) {
	ui.addNotification(
		null,
		E('p', {}, message),
		type || 'info'
	);
}

function statusCard(id, iconName, title, value, subtitle, accent) {
	return E('div', {
		'class': 'mf-card mf-status-card mf-accent-' + accent
	}, [
		E('div', {
			'class': 'mf-status-icon'
		}, [
			icon(iconName)
		]),

		E('div', {
			'class': 'mf-status-content'
		}, [
			E('div', {
				'class': 'mf-status-title'
			}, title),

			E('div', {
				'class': 'mf-status-value',
				'id': id + '-value'
			}, value),

			E('div', {
				'class': 'mf-status-subtitle',
				'id': id + '-subtitle'
			}, subtitle)
		])
	]);
}

function sectionTitle(iconName, title, rightNode) {
	return E('div', {
		'class': 'mf-section-title'
	}, [
		E('div', {
			'class': 'mf-section-heading'
		}, [
			icon(iconName, 'mf-section-icon'),
			E('span', {}, title)
		]),

		rightNode || E('span')
	]);
}

/* ========================= 页面样式 ========================= */

var CSS = `
.mf-page {
	--mf-blue: #2678ff;
	--mf-blue-light: #4d96ff;
	--mf-cyan: #12c9c3;
	--mf-purple: #6957ff;
	--mf-green: #12b99a;
	--mf-red: #ef5b6d;

	--mf-text: #23304d;
	--mf-muted: #73809d;
	--mf-border: rgba(99, 124, 166, .16);
	--mf-card: rgba(255, 255, 255, .94);
	--mf-shadow: 0 10px 30px rgba(44, 82, 140, .09);
	--mf-radius: 14px;

	width: 100%;
	color: var(--mf-text);
	box-sizing: border-box;
}

.mf-page *,
.mf-page *::before,
.mf-page *::after {
	box-sizing: border-box;
}

.mf-page button,
.mf-page input {
	font: inherit;
}

/* 页面头部 */

.mf-hero {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20px;
	margin: 4px 0 20px;
}

.mf-hero-main {
	display: flex;
	align-items: center;
	gap: 16px;
	min-width: 0;
}

.mf-hero-logo {
	width: 58px;
	height: 58px;
	flex: 0 0 58px;
	display: grid;
	place-items: center;
	border-radius: 18px;
	color: var(--mf-blue);
	background:
		linear-gradient(
			145deg,
			rgba(38, 120, 255, .12),
			rgba(18, 201, 195, .09)
		);
	border: 1px solid rgba(38, 120, 255, .16);
	box-shadow:
		inset 0 1px 0 rgba(255, 255, 255, .8),
		0 8px 24px rgba(38, 120, 255, .08);
}

.mf-hero-logo svg {
	width: 36px;
	height: 36px;
}

.mf-hero h2 {
	margin: 0;
	font-size: 28px;
	line-height: 1.1;
	letter-spacing: -.02em;
	color: var(--mf-text);
}

.mf-hero p {
	margin: 7px 0 0;
	color: var(--mf-muted);
	font-size: 14px;
}

.mf-auto-chip {
	display: inline-flex;
	align-items: center;
	gap: 8px;
	padding: 8px 12px;
	border-radius: 999px;
	font-size: 11px;
	font-weight: 700;
	letter-spacing: .04em;
	color: #078e91;
	background: rgba(18, 201, 195, .10);
	border: 1px solid rgba(18, 201, 195, .28);
	white-space: nowrap;
}

.mf-auto-chip::before {
	content: '';
	width: 7px;
	height: 7px;
	border-radius: 50%;
	background: var(--mf-cyan);
	box-shadow: 0 0 0 5px rgba(18, 201, 195, .11);
}

/* 通用卡片 */

.mf-card {
	background: var(--mf-card);
	border: 1px solid var(--mf-border);
	border-radius: var(--mf-radius);
	box-shadow: var(--mf-shadow);
	backdrop-filter: blur(10px);
	overflow: hidden;
}

/* 状态卡片 */

.mf-status-grid {
	display: grid;
	grid-template-columns: repeat(5, minmax(0, 1fr));
	gap: 14px;
	margin-bottom: 16px;
}

.mf-status-card {
	min-height: 112px;
	display: flex;
	align-items: center;
	gap: 14px;
	padding: 18px;
	transition:
		transform .2s ease,
		box-shadow .2s ease,
		border-color .2s ease;
}

.mf-status-card:hover {
	transform: translateY(-2px);
	box-shadow: 0 14px 34px rgba(44, 82, 140, .13);
}

.mf-status-icon {
	width: 52px;
	height: 52px;
	flex: 0 0 52px;
	display: grid;
	place-items: center;
	border-radius: 50%;
	color: var(--mf-blue);
	background: rgba(38, 120, 255, .06);
	border: 1.5px solid currentColor;
}

.mf-status-icon svg {
	width: 27px;
	height: 27px;
}

.mf-status-content {
	min-width: 0;
}

.mf-status-title {
	margin-bottom: 3px;
	color: var(--mf-muted);
	font-size: 12px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.mf-status-value {
	font-size: 21px;
	line-height: 1.15;
	font-weight: 750;
	color: var(--mf-blue);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.mf-status-subtitle {
	margin-top: 5px;
	color: var(--mf-muted);
	font-size: 11px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.mf-accent-cyan .mf-status-icon,
.mf-accent-cyan .mf-status-value {
	color: var(--mf-cyan);
}

.mf-accent-purple .mf-status-icon,
.mf-accent-purple .mf-status-value {
	color: var(--mf-purple);
}

.mf-accent-green .mf-status-icon,
.mf-accent-green .mf-status-value {
	color: var(--mf-green);
}

.mf-accent-blue .mf-status-icon,
.mf-accent-blue .mf-status-value {
	color: var(--mf-blue);
}

.mf-offline .mf-status-value {
	color: var(--mf-red) !important;
}

/* 主布局 */

.mf-main-grid,
.mf-bottom-grid {
	display: grid;
	grid-template-columns:
		minmax(340px, .95fr)
		minmax(420px, 1.15fr);
	gap: 16px;
	margin-bottom: 16px;
}

/* 卡片标题 */

.mf-section-title {
	height: 52px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 0 18px;
	border-bottom: 1px solid var(--mf-border);
}

.mf-section-heading {
	display: flex;
	align-items: center;
	gap: 10px;
	font-weight: 700;
	color: var(--mf-blue);
}

.mf-section-icon {
	display: inline-flex;
	color: var(--mf-blue);
}

.mf-section-icon svg {
	width: 21px;
	height: 21px;
}

/* 控制面板 */

.mf-control-body {
	padding: 2px 18px 10px;
}

.mf-control-row {
	min-height: 58px;
	display: grid;
	grid-template-columns:
		minmax(150px, .7fr)
		minmax(190px, 1fr);
	align-items: center;
	gap: 18px;
	border-bottom: 1px solid rgba(99, 124, 166, .12);
}

.mf-control-row:last-child {
	border-bottom: 0;
}

.mf-control-label {
	display: flex;
	align-items: center;
	gap: 10px;
	color: #3c4965;
	font-size: 13px;
	font-weight: 600;
}

.mf-control-label svg {
	width: 18px;
	height: 18px;
	color: #596784;
}

.mf-control-value {
	min-width: 0;
}

/* 开关 */

.mf-switch {
	position: relative;
	width: 48px;
	height: 26px;
	float: right;
	padding: 0;
	border: 0;
	border-radius: 999px;
	background: #cbd4e3;
	cursor: pointer;
	transition:
		background .2s ease,
		box-shadow .2s ease;
}

.mf-switch::after {
	content: '';
	position: absolute;
	top: 3px;
	left: 3px;
	width: 20px;
	height: 20px;
	border-radius: 50%;
	background: white;
	box-shadow: 0 2px 7px rgba(34, 48, 77, .24);
	transition: transform .2s ease;
}

.mf-switch.is-on {
	background:
		linear-gradient(
			90deg,
			var(--mf-blue),
			var(--mf-blue-light)
		);
	box-shadow: 0 0 0 4px rgba(38, 120, 255, .09);
}

.mf-switch.is-on::after {
	transform: translateX(22px);
}

.mf-switch:disabled {
	opacity: .55;
	cursor: wait;
}

/* 模式选择 */

.mf-segmented {
	display: grid;
	grid-template-columns: 1fr 1fr;
	border: 1px solid rgba(99, 124, 166, .22);
	border-radius: 7px;
	overflow: hidden;
	background: rgba(246, 249, 255, .8);
}

.mf-segmented button {
	min-height: 34px;
	border: 0;
	background: transparent;
	color: var(--mf-muted);
	cursor: pointer;
	font-weight: 600;
	transition: all .18s ease;
}

.mf-segmented button.is-active {
	color: white;
	background:
		linear-gradient(
			90deg,
			var(--mf-blue),
			#3c8cff
		);
	box-shadow: 0 5px 14px rgba(38, 120, 255, .22);
}

/* 风速滑块 */

.mf-range-wrap {
	display: grid;
	grid-template-columns: 1fr 62px;
	align-items: center;
	gap: 12px;
}

.mf-range {
	width: 100%;
	height: 5px;
	appearance: none;
	border-radius: 999px;
	outline: none;
	background:
		linear-gradient(
			90deg,
			var(--mf-blue) 0%,
			var(--mf-blue) var(--mf-range, 50%),
			#dfe5ef var(--mf-range, 50%),
			#dfe5ef 100%
		);
}

.mf-range::-webkit-slider-thumb {
	width: 18px;
	height: 18px;
	appearance: none;
	border-radius: 50%;
	background: white;
	border: 1px solid #cbd5e4;
	box-shadow: 0 2px 8px rgba(38, 65, 110, .22);
	cursor: pointer;
}

.mf-range:disabled {
	opacity: .45;
	cursor: not-allowed;
}

.mf-value-box {
	height: 34px;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 1px solid rgba(99, 124, 166, .20);
	border-radius: 7px;
	background: rgba(250, 252, 255, .9);
	color: #52617d;
	font-size: 12px;
	white-space: nowrap;
}

/* 输入框 */

.mf-input-wrap {
	position: relative;
}

.mf-input {
	width: 100%;
	height: 36px;
	padding: 0 12px;
	border: 1px solid rgba(99, 124, 166, .22);
	border-radius: 7px;
	background: rgba(250, 252, 255, .9);
	color: var(--mf-text);
	outline: none;
	transition:
		border-color .18s ease,
		box-shadow .18s ease;
}

.mf-input:focus {
	border-color: rgba(38, 120, 255, .65);
	box-shadow: 0 0 0 3px rgba(38, 120, 255, .10);
}

.mf-input-with-unit {
	padding-right: 68px;
}

.mf-input-unit {
	position: absolute;
	top: 50%;
	right: 12px;
	transform: translateY(-50%);
	color: var(--mf-muted);
	font-size: 12px;
	pointer-events: none;
}

.mf-help {
	display: flex;
	align-items: center;
	gap: 5px;
	margin-top: 5px;
	color: var(--mf-muted);
	font-size: 10px;
}

.mf-help::before {
	content: 'i';
	width: 13px;
	height: 13px;
	display: inline-grid;
	place-items: center;
	border-radius: 50%;
	background: var(--mf-blue);
	color: white;
	font-size: 9px;
	font-weight: 700;
}

/* 曲线图 */

.mf-chart-card {
	min-height: 406px;
}

.mf-range-buttons {
	display: flex;
	gap: 5px;
}

.mf-range-buttons button {
	padding: 4px 10px;
	border: 1px solid rgba(99, 124, 166, .20);
	border-radius: 6px;
	background: rgba(248, 250, 255, .86);
	color: var(--mf-muted);
	font-size: 11px;
	cursor: pointer;
}

.mf-range-buttons button.is-active {
	color: white;
	border-color: var(--mf-blue);
	background: var(--mf-blue);
	box-shadow: 0 4px 10px rgba(38, 120, 255, .22);
}

.mf-chart-wrap {
	position: relative;
	height: 310px;
	padding: 16px 18px 6px;
}

.mf-chart-canvas {
	width: 100%;
	height: 252px;
	display: block;
}

.mf-chart-empty {
	position: absolute;
	inset: 0;
	display: none;
	place-items: center;
	color: var(--mf-muted);
	font-size: 13px;
	pointer-events: none;
}

.mf-chart-empty.is-visible {
	display: grid;
}

.mf-chart-legend {
	display: flex;
	align-items: center;
	gap: 24px;
	padding: 3px 28px 0;
	color: var(--mf-muted);
	font-size: 11px;
}

.mf-legend-item {
	display: inline-flex;
	align-items: center;
	gap: 7px;
}

.mf-legend-dot {
	width: 14px;
	height: 5px;
	border-radius: 999px;
	background: var(--mf-blue);
}

.mf-legend-dot.is-cyan {
	background: var(--mf-cyan);
}

/* 设备信息 */

.mf-info-list {
	margin: 0;
	padding: 0;
	list-style: none;
}

.mf-info-row {
	min-height: 43px;
	display: grid;
	grid-template-columns: minmax(120px, .8fr) 1fr;
	gap: 20px;
	align-items: center;
	padding: 0 18px;
	border-bottom: 1px solid rgba(99, 124, 166, .12);
}

.mf-info-row:last-child {
	border-bottom: 0;
}

.mf-info-key {
	color: #52617d;
	font-size: 12px;
}

.mf-info-value {
	color: var(--mf-text);
	font-size: 12px;
	font-weight: 600;
	overflow-wrap: anywhere;
}

.mf-info-value.is-good {
	color: var(--mf-green);
}

/* 快捷操作 */

.mf-actions-body {
	padding: 14px 18px 18px;
}

.mf-actions-description {
	margin: 0 0 14px;
	color: var(--mf-muted);
	font-size: 12px;
}

.mf-action-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 12px;
}

.mf-action {
	min-height: 78px;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10px;
	padding: 10px;
	border: 1px solid rgba(38, 120, 255, .08);
	border-radius: 10px;
	background:
		linear-gradient(
			145deg,
			rgba(38, 120, 255, .09),
			rgba(38, 120, 255, .04)
		);
	color: var(--mf-blue);
	cursor: pointer;
	transition:
		transform .18s ease,
		box-shadow .18s ease,
		opacity .18s ease;
}

.mf-action:hover {
	transform: translateY(-2px);
	box-shadow: 0 10px 22px rgba(38, 120, 255, .13);
}

.mf-action:disabled {
	opacity: .55;
	cursor: wait;
	transform: none;
}

.mf-action.is-apply {
	color: #049783;
	background:
		linear-gradient(
			145deg,
			rgba(18, 201, 195, .14),
			rgba(18, 201, 195, .06)
		);
	border-color: rgba(18, 201, 195, .10);
}

.mf-action.is-test {
	color: #5e50db;
	background:
		linear-gradient(
			145deg,
			rgba(105, 87, 255, .11),
			rgba(105, 87, 255, .05)
		);
	border-color: rgba(105, 87, 255, .10);
}

.mf-action svg {
	width: 23px;
	height: 23px;
}

.mf-action-copy {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 3px;
}

.mf-action-title {
	font-size: 13px;
	font-weight: 750;
}

.mf-action-subtitle {
	color: var(--mf-muted);
	font-size: 10px;
	font-weight: 500;
}

.mf-footer {
	display: flex;
	justify-content: flex-end;
	gap: 6px;
	padding: 2px 4px 8px;
	color: #8490a9;
	font-size: 10px;
}

.mf-spin svg {
	animation: mf-spin .9s linear infinite;
}

@keyframes mf-spin {
	to {
		transform: rotate(360deg);
	}
}

/* 响应式 */

@media (max-width: 1300px) {
	.mf-status-grid {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
}

@media (max-width: 980px) {
	.mf-main-grid,
	.mf-bottom-grid {
		grid-template-columns: 1fr;
	}

	.mf-status-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

@media (max-width: 600px) {
	.mf-hero {
		align-items: flex-start;
	}

	.mf-auto-chip {
		display: none;
	}

	.mf-status-grid {
		grid-template-columns: 1fr;
	}

	.mf-control-row {
		grid-template-columns: 1fr;
		gap: 8px;
		padding: 12px 0;
	}

	.mf-switch {
		float: none;
	}

	.mf-action-grid {
		grid-template-columns: 1fr;
	}

	.mf-chart-wrap {
		height: 280px;
		padding-left: 8px;
		padding-right: 8px;
	}
}

/* 深色模式 */

@media (prefers-color-scheme: dark) {
	.mf-page {
		--mf-text: #e8eefb;
		--mf-muted: #98a5bf;
		--mf-border: rgba(161, 178, 212, .14);
		--mf-card: rgba(25, 32, 48, .92);
		--mf-shadow: 0 12px 30px rgba(0, 0, 0, .18);
	}

	.mf-control-label,
	.mf-info-key {
		color: #b2bdd2;
	}

	.mf-input,
	.mf-value-box,
	.mf-segmented,
	.mf-range-buttons button {
		background: rgba(20, 27, 42, .82);
		color: var(--mf-text);
	}

	.mf-range {
		background:
			linear-gradient(
				90deg,
				var(--mf-blue) 0%,
				var(--mf-blue) var(--mf-range, 50%),
				#465067 var(--mf-range, 50%),
				#465067 100%
			);
	}
}
`;

/* ========================= 页面主体 ========================= */

return view.extend({
	handleSaveApply: null,
	handleSave: null,
	handleReset: null,

	load: function() {
		return uci.load('minifan').catch(function() {
			return null;
		});
	},

	getConfig: function() {
		return {
			power: boolValue(
				uci.get('minifan', 'main', 'enabled') || '1'
			),

			mode:
				uci.get('minifan', 'main', 'mode') ||
				'manual',

			speed: clamp(
				numberValue(
					uci.get('minifan', 'main', 'speed'),
					50
				),
				0,
				100
			),

			targetTemperature: clamp(
				numberValue(
					uci.get(
						'minifan',
						'main',
						'target_temperature'
					),
					45
				),
				0,
				100
			),

			refreshInterval: clamp(
				numberValue(
					uci.get(
						'minifan',
						'main',
						'refresh_interval'
					),
					3
				),
				1,
				60
			),

			host:
				uci.get('minifan', 'main', 'host') ||
				'192.168.1.50',

			port: clamp(
				numberValue(
					uci.get('minifan', 'main', 'port'),
					80
				),
				1,
				65535
			)
		};
	},

	render: function() {
		var config = this.getConfig();

		this.config = config;

		this.state = {
			online: false,
			power: config.power,
			temperature: NaN,
			rpm: NaN,
			speed: config.speed,
			mode: config.mode,
			ip: config.host,
			firmware: '--',
			rssi: NaN,
			uptime: 0,
			lastUpdate: 0
		};

		this.history = [];
		this.chartRange = 3600000;
		this.refreshing = false;

		var powerSwitch = E('button', {
			'class':
				'mf-switch' +
				(config.power ? ' is-on' : ''),

			'id': 'mf-power-switch',
			'type': 'button',
			'role': 'switch',

			'aria-checked':
				config.power ? 'true' : 'false',

			'click':
				L.bind(
					this.handlePowerToggle,
					this
				)
		});

		var manualButton = E('button', {
			'class':
				config.mode === 'manual'
					? 'is-active'
					: '',

			'id': 'mf-mode-manual',
			'type': 'button',

			'click':
				L.bind(
					this.handleModeChange,
					this,
					'manual'
				)
		}, _('Manual'));

		var autoButton = E('button', {
			'class':
				config.mode === 'auto'
					? 'is-active'
					: '',

			'id': 'mf-mode-auto',
			'type': 'button',

			'click':
				L.bind(
					this.handleModeChange,
					this,
					'auto'
				)
		}, _('Auto'));

		var speedRange = E('input', {
			'class': 'mf-range',
			'id': 'mf-speed-range',
			'type': 'range',
			'min': '0',
			'max': '100',
			'step': '1',
			'value': String(config.speed),

			'style':
				'--mf-range:' +
				config.speed +
				'%',

			'disabled':
				config.mode === 'auto'
					? ''
					: null,

			'input':
				L.bind(
					this.handleSpeedInput,
					this
				),

			'change':
				L.bind(
					this.handleSpeedCommit,
					this
				)
		});

		var targetInput = E('input', {
			'class': 'mf-input mf-input-with-unit',
			'id': 'mf-target-temperature',
			'type': 'number',
			'min': '0',
			'max': '100',
			'step': '0.5',
			'value': String(config.targetTemperature)
		});

		var refreshInput = E('input', {
			'class': 'mf-input mf-input-with-unit',
			'id': 'mf-refresh-interval',
			'type': 'number',
			'min': '1',
			'max': '60',
			'step': '1',
			'value': String(config.refreshInterval)
		});

		var hostInput = E('input', {
			'class': 'mf-input',
			'id': 'mf-device-host',
			'type': 'text',
			'value': config.host,
			'placeholder': '192.168.1.50'
		});

		var chartButtons = E('div', {
			'class': 'mf-range-buttons'
		}, [
			E('button', {
				'class': 'is-active',
				'type': 'button',
				'data-range': '3600000',

				'click':
					L.bind(
						this.handleChartRange,
						this
					)
			}, '1h'),

			E('button', {
				'type': 'button',
				'data-range': '21600000',

				'click':
					L.bind(
						this.handleChartRange,
						this
					)
			}, '6h'),

			E('button', {
				'type': 'button',
				'data-range': '86400000',

				'click':
					L.bind(
						this.handleChartRange,
						this
					)
			}, '24h')
		]);

		var root = E('div', {
			'class': 'mf-page'
		}, [
			E('style', {}, CSS),

			/* 页面头部 */

			E('div', {
				'class': 'mf-hero'
			}, [
				E('div', {
					'class': 'mf-hero-main'
				}, [
					E('div', {
						'class': 'mf-hero-logo'
					}, [
						icon('fan')
					]),

					E('div', {}, [
						E('h2', {}, _('Mini Fan')),

						E('p', {},
							_(
								'ESP32-C2 smart cooling controller'
							)
						)
					])
				]),

				E('div', {
					'class': 'mf-auto-chip'
				}, _('AUTO REFRESH ON'))
			]),

			/* 状态卡片 */

			E('div', {
				'class': 'mf-status-grid'
			}, [
				statusCard(
					'mf-online',
					'activity',
					_('Online Status'),
					_('Checking…'),
					_('Waiting for device'),
					'cyan'
				),

				statusCard(
					'mf-temperature',
					'thermometer',
					_('Temperature'),
					'--.- °C',
					_('Sensor #1'),
					'blue'
				),

				statusCard(
					'mf-rpm',
					'gauge',
					_('RPM'),
					'----',
					_('Revolutions/min'),
					'purple'
				),

				statusCard(
					'mf-speed',
					'fan',
					_('Fan Speed'),
					formatPercent(config.speed),
					_('Current duty'),
					'green'
				),

				statusCard(
					'mf-mode',
					'mode',
					_('Mode'),

					config.mode === 'auto'
						? _('Auto')
						: _('Manual'),

					config.mode === 'auto'
						? _('Closed loop')
						: _('Direct control'),

					'blue'
				)
			]),

			/* 控制面板与曲线图 */

			E('div', {
				'class': 'mf-main-grid'
			}, [
				E('section', {
					'class': 'mf-card'
				}, [
					sectionTitle(
						'sliders',
						_('Control')
					),

					E('div', {
						'class': 'mf-control-body'
					}, [
						/* 电源 */

						E('div', {
							'class': 'mf-control-row'
						}, [
							E('div', {
								'class': 'mf-control-label'
							}, [
								icon('power'),
								E('span', {}, _('Power'))
							]),

							E('div', {
								'class': 'mf-control-value'
							}, [
								powerSwitch
							])
						]),

						/* 模式 */

						E('div', {
							'class': 'mf-control-row'
						}, [
							E('div', {
								'class': 'mf-control-label'
							}, [
								icon('mode'),
								E('span', {}, _('Mode'))
							]),

							E('div', {
								'class': 'mf-control-value'
							}, [
								E('div', {
									'class': 'mf-segmented'
								}, [
									manualButton,
									autoButton
								])
							])
						]),

						/* 手动风速 */

						E('div', {
							'class': 'mf-control-row'
						}, [
							E('div', {
								'class': 'mf-control-label'
							}, [
								icon('fan'),

								E('span', {},
									_('Fan Speed (Manual)')
								)
							]),

							E('div', {
								'class': 'mf-control-value'
							}, [
								E('div', {
									'class': 'mf-range-wrap'
								}, [
									speedRange,

									E('div', {
										'class': 'mf-value-box',
										'id': 'mf-speed-box'
									},
										formatPercent(
											config.speed
										)
									)
								])
							])
						]),

						/* 目标温度 */

						E('div', {
							'class': 'mf-control-row'
						}, [
							E('div', {
								'class': 'mf-control-label'
							}, [
								icon('thermometer'),

								E('span', {},
									_('Target Temperature')
								)
							]),

							E('div', {
								'class': 'mf-control-value'
							}, [
								E('div', {
									'class': 'mf-input-wrap'
								}, [
									targetInput,

									E('span', {
										'class': 'mf-input-unit'
									}, '°C')
								]),

								E('div', {
									'class': 'mf-help'
								},
									_(
										'Target temperature for Auto mode'
									)
								)
							])
						]),

						/* 刷新间隔 */

						E('div', {
							'class': 'mf-control-row'
						}, [
							E('div', {
								'class': 'mf-control-label'
							}, [
								icon('clock'),

								E('span', {},
									_('Refresh Interval')
								)
							]),

							E('div', {
								'class': 'mf-control-value'
							}, [
								E('div', {
									'class': 'mf-input-wrap'
								}, [
									refreshInput,

									E('span', {
										'class': 'mf-input-unit'
									}, _('seconds'))
								]),

								E('div', {
									'class': 'mf-help'
								},
									_(
										'Reload the page after changing the interval'
									)
								)
							])
						]),

						/* 设备地址 */

						E('div', {
							'class': 'mf-control-row'
						}, [
							E('div', {
								'class': 'mf-control-label'
							}, [
								icon('device'),

								E('span', {},
									_('Device Address')
								)
							]),

							E('div', {
								'class': 'mf-control-value'
							}, [
								hostInput,

								E('div', {
									'class': 'mf-help'
								},
									_(
										'ESP32-C2 IP address or hostname'
									)
								)
							])
						])
					])
				]),

				/* 实时曲线 */

				E('section', {
					'class': 'mf-card mf-chart-card'
				}, [
					sectionTitle(
						'chart',
						_('Live Monitoring'),
						chartButtons
					),

					E('div', {
						'class': 'mf-chart-wrap'
					}, [
						E('canvas', {
							'class': 'mf-chart-canvas',
							'id': 'mf-chart'
						}),

						E('div', {
							'class':
								'mf-chart-empty is-visible',

							'id': 'mf-chart-empty'
						},
							_('Waiting for telemetry data…')
						),

						E('div', {
							'class': 'mf-chart-legend'
						}, [
							E('span', {
								'class': 'mf-legend-item'
							}, [
								E('i', {
									'class': 'mf-legend-dot'
								}),

								_('Temperature (°C)')
							]),

							E('span', {
								'class': 'mf-legend-item'
							}, [
								E('i', {
									'class':
										'mf-legend-dot is-cyan'
								}),

								_('Fan Speed (%)')
							])
						])
					])
				])
			]),

			/* 设备信息与快捷操作 */

			E('div', {
				'class': 'mf-bottom-grid'
			}, [
				E('section', {
					'class': 'mf-card'
				}, [
					sectionTitle(
						'info',
						_('Device Information')
					),

					E('ul', {
						'class': 'mf-info-list'
					}, [
						E('li', {
							'class': 'mf-info-row'
						}, [
							E('span', {
								'class': 'mf-info-key'
							}, _('IP Address')),

							E('span', {
								'class': 'mf-info-value',
								'id': 'mf-info-ip'
							}, config.host)
						]),

						E('li', {
							'class': 'mf-info-row'
						}, [
							E('span', {
								'class': 'mf-info-key'
							}, _('Firmware Version')),

							E('span', {
								'class': 'mf-info-value',
								'id': 'mf-info-firmware'
							}, '--')
						]),

						E('li', {
							'class': 'mf-info-row'
						}, [
							E('span', {
								'class': 'mf-info-key'
							}, _('Wi-Fi Signal')),

							E('span', {
								'class': 'mf-info-value',
								'id': 'mf-info-rssi'
							}, '-- dBm')
						]),

						E('li', {
							'class': 'mf-info-row'
						}, [
							E('span', {
								'class': 'mf-info-key'
							}, _('Uptime')),

							E('span', {
								'class': 'mf-info-value',
								'id': 'mf-info-uptime'
							}, '--')
						]),

						E('li', {
							'class': 'mf-info-row'
						}, [
							E('span', {
								'class': 'mf-info-key'
							}, _('Last Update')),

							E('span', {
								'class': 'mf-info-value',
								'id': 'mf-info-update'
							}, _('Never'))
						])
					])
				]),

				E('section', {
					'class': 'mf-card'
				}, [
					sectionTitle(
						'bolt',
						_('Quick Actions')
					),

					E('div', {
						'class': 'mf-actions-body'
					}, [
						E('p', {
							'class':
								'mf-actions-description'
						},
							_(
								'Perform common actions for your Mini Fan device.'
							)
						),

						E('div', {
							'class': 'mf-action-grid'
						}, [
							E('button', {
								'class': 'mf-action',
								'id': 'mf-action-refresh',
								'type': 'button',

								'click':
									L.bind(
										this.handleRefresh,
										this
									)
							}, [
								icon('refresh'),

								E('span', {
									'class':
										'mf-action-copy'
								}, [
									E('span', {
										'class':
											'mf-action-title'
									}, _('Refresh')),

									E('span', {
										'class':
											'mf-action-subtitle'
									}, _('Update data'))
								])
							]),

							E('button', {
								'class':
									'mf-action is-apply',

								'id': 'mf-action-apply',
								'type': 'button',

								'click':
									L.bind(
										this.handleApply,
										this
									)
							}, [
								icon('check'),

								E('span', {
									'class':
										'mf-action-copy'
								}, [
									E('span', {
										'class':
											'mf-action-title'
									}, _('Apply')),

									E('span', {
										'class':
											'mf-action-subtitle'
									}, _('Save changes'))
								])
							]),

							E('button', {
								'class':
									'mf-action is-test',

								'id': 'mf-action-test',
								'type': 'button',

								'click':
									L.bind(
										this.handleTestConnection,
										this
									)
							}, [
								icon('antenna'),

								E('span', {
									'class':
										'mf-action-copy'
								}, [
									E('span', {
										'class':
											'mf-action-title'
									},
										_('Test Connection')
									),

									E('span', {
										'class':
											'mf-action-subtitle'
									}, _('Check device'))
								])
							])
						])
					])
				])
			]),

			E('div', {
				'class': 'mf-footer'
			}, [
				_('Mini Fan LuCI Plugin v1.0.0'),
				E('span', {}, '•'),
				_('Designed for Argon Theme')
			])
		]);

		this.root = root;

		this.refs = {
			powerSwitch: powerSwitch,
			manualButton: manualButton,
			autoButton: autoButton,
			speedRange: speedRange,
			targetInput: targetInput,
			refreshInput: refreshInput,
			hostInput: hostInput,

			chart:
				root.querySelector('#mf-chart'),

			chartEmpty:
				root.querySelector('#mf-chart-empty'),

			refreshButton:
				root.querySelector(
					'#mf-action-refresh'
				),

			applyButton:
				root.querySelector(
					'#mf-action-apply'
				),

			testButton:
				root.querySelector(
					'#mf-action-test'
				)
		};

		window.requestAnimationFrame(
			L.bind(this.drawChart, this)
		);

		window.addEventListener(
			'resize',
			L.bind(this.drawChart, this)
		);

		poll.add(
			L.bind(this.refreshStatus, this),
			config.refreshInterval
		);

		this.refreshStatus();

		return root;
	},

	/* ========================= 模拟数据 ========================= */

	makeDemoStatus: function() {
		var time = Date.now() / 1000;

		var temperature =
			42 +
			Math.sin(time / 12) * 2.6 +
			Math.sin(time / 4) * .4;

		var speed = clamp(
			38 + Math.sin(time / 10) * 12,
			15,
			90
		);

		return {
			online: true,
			power: true,
			temperature: temperature,
			rpm: 650 + speed * 19,
			speed: speed,
			mode: 'auto',
			ip: this.config.host,
			firmware: 'v1.0.0-demo',
			rssi: -48,

			uptime:
				86400 +
				Math.floor(time % 36000)
		};
	},

	normalizeStatus: function(data) {
		data = data || {};

		return {
			online: boolValue(
				data.online !== undefined
					? data.online
					: data.success
			),

			power: boolValue(
				data.power !== undefined
					? data.power
					: this.state.power
			),

			temperature: numberValue(
				data.temperature !== undefined
					? data.temperature
					: data.temp,
				NaN
			),

			rpm: numberValue(data.rpm, NaN),

			speed: clamp(
				numberValue(
					data.speed !== undefined
						? data.speed
						: data.duty,
					this.state.speed
				),
				0,
				100
			),

			mode:
				(data.mode || this.state.mode) === 'auto'
					? 'auto'
					: 'manual',

			ip:
				data.ip ||
				data.address ||
				this.refs.hostInput.value ||
				this.config.host,

			firmware:
				data.firmware ||
				data.version ||
				'--',

			rssi: numberValue(data.rssi, NaN),
			uptime: numberValue(data.uptime, 0),
			lastUpdate: Date.now()
		};
	},

	/* ========================= 状态刷新 ========================= */

	refreshStatus: function() {
		var self = this;

		if (!this.root || this.refreshing)
			return Promise.resolve();

		this.refreshing = true;
		this.setButtonBusy(
			this.refs.refreshButton,
			true
		);

		var request = DEMO_MODE
			? Promise.resolve(this.makeDemoStatus())
			: callStatus();

		return request
			.then(function(data) {
				var status =
					self.normalizeStatus(data);

				self.state = status;
				self.updateDashboard(status);
				self.pushHistory(status);
			})
			.catch(function(error) {
				self.state.online = false;
				self.state.lastUpdate = Date.now();

				self.updateDashboard(
					self.state
				);

				console.warn(
					'Mini Fan status request failed:',
					error
				);
			})
			.then(function() {
				self.refreshing = false;

				self.setButtonBusy(
					self.refs.refreshButton,
					false
				);
			});
	},

	updateDashboard: function(status) {
		var onlineValue =
			this.root.querySelector(
				'#mf-online-value'
			);

		var onlineSubtitle =
			this.root.querySelector(
				'#mf-online-subtitle'
			);

		var onlineCard =
			onlineValue.closest(
				'.mf-status-card'
			);

		onlineCard.classList.toggle(
			'mf-offline',
			!status.online
		);

		onlineValue.textContent =
			status.online
				? _('Online')
				: _('Offline');

		onlineSubtitle.textContent =
			status.online
				? _('Connected')
				: _('Device unreachable');

		this.root.querySelector(
			'#mf-temperature-value'
		).textContent =
			formatTemperature(
				status.temperature
			);

		this.root.querySelector(
			'#mf-rpm-value'
		).textContent =
			formatRpm(status.rpm);

		this.root.querySelector(
			'#mf-speed-value'
		).textContent =
			formatPercent(status.speed);

		this.root.querySelector(
			'#mf-mode-value'
		).textContent =
			status.mode === 'auto'
				? _('Auto')
				: _('Manual');

		this.root.querySelector(
			'#mf-mode-subtitle'
		).textContent =
			status.mode === 'auto'
				? _('Closed loop')
				: _('Direct control');

		this.root.querySelector(
			'#mf-info-ip'
		).textContent =
			status.ip || '--';

		this.root.querySelector(
			'#mf-info-firmware'
		).textContent =
			status.firmware || '--';

		var rssiNode =
			this.root.querySelector(
				'#mf-info-rssi'
			);

		rssiNode.textContent =
			formatRssi(status.rssi);

		rssiNode.classList.toggle(
			'is-good',
			isFinite(status.rssi) &&
				status.rssi >= -67
		);

		this.root.querySelector(
			'#mf-info-uptime'
		).textContent =
			status.uptime
				? formatUptime(status.uptime)
				: '--';

		this.root.querySelector(
			'#mf-info-update'
		).textContent =
			status.lastUpdate
				? new Date(
					status.lastUpdate
				).toLocaleTimeString()
				: _('Never');

		this.refs.powerSwitch.classList.toggle(
			'is-on',
			status.power
		);

		this.refs.powerSwitch.setAttribute(
			'aria-checked',
			status.power ? 'true' : 'false'
		);

		this.refs.manualButton.classList.toggle(
			'is-active',
			status.mode === 'manual'
		);

		this.refs.autoButton.classList.toggle(
			'is-active',
			status.mode === 'auto'
		);

		this.refs.speedRange.disabled =
			status.mode === 'auto';

		this.refs.speedRange.value =
			String(Math.round(status.speed));

		this.refs.speedRange.style.setProperty(
			'--mf-range',
			Math.round(status.speed) + '%'
		);

		this.root.querySelector(
			'#mf-speed-box'
		).textContent =
			formatPercent(status.speed);
	},

	/* ========================= 历史与曲线 ========================= */

	pushHistory: function(status) {
		if (
			!status.online ||
			!isFinite(status.temperature) ||
			!isFinite(status.speed)
		)
			return;

		this.history.push({
			time:
				status.lastUpdate ||
				Date.now(),

			temperature:
				status.temperature,

			speed:
				status.speed
		});

		var cutoff =
			Date.now() - 86400000;

		this.history =
			this.history.filter(
				function(item) {
					return item.time >= cutoff;
				}
			);

		if (this.history.length > 5000) {
			this.history =
				this.history.slice(
					this.history.length - 5000
				);
		}

		this.drawChart();
	},

	drawChart: function() {
		if (
			!this.refs ||
			!this.refs.chart
		)
			return;

		var canvas = this.refs.chart;

		var width = Math.max(
			320,
			Math.floor(
				canvas.clientWidth || 640
			)
		);

		var height = Math.max(
			220,
			Math.floor(
				canvas.clientHeight || 252
			)
		);

		var ratio =
			window.devicePixelRatio || 1;

		if (
			canvas.width !==
				Math.floor(width * ratio) ||
			canvas.height !==
				Math.floor(height * ratio)
		) {
			canvas.width =
				Math.floor(width * ratio);

			canvas.height =
				Math.floor(height * ratio);
		}

		var context =
			canvas.getContext('2d');

		context.setTransform(
			ratio,
			0,
			0,
			ratio,
			0,
			0
		);

		context.clearRect(
			0,
			0,
			width,
			height
		);

		var now = Date.now();
		var cutoff = now - this.chartRange;

		var data = this.history.filter(
			function(item) {
				return item.time >= cutoff;
			}
		);

		this.refs.chartEmpty.classList.toggle(
			'is-visible',
			data.length < 2
		);

		var padding = {
			left: 42,
			right: 42,
			top: 18,
			bottom: 30
		};

		var plotWidth =
			width -
			padding.left -
			padding.right;

		var plotHeight =
			height -
			padding.top -
			padding.bottom;

		context.font = '10px sans-serif';
		context.lineWidth = 1;

		context.strokeStyle =
			'rgba(120, 139, 173, .16)';

		context.fillStyle =
			'rgba(112, 127, 157, .82)';

		/* 横向网格 */

		for (var i = 0; i <= 4; i++) {
			var y =
				padding.top +
				plotHeight * i / 4;

			context.beginPath();
			context.moveTo(padding.left, y);
			context.lineTo(
				width - padding.right,
				y
			);
			context.stroke();

			context.textAlign = 'right';
			context.textBaseline = 'middle';

			context.fillText(
				String(80 - i * 20),
				padding.left - 8,
				y
			);

			context.textAlign = 'left';

			context.fillText(
				String(100 - i * 25),
				width - padding.right + 8,
				y
			);
		}

		/* 纵向时间网格 */

		for (
			var timeIndex = 0;
			timeIndex <= 6;
			timeIndex++
		) {
			var x =
				padding.left +
				plotWidth *
				timeIndex /
				6;

			context.beginPath();
			context.moveTo(x, padding.top);

			context.lineTo(
				x,
				height - padding.bottom
			);

			context.stroke();

			context.textAlign = 'center';
			context.textBaseline = 'top';

			context.fillText(
				timeLabel(
					cutoff +
					this.chartRange *
						timeIndex /
						6
				),
				x,
				height -
					padding.bottom +
					9
			);
		}

		context.textAlign = 'left';
		context.textBaseline = 'top';
		context.fillText('°C', 6, 4);

		context.textAlign = 'right';
		context.fillText('%', width - 6, 4);

		if (data.length < 2)
			return;

		function pointX(item) {
			return (
				padding.left +
				clamp(
					(item.time - cutoff) /
						(now - cutoff),
					0,
					1
				) *
					plotWidth
			);
		}

		function temperatureY(item) {
			return (
				padding.top +
				(
					1 -
					clamp(
						item.temperature / 80,
						0,
						1
					)
				) *
					plotHeight
			);
		}

		function speedY(item) {
			return (
				padding.top +
				(
					1 -
					clamp(
						item.speed / 100,
						0,
						1
					)
				) *
					plotHeight
			);
		}

		function drawSeries(
			yFunction,
			color,
			fillTop,
			fillBottom
		) {
			var gradient =
				context.createLinearGradient(
					0,
					padding.top,
					0,
					height - padding.bottom
				);

			gradient.addColorStop(
				0,
				fillTop
			);

			gradient.addColorStop(
				1,
				fillBottom
			);

			/* 填充区域 */

			context.beginPath();

			context.moveTo(
				pointX(data[0]),
				height - padding.bottom
			);

			for (
				var j = 0;
				j < data.length;
				j++
			) {
				context.lineTo(
					pointX(data[j]),
					yFunction(data[j])
				);
			}

			context.lineTo(
				pointX(
					data[data.length - 1]
				),
				height - padding.bottom
			);

			context.closePath();
			context.fillStyle = gradient;
			context.fill();

			/* 曲线 */

			context.beginPath();

			for (
				var k = 0;
				k < data.length;
				k++
			) {
				var pointPositionX =
					pointX(data[k]);

				var pointPositionY =
					yFunction(data[k]);

				if (k === 0) {
					context.moveTo(
						pointPositionX,
						pointPositionY
					);
				}
				else {
					context.lineTo(
						pointPositionX,
						pointPositionY
					);
				}
			}

			context.strokeStyle = color;
			context.lineWidth = 2;
			context.stroke();
		}

		drawSeries(
			temperatureY,
			'#2678ff',
			'rgba(38, 120, 255, .16)',
			'rgba(38, 120, 255, 0)'
		);

		drawSeries(
			speedY,
			'#12c9c3',
			'rgba(18, 201, 195, .15)',
			'rgba(18, 201, 195, 0)'
		);
	},

	handleChartRange: function(event) {
		var button = event.currentTarget;

		var buttons =
			button.parentNode.querySelectorAll(
				'button'
			);

		for (
			var i = 0;
			i < buttons.length;
			i++
		) {
			buttons[i].classList.toggle(
				'is-active',
				buttons[i] === button
			);
		}

		this.chartRange = numberValue(
			button.getAttribute('data-range'),
			3600000
		);

		this.drawChart();
	},

	/* ========================= 控制事件 ========================= */

	handleSpeedInput: function(event) {
		var value = clamp(
			numberValue(
				event.currentTarget.value,
				0
			),
			0,
			100
		);

		event.currentTarget.style.setProperty(
			'--mf-range',
			value + '%'
		);

		this.root.querySelector(
			'#mf-speed-box'
		).textContent =
			formatPercent(value);

		this.root.querySelector(
			'#mf-speed-value'
		).textContent =
			formatPercent(value);
	},

	handleSpeedCommit: function(event) {
		var self = this;

		var speed = clamp(
			numberValue(
				event.currentTarget.value,
				0
			),
			0,
			100
		);

		this.state.speed = speed;

		if (DEMO_MODE)
			return Promise.resolve();

		return callSetSpeed(speed)
			.catch(function() {
				return callControl(
					self.state.power,
					self.state.mode,
					speed,
					numberValue(
						self.refs.targetInput.value,
						45
					)
				);
			})
			.catch(function(error) {
				notify(
					_(
						'Unable to set fan speed: %s'
					).format(
						error.message || error
					),
					'danger'
				);
			});
	},

	handlePowerToggle: function() {
		var self = this;
		var previous = this.state.power;
		var next = !previous;

		this.state.power = next;

		this.refs.powerSwitch.classList.toggle(
			'is-on',
			next
		);

		this.refs.powerSwitch.setAttribute(
			'aria-checked',
			next ? 'true' : 'false'
		);

		this.refs.powerSwitch.disabled = true;

		if (DEMO_MODE) {
			this.refs.powerSwitch.disabled = false;
			return Promise.resolve();
		}

		return callSetPower(next)
			.catch(function() {
				return callControl(
					next,
					self.state.mode,
					self.state.speed,
					numberValue(
						self.refs.targetInput.value,
						45
					)
				);
			})
			.catch(function(error) {
				self.state.power = previous;

				self.refs.powerSwitch.classList.toggle(
					'is-on',
					previous
				);

				self.refs.powerSwitch.setAttribute(
					'aria-checked',
					previous
						? 'true'
						: 'false'
				);

				notify(
					_(
						'Unable to change power state: %s'
					).format(
						error.message || error
					),
					'danger'
				);
			})
			.then(function() {
				self.refs.powerSwitch.disabled = false;
			});
	},

	handleModeChange: function(mode) {
		var self = this;
		var previous = this.state.mode;

		if (mode === previous)
			return Promise.resolve();

		this.state.mode = mode;

		this.refs.manualButton.classList.toggle(
			'is-active',
			mode === 'manual'
		);

		this.refs.autoButton.classList.toggle(
			'is-active',
			mode === 'auto'
		);

		this.refs.speedRange.disabled =
			mode === 'auto';

		this.root.querySelector(
			'#mf-mode-value'
		).textContent =
			mode === 'auto'
				? _('Auto')
				: _('Manual');

		this.root.querySelector(
			'#mf-mode-subtitle'
		).textContent =
			mode === 'auto'
				? _('Closed loop')
				: _('Direct control');

		if (DEMO_MODE)
			return Promise.resolve();

		return callSetMode(mode)
			.catch(function() {
				return callControl(
					self.state.power,
					mode,
					self.state.speed,
					numberValue(
						self.refs.targetInput.value,
						45
					)
				);
			})
			.catch(function(error) {
				self.state.mode = previous;

				self.refs.manualButton.classList.toggle(
					'is-active',
					previous === 'manual'
				);

				self.refs.autoButton.classList.toggle(
					'is-active',
					previous === 'auto'
				);

				self.refs.speedRange.disabled =
					previous === 'auto';

				notify(
					_(
						'Unable to change control mode: %s'
					).format(
						error.message || error
					),
					'danger'
				);
			});
	},

	/* ========================= 保存配置 ========================= */

	collectForm: function() {
		return {
			power:
				this.refs.powerSwitch
					.classList
					.contains('is-on'),

			mode:
				this.refs.autoButton
					.classList
					.contains('is-active')
					? 'auto'
					: 'manual',

			speed: clamp(
				numberValue(
					this.refs.speedRange.value,
					50
				),
				0,
				100
			),

			targetTemperature: clamp(
				numberValue(
					this.refs.targetInput.value,
					45
				),
				0,
				100
			),

			refreshInterval: clamp(
				numberValue(
					this.refs.refreshInput.value,
					3
				),
				1,
				60
			),

			host:
				this.refs.hostInput
					.value
					.trim(),

			port:
				this.config.port
		};
	},

	saveConfig: function(values) {
		if (!uci.get('minifan', 'main')) {
			uci.add(
				'minifan',
				'minifan',
				'main'
			);
		}

		uci.set(
			'minifan',
			'main',
			'enabled',
			values.power ? '1' : '0'
		);

		uci.set(
			'minifan',
			'main',
			'mode',
			values.mode
		);

		uci.set(
			'minifan',
			'main',
			'speed',
			String(values.speed)
		);

		uci.set(
			'minifan',
			'main',
			'target_temperature',
			String(values.targetTemperature)
		);

		uci.set(
			'minifan',
			'main',
			'refresh_interval',
			String(values.refreshInterval)
		);

		uci.set(
			'minifan',
			'main',
			'host',
			values.host
		);

		uci.set(
			'minifan',
			'main',
			'port',
			String(values.port)
		);

		return uci.save().then(function() {
			if (
				ui.changes &&
				typeof ui.changes.apply ===
					'function'
			) {
				return ui.changes.apply(true);
			}

			return null;
		});
	},

	handleApply: function() {
		var self = this;
		var values = this.collectForm();

		if (!values.host) {
			notify(
				_(
					'Device address cannot be empty.'
				),
				'danger'
			);

			return Promise.resolve();
		}

		this.setButtonBusy(
			this.refs.applyButton,
			true
		);

		return this.saveConfig(values)
			.then(function() {
				if (DEMO_MODE)
					return null;

				return callControl(
					values.power,
					values.mode,
					values.speed,
					values.targetTemperature
				).catch(function() {
					return Promise.all([
						callSetPower(
							values.power
						).catch(
							function() {
								return null;
							}
						),

						callSetMode(
							values.mode
						).catch(
							function() {
								return null;
							}
						),

						callSetSpeed(
							values.speed
						).catch(
							function() {
								return null;
							}
						)
					]);
				});
			})
			.then(function() {
				self.config = values;
				self.state.power = values.power;
				self.state.mode = values.mode;
				self.state.speed = values.speed;

				notify(
					_(
						'Mini Fan settings have been saved.'
					),
					'info'
				);

				return self.refreshStatus();
			})
			.catch(function(error) {
				notify(
					_(
						'Unable to apply settings: %s'
					).format(
						error.message || error
					),
					'danger'
				);
			})
			.then(function() {
				self.setButtonBusy(
					self.refs.applyButton,
					false
				);
			});
	},

	handleRefresh: function() {
		return this.refreshStatus();
	},

	handleTestConnection: function() {
		var self = this;

		this.setButtonBusy(
			this.refs.testButton,
			true
		);

		if (DEMO_MODE) {
			notify(
				_(
					'Demo mode is active; no device request was sent.'
				),
				'info'
			);

			this.setButtonBusy(
				this.refs.testButton,
				false
			);

			return Promise.resolve();
		}

		return callTestConnection()
			.catch(function() {
				return callStatus();
			})
			.then(function(result) {
				var online = boolValue(
					result &&
					(
						result.online !== undefined
							? result.online
							: result.success
					)
				);

				if (online) {
					notify(
						_(
							'Connection test succeeded.'
						),
						'info'
					);
				}
				else {
					notify(
						_(
							'The device did not report an online state.'
						),
						'warning'
					);
				}
			})
			.catch(function(error) {
				notify(
					_(
						'Connection test failed: %s'
					).format(
						error.message || error
					),
					'danger'
				);
			})
			.then(function() {
				self.setButtonBusy(
					self.refs.testButton,
					false
				);
			});
	},

	setButtonBusy: function(button, busy) {
		if (!button)
			return;

		button.disabled = busy;

		var iconNode =
			button.querySelector(
				'.mf-inline-icon, .mf-section-icon'
			);

		if (iconNode) {
			iconNode.classList.toggle(
				'mf-spin',
				busy
			);
		}
	}
});
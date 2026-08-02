'use strict';
'require view';
'require form';
'require fs';
'require ui';

function listLeds() {
	return fs.list('/sys/class/leds').then(function(entries) {
		var leds = [];

		for (var i = 0; i < entries.length; i++)
			if (entries[i].type === 'directory' || entries[i].type === 'symlink')
				leds.push(entries[i].name);

		return leds.sort();
	}).catch(function() {
		return [];
	});
}

function listNetDevices() {
	return fs.list('/sys/class/net').then(function(entries) {
		var devices = [];

		for (var i = 0; i < entries.length; i++)
			if ((entries[i].type === 'directory' || entries[i].type === 'symlink') &&
			    entries[i].name !== 'lo')
				devices.push(entries[i].name);

		return devices.sort();
	}).catch(function() {
		return [];
	});
}

function addPatternOptions(section, tab, index) {
	var b, t;

	b = section.taboption(tab, form.Value, 'p' + index + '_brightness', _('Brightness %d').format(index));
	b.datatype = 'range(0,255)';
	b.default = (index === 1) ? '255' : '0';
	b.depends('mode', 'pattern');

	t = section.taboption(tab, form.Value, 'p' + index + '_time', _('Time %d (ms)').format(index));
	t.datatype = 'uinteger';
	t.default = (index === 1 || index === 3) ? '500' : '1000';
	t.depends('mode', 'pattern');
}

function addLedValues(option, leds) {
	for (var i = 0; i < leds.length; i++)
		option.value(leds[i]);
}

function validateUniqueLeds(section_id, value) {
	var selected = L.toArray(value);
	var sections = this.section.cfgsections();

	if (selected.length === 0)
		return _('Please select at least one LED.');

	for (var i = 0; i < selected.length; i++) {
		var led = selected[i];

		for (var j = 0; j < sections.length; j++) {
			var other = sections[j];

			if (other === section_id)
				continue;

			if (L.toArray(this.formvalue(other)).indexOf(led) >= 0)
				return _('LED "%s" is already used by another ALED group.').format(led);
		}
	}

	return true;
}

function ledChoicesForSection(option, section_id, cfgvalue) {
	var choices = {};
	var current = L.toArray((cfgvalue != null) ? cfgvalue : option.formvalue(section_id));
	var sections = option.section.cfgsections();
	var used = {};

	for (var i = 0; i < sections.length; i++) {
		var other = sections[i];

		if (other === section_id)
			continue;

		var vals = L.toArray(option.formvalue(other));
		for (var j = 0; j < vals.length; j++)
			used[vals[j]] = true;
	}

	for (var k = 0; k < option.keylist.length; k++) {
		var key = option.keylist[k];

		if (!used[key] || current.indexOf(key) >= 0)
			choices[key] = option.vallist[k];
	}

	return choices;
}

return view.extend({
	load: function() {
		return Promise.all([
			listLeds(),
			listNetDevices()
		]);
	},

	render: function(data) {
		var leds = data[0];
		var netdevs = data[1];
		var m, s, o;

		m = new form.Map('aled', _('ALED'),
			_('Configure single LEDs or LED groups with shared brightness, hardware patterns, and trigger bindings.'));

		s = m.section(form.TypedSection, 'led', _('LED actions'));
		s.anonymous = true;
		s.addremove = true;
		s.sortable = true;

		s.tab('general', _('General'));
		s.tab('pattern', _('Pattern'));
		s.tab('event', _('Binding'));

		o = s.taboption('general', form.Flag, 'enabled', _('Enable'));
		o.default = '1';
		o.rmempty = false;

		o = s.taboption('general', form.Value, 'label', _('Name'));
		o.placeholder = _('Status group');

		o = s.taboption('general', form.MultiValue, 'leds', _('LEDs'));
		o.rmempty = false;
		o.placeholder = 'aw21024:ch0';
		o.display_size = 8;
		o.dropdown_size = 12;
		o.validate = validateUniqueLeds;
		o.renderWidget = function(section_id, option_index, cfgvalue) {
			var value = (cfgvalue != null) ? cfgvalue : this.default;
			var widget = new ui.Dropdown(L.toArray(value),
				ledChoicesForSection(this, section_id, cfgvalue), {
					id: this.cbid(section_id),
					sort: this.keylist,
					multiple: true,
					optional: this.optional || this.rmempty,
					select_placeholder: this.placeholder,
					create: false,
					display_items: this.display_size,
					dropdown_items: this.dropdown_size,
					validate: this.getValidator(section_id),
					disabled: (this.readonly != null) ? this.readonly : this.map.readonly
				});

			return widget.render();
		};
		addLedValues(o, leds);

		o = s.taboption('general', form.ListValue, 'mode', _('Mode'));
		o.default = 'pattern';
		o.value('off', _('Off'));
		o.value('steady', _('Steady brightness'));
		o.value('pattern', _('Hardware pattern'));
		o.value('event', _('Trigger binding'));

		o = s.taboption('general', form.Value, 'brightness', _('Brightness'));
		o.datatype = 'range(0,255)';
		o.default = '255';
		o.depends('mode', 'steady');

		o = s.taboption('pattern', form.Value, 'repeat', _('Repeat'));
		o.datatype = 'integer';
		o.default = '-1';
		o.depends('mode', 'pattern');

		addPatternOptions(s, 'pattern', 0);
		addPatternOptions(s, 'pattern', 1);
		addPatternOptions(s, 'pattern', 2);
		addPatternOptions(s, 'pattern', 3);

		o = s.taboption('pattern', form.DummyValue, '_hint', _('Runtime requirement'));
		o.rawhtml = true;
		o.default = _('The selected LED must expose the pattern trigger and hw_pattern sysfs attribute.');
		o.depends('mode', 'pattern');

		o = s.taboption('event', form.ListValue, 'event_trigger', _('Trigger'));
		o.default = 'none';
		o.value('none', _('None'));
		o.value('default-on', _('Default on'));
		o.value('heartbeat', _('Heartbeat'));
		o.value('timer', _('Timer'));
		o.value('netdev', _('Network device'));
		o.value('mmc0', _('MMC activity'));
		o.value('phy0rx', _('WiFi 0 RX'));
		o.value('phy0tx', _('WiFi 0 TX'));
		o.value('phy0assoc', _('WiFi 0 associated'));
		o.value('phy0radio', _('WiFi 0 radio'));
		o.value('phy1rx', _('WiFi 1 RX'));
		o.value('phy1tx', _('WiFi 1 TX'));
		o.value('phy1assoc', _('WiFi 1 associated'));
		o.value('phy1radio', _('WiFi 1 radio'));
		o.depends('mode', 'event');

		o = s.taboption('event', form.Value, 'delay_on', _('On time (ms)'));
		o.datatype = 'uinteger';
		o.default = '500';
		o.depends({ mode: 'event', event_trigger: 'timer' });

		o = s.taboption('event', form.Value, 'delay_off', _('Off time (ms)'));
		o.datatype = 'uinteger';
		o.default = '500';
		o.depends({ mode: 'event', event_trigger: 'timer' });

		o = s.taboption('event', form.ListValue, 'event_device', _('Device'));
		o.rmempty = false;
		for (var i = 0; i < netdevs.length; i++)
			o.value(netdevs[i]);
		o.depends({ mode: 'event', event_trigger: 'netdev' });

		o = s.taboption('event', form.MultiValue, 'event_mode', _('Network events'));
		o.value('link', _('Link'));
		o.value('tx', _('Transmit'));
		o.value('rx', _('Receive'));
		o.default = [ 'link', 'tx', 'rx' ];
		o.display_size = 3;
		o.dropdown_size = 3;
		o.depends({ mode: 'event', event_trigger: 'netdev' });

		return m.render();
	}
});

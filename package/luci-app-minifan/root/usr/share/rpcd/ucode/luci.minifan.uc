#!/usr/bin/env ucode

'use strict';

const methods = {
	status: {
		call: function() {
			return {
				online: true,
				power: true,
				speed: 50,
				rpm: 2800
			};
		}
	},

	set_speed: {
		args: {
			speed: 0
		},

		call: function(request) {
			const speed = +request.args.speed;

			if (speed < 0 || speed > 100)
				return {
					success: false,
					error: 'Speed must be between 0 and 100'
				};

			return {
				success: true,
				speed: speed
			};
		}
	}
};

return {
	'luci.minifan': methods
};
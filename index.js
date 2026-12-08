// @21yunbox/netlify-plugin-china-optimizer
//
// 1.0.0 adds one item to each production deploy summary: what 21YunBox China Optimizer is,
// and a link to get started. It looks nothing up and sends nothing to 21YunBox.
//
// It runs on onSuccess and never fails a deploy: only our own errors are reported, with
// utils.build.failPlugin (Netlify shows the plugin as failed, not the deploy).
'use strict'

const { shouldShow } = require('./src/contexts')
const messages = require('./src/messages')

module.exports = {
  onSuccess({ utils }) {
    try {
      if (!shouldShow(process.env)) return
      utils.status.show(messages.getStartedItem())
    } catch (error) {
      utils.build.failPlugin(messages.PLUGIN_ERROR, { error })
    }
  },
}

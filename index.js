// @21yunbox/netlify-plugin-china-optimizer
//
// 1.1.0 shows this project's 21YunBox China Optimizer status in each production deploy summary.
// To look it up it sends only the Netlify project ID and the package version. Projects that
// haven't started see how to get started: the extension in the Netlify dashboard first, the web
// form for teams that can't install extensions.
//
// It runs on onSuccess and never fails a deploy: only our own errors are reported, with
// utils.build.failPlugin (Netlify shows the plugin as failed, not the deploy).
'use strict'

const { shouldShow } = require('./src/contexts')
const { lookupStatus } = require('./src/lookup')
const messages = require('./src/messages')
const summary = require('./src/summary')
const { version } = require('./package.json')

module.exports = {
  async onSuccess({ utils }) {
    try {
      const env = process.env
      if (!shouldShow(env)) return
      const offline = summary.isOffline(env)
      const siteId = env.SITE_ID || null
      const lookup = offline
        ? null
        : await lookupStatus({ siteId, version, apiUrl: env.YB_CHINA_OPTIMIZER_API_URL || undefined })
      utils.status.show(
        summary.itemFor({ surface: 'npm', offline, lookup, siteId, host: summary.hostFromUrl(env.URL) }),
      )
    } catch (error) {
      utils.build.failPlugin(messages.PLUGIN_ERROR, { error })
    }
  },
}

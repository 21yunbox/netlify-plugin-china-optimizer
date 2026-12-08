'use strict'

const DEFAULT_CONTEXTS = ['production']

/** YB_CHINA_OPTIMIZER_CONTEXTS: comma-separated deploy contexts, for example "production,deploy-preview". */
function allowedContexts(env = process.env) {
  const list = String(env.YB_CHINA_OPTIMIZER_CONTEXTS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  return list.length ? list : DEFAULT_CONTEXTS
}

/** Netlify sets CONTEXT on every build (production, deploy-preview, branch-deploy, dev). */
function shouldShow(env = process.env) {
  const context = String(env.CONTEXT || 'production').trim()
  return allowedContexts(env).includes(context)
}

module.exports = { DEFAULT_CONTEXTS, allowedContexts, shouldShow }

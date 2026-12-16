# Test: 21YunBox build plugin 1.1.1 on Netlify

A static page that runs `@21yunbox/netlify-plugin-21yunbox-deploy-to-china-cdn` 1.1.1, the plugin's final
version, on Netlify. After a successful deploy, the plugin shows a notice in the deploy summary asking the
site owner to remove it. Used for the test plan of
[netlify/plugins#1530](https://github.com/netlify/plugins/pull/1530).

Deploys to https://yb-legacy-plugin-110-test.netlify.app. Deploy logs:
https://app.netlify.com/projects/yb-legacy-plugin-110-test/deploys

This branch is only a test site. It shares no code with `main`, the 21YunBox China Optimizer plugin that
replaces the old one. The old plugin's code is in
[tobyglei/netlify-plugin-21yunbox-deploy-your-site-to-china-edge](https://github.com/tobyglei/netlify-plugin-21yunbox-deploy-your-site-to-china-edge).

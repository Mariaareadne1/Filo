/**
 * "Your thread" WidgetKit extension, generated into ios/ by
 * @bacons/apple-targets during `npx expo prebuild`.
 *
 * The App Group must match app.json `ios.entitlements` and
 * lib/widget.ts WIDGET_APP_GROUP.
 *
 * @type {import('@bacons/apple-targets/app.plugin').ConfigFunction}
 */
module.exports = (config) => ({
  type: 'widget',
  name: 'FiloWidget',
  displayName: 'Your thread',
  bundleIdentifier: '.widget',
  // containerBackground, accessory families and widgetURL in this form need 17.
  deploymentTarget: '17.0',
  entitlements: {
    'com.apple.security.application-groups':
      config.ios?.entitlements?.['com.apple.security.application-groups'] ?? [
        `group.${config.ios?.bundleIdentifier ?? 'com.anonymous.Filo'}`,
      ],
  },
  // Mirrors design/tokens.ts: red means yours; ink for names.
  colors: {
    thread: { light: '#D8423A', dark: '#E5554C' },
    ink: { light: '#17181A', dark: '#F3F3F1' },
    inkSecondary: { light: '#5D5E61', dark: '#BDBDBA' },
    $accent: { light: '#D8423A', dark: '#E5554C' },
  },
});

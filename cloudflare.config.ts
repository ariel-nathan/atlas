// cf deploy ./dist publishes only the files produced by npm run build.
// No server code, bindings, credentials or third-party analytics.
export default {
  worker: {
    name: 'atlas-jerusalem',
    compatibilityDate: '2026-12-01',
    domains: ['atlas.arielnathan.com'],
    workersDev: false,
    previewUrls: false,
  },
}

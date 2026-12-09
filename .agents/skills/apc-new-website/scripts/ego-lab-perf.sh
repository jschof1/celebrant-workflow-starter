#!/bin/zsh
# Lighthouse-style lab estimate in Ego Browser, for when Lighthouse/PSI cannot run (Lighthouse needs headless Chrome).
# Applies Lighthouse throttling (mobile: 4x CPU, 150 ms RTT, 1.6 Mbps) and its v10 scoring curves to FCP, LCP, TBT and CLS.
# Report results as an estimate, never as an official Lighthouse score. TBT here counts every long task in the 6 s window.
# usage: ego-lab-perf.sh <url> <mobile|desktop> [runs] [task space name]
URL="$1" MODE="$2" RUNS="${3:-3}" SPACE="${4:-celebrant site perf}"
ego-browser nodejs <<EOF 2>&1 | grep -v notice
const task = await taskSpace('$SPACE')
const page = (await task.pages())[0] ?? await task.newPage()
const mobile = '$MODE' === 'mobile'
await page.cdp('Network.enable')
await page.cdp('Network.setCacheDisabled', { cacheDisabled: true })
await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
if (mobile) {
  await page.cdp('Emulation.setDeviceMetricsOverride', { width: 412, height: 823, deviceScaleFactor: 1.75, mobile: true })
  await page.cdp('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1638400 / 8 * 1.0, uploadThroughput: 750000 / 8 })
  await page.cdp('Emulation.setCPUThrottlingRate', { rate: 4 })
} else {
  await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1350, height: 940, deviceScaleFactor: 1, mobile: false })
  await page.cdp('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 10240000 / 8, uploadThroughput: 10240000 / 8 })
  await page.cdp('Emulation.setCPUThrottlingRate', { rate: 1 })
}
const obs = "window.__m={lcp:0,cls:0,tbt:0,fcp:0};new PerformanceObserver(l=>{for(const e of l.getEntries())__m.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__m.cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries()){if(e.startTime>0)__m.tbt+=Math.max(0,e.duration-50)}}).observe({type:'longtask',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.name==='first-contentful-paint')__m.fcp=e.startTime}).observe({type:'paint',buffered:true});"
const { identifier } = await page.cdp('Page.addScriptToEvaluateOnNewDocument', { source: obs })
const logn = (v, p10, med) => { // Lighthouse log-normal scoring
  const erfc = x => { const z = Math.abs(x), t = 1/(1+z/2); const r = t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277))))))))); return x >= 0 ? r : 2 - r }
  const s = Math.log(med) - Math.log(p10), sigma = s / (Math.SQRT2 * 0.9061938024368232)
  return Math.max(0, Math.min(1, erfc((Math.log(v) - Math.log(med)) / (sigma * Math.SQRT2)) / 2)) }
const ref = mobile ? { fcp: [1800, 3000], lcp: [2500, 4000], tbt: [200, 600], cls: [0.1, 0.25] } : { fcp: [934, 1600], lcp: [1200, 2400], tbt: [150, 350], cls: [0.1, 0.25] }
const results = []
for (let i = 0; i < $RUNS; i++) {
  await page.goto('about:blank')
  await page.goto('$URL', { waitUntil: 'load', timeout: 90000 })
  await page.waitForTimeout(6000)
  const m = await page.evaluate("(() => { const r = performance.getEntriesByType('resource'), n = performance.getEntriesByType('navigation')[0]; return { ...__m, bytes: r.reduce((a, e) => a + (e.transferSize || 0), 0) + (n ? n.transferSize : 0), imgBytes: r.filter(e => e.initiatorType === 'img' || /\\\\.(avif|webp|jpe?g|png)/.test(e.name)).reduce((a, e) => a + (e.transferSize || 0), 0), reqs: r.length + 1 } })()")
  const score = 0.10 * logn(Math.max(m.fcp, 1), ...ref.fcp) + 0.10 * logn(Math.max(m.fcp, 1) * 1.15, mobile ? 3387 : 1311, mobile ? 5800 : 2300) + 0.25 * logn(Math.max(m.lcp, 1), ...ref.lcp) + 0.30 * logn(Math.max(m.tbt, 1), ...ref.tbt) + 0.25 * (m.cls <= 0 ? 1 : logn(m.cls, ...ref.cls))
  results.push({ fcp: Math.round(m.fcp), lcp: Math.round(m.lcp), tbt: Math.round(m.tbt), cls: +m.cls.toFixed(3), kb: Math.round(m.bytes / 1024), imgKb: Math.round(m.imgBytes / 1024), reqs: m.reqs, est: Math.round(score * 100) })
}
cliLog('$MODE $URL ' + JSON.stringify(results))
await page.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier })
await page.cdp('Emulation.setCPUThrottlingRate', { rate: 1 })
await page.cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
await page.cdp('Network.setCacheDisabled', { cacheDisabled: false })
await page.cdp('Emulation.clearDeviceMetricsOverride')
EOF

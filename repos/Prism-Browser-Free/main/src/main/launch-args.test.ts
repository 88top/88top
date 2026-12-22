import { describe, expect, it } from 'vitest'
import { defaultProfileDraft } from '../shared/defaults'
import type { BrowserProfile, FingerprintConfig, ProxyCheckSummary } from '../shared/types'
import { buildLaunchArgs, profileWindowName } from './launch-args'

const PROFILE_ID = '11111111-2222-3333-4444-555555555555'
const USER_DATA_DIR = 'C:\\Users\\demo\\vault\\profiles\\11111111-2222-3333-4444-555555555555'

function makeProfile(
  overrides: Partial<BrowserProfile> = {},
  fingerprint: Partial<FingerprintConfig> = {}
): BrowserProfile {
  const draft = defaultProfileDraft()
  return {
    ...draft,
    id: PROFILE_ID,
    serialNumber: 7,
    name: '环境 7',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    status: 'closed',
    favorite: false,
    ...overrides,
    fingerprint: {
      seed: 305419896,
      hardwareProfileId: 'legacy-custom',
      platform: 'windows',
      platformVersion: '10.0.19045',
      brand: 'Chrome',
      brandVersion: '',
      hardwareConcurrency: 8,
      language: 'zh-CN',
      acceptLanguages: 'zh-CN,zh,en-US,en',
      timezone: 'Asia/Shanghai',
      webrtcPolicy: 'proxy_only',
      networkIdentityMode: 'manual',
      proxyExitPolicy: 'block',
      screenWidth: 1440,
      screenHeight: 900,
      disabledSpoofing: [],
      ...fingerprint
    }
  }
}

const baseOptions = { userDataDir: USER_DATA_DIR }

const baseArgs = [
  `--user-data-dir=${USER_DATA_DIR}`,
  '--fingerprint=305419896',
  '--fingerprint-platform=windows',
  '--fingerprint-brand=Chrome',
  '--fingerprint-hardware-concurrency=8',
  '--fingerprint-screen-width=1440',
  '--fingerprint-screen-height=900',
  '--fingerprint-language=zh-CN',
  '--lang=zh-CN',
  '--accept-lang=zh-CN,zh,en-US,en',
  '--timezone=Asia/Shanghai',
  '--window-size=1440,900',
  '--window-name=[7] 环境 7',
  '--prism-profile-serial=7',
  `--prism-profile-id=${PROFILE_ID}`,
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-background-mode',
  '--disable-background-networking',
  '--disable-component-update',
  '--fingerprint-platform-version=10.0.19045',
  '--disable-non-proxied-udp',
  '--webrtc-ip-handling-policy=disable_non_proxied_udp',
  'https://browserleaks.com/'
]

describe('buildLaunchArgs', () => {
  it('builds the base fingerprint arguments and appends start URLs', () => {
    expect(buildLaunchArgs(makeProfile(), baseOptions)).toEqual(baseArgs)
  })

  it('uses custom window size and position only in custom window mode', () => {
    const custom = makeProfile({ window: { mode: 'custom', x: 40, y: 60, width: 1200, height: 800 } })
    const args = buildLaunchArgs(custom, baseOptions)
    expect(args).toContain('--window-size=1200,800')
    expect(args).toContain('--window-position=40,60')

    const auto = buildLaunchArgs(makeProfile(), baseOptions)
    expect(auto.some((arg) => arg.startsWith('--window-position='))).toBe(false)
  })

  it('lets the fingerprint kernel version override the brand version', () => {
    const profile = makeProfile({}, { brandVersion: '142.0.0.0' })
    expect(buildLaunchArgs(profile, baseOptions)).toContain('--fingerprint-brand-version=142.0.0.0')
    expect(buildLaunchArgs(profile, { ...baseOptions, fingerprintKernel: true, engineVersion: '144.0.8123.5' }))
      .toContain('--fingerprint-brand-version=144.0.8123.5')
  })

  it('applies WebRTC policy flags for proxy_only, public_only and default', () => {
    const proxyOnly = buildLaunchArgs(makeProfile({}, { webrtcPolicy: 'proxy_only' }), baseOptions)
    expect(proxyOnly).toEqual(expect.arrayContaining([
      '--disable-non-proxied-udp',
      '--webrtc-ip-handling-policy=disable_non_proxied_udp'
    ]))
    expect(proxyOnly).not.toContain('--webrtc-ip-handling-policy=default_public_interface_only')

    const publicOnly = buildLaunchArgs(makeProfile({}, { webrtcPolicy: 'public_only' }), baseOptions)
    expect(publicOnly).toContain('--webrtc-ip-handling-policy=default_public_interface_only')
    expect(publicOnly).not.toContain('--disable-non-proxied-udp')
    expect(publicOnly).not.toContain('--webrtc-ip-handling-policy=disable_non_proxied_udp')

    const relaxed = buildLaunchArgs(makeProfile({}, { webrtcPolicy: 'default' }), baseOptions)
    expect(relaxed.some((arg) => arg.startsWith('--webrtc-ip-handling-policy='))).toBe(false)
    expect(relaxed).not.toContain('--disable-non-proxied-udp')
  })

  it('adds proxy flags only when a proxy URL is configured', () => {
    const withProxy = buildLaunchArgs(makeProfile(), { ...baseOptions, proxyUrl: 'http://127.0.0.1:43111' })
    expect(withProxy).toEqual(expect.arrayContaining([
      '--disable-quic',
      '--dns-prefetch-disable',
      '--no-pings',
      '--proxy-server=http://127.0.0.1:43111',
      '--proxy-bypass-list=localhost;127.0.0.1'
    ]))

    const direct = buildLaunchArgs(makeProfile(), baseOptions)
    expect(direct.some((arg) => arg.startsWith('--proxy-server=') || arg.startsWith('--proxy-bypass-list='))).toBe(false)
    expect(direct).not.toContain('--disable-quic')
    expect(direct).not.toContain('--dns-prefetch-disable')
    expect(direct).not.toContain('--no-pings')
  })

  it('derives language, timezone and location from a verified proxy identity', () => {
    const check: ProxyCheckSummary = {
      ok: true,
      latencyMs: 20,
      ip: '203.0.113.10',
      countryCode: 'JP',
      timezone: 'Asia/Tokyo',
      latitude: 35.6762,
      longitude: 139.6503,
      accuracyMeters: 1200,
      checkedAt: '2026-12-21T00:00:00.000Z'
    }
    const profile = makeProfile({}, { networkIdentityMode: 'proxy' })
    const args = buildLaunchArgs(profile, { ...baseOptions, proxyIdentity: check })
    expect(args).toEqual(expect.arrayContaining([
      '--fingerprint-language=ja-JP',
      '--lang=ja-JP',
      '--accept-lang=ja-JP,ja,en-US,en',
      '--timezone=Asia/Tokyo',
      '--fingerprint-location=35.6762,139.6503,1200'
    ]))
    expect(args).not.toContain('--timezone=Asia/Shanghai')
  })

  it('falls back to manual identity on geo conflict unless explicitly allowed', () => {
    const check: ProxyCheckSummary = {
      ok: true,
      latencyMs: 20,
      ip: '203.0.113.10',
      countryCode: 'JP',
      timezone: 'Asia/Tokyo',
      latitude: 35.6762,
      longitude: 139.6503,
      geoConfidence: 'conflict',
      checkedAt: '2026-12-21T00:00:00.000Z'
    }
    const profile = makeProfile({}, { networkIdentityMode: 'proxy' })
    const fallback = buildLaunchArgs(profile, { ...baseOptions, proxyIdentity: check })
    expect(fallback).toEqual(expect.arrayContaining(['--fingerprint-language=zh-CN', '--timezone=Asia/Shanghai']))
    expect(fallback.some((arg) => arg.startsWith('--fingerprint-location='))).toBe(false)

    const allowed = buildLaunchArgs(profile, { ...baseOptions, proxyIdentity: check, allowGeoConflict: true })
    expect(allowed).toContain('--timezone=Asia/Tokyo')
    // No accuracy reported -> the default 25km radius is used.
    expect(allowed).toContain('--fingerprint-location=35.6762,139.6503,25000')
  })

  it('appends spoofing, render identity, debugging and extension flags', () => {
    const profile = makeProfile({}, { disabledSpoofing: ['canvas', 'audio'], renderIdentityVersion: 4 })
    const args = buildLaunchArgs(profile, {
      ...baseOptions,
      remoteDebuggingPort: 9222,
      extensionPaths: ['C:\\ext\\one', 'C:\\ext\\two']
    })
    expect(args).toEqual(expect.arrayContaining([
      '--disable-spoofing=canvas,audio',
      '--fingerprint-render-identity=v4',
      '--remote-debugging-port=9222',
      '--load-extension=C:\\ext\\one,C:\\ext\\two'
    ]))
  })

  it('borrows host hardware values for host-matched profiles', () => {
    const profile = makeProfile({}, { hardwareProfileId: 'windows-host', hardwareConcurrency: 4, platformVersion: '6.1.0' })
    const args = buildLaunchArgs(profile, {
      ...baseOptions,
      hostHardwareConcurrency: 16,
      hostPlatformVersion: '10.0.22631'
    })
    expect(args).toContain('--fingerprint-hardware-concurrency=16')
    expect(args).toContain('--fingerprint-platform-version=10.0.22631')
    expect(args).toContain('--disable-spoofing=font,audio,canvas,clientrects,gpu')
  })
})

describe('profileWindowName', () => {
  it('sanitizes control characters and collapses whitespace', () => {
    expect(profileWindowName({ serialNumber: 3, name: '  My\n\tProfile  ' })).toBe('[3] My Profile')
  })

  it('truncates to 60 characters and falls back when the name is empty', () => {
    expect(profileWindowName({ serialNumber: 12, name: 'x'.repeat(80) })).toBe(`[12] ${'x'.repeat(60)}`)
    expect(profileWindowName({ serialNumber: 5, name: '\u0001\u0002  ' })).toBe('[5] Prism 环境')
  })
})

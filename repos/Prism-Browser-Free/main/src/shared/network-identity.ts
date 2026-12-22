import type { FingerprintConfig, ProxyTestResult } from './types'

export const GEOIP_CONFLICT_CONFIRMATION_PREFIX = '[PRISM_GEOIP_CONFLICT_CONFIRMATION_REQUIRED]'

export interface NetworkIdentityOptions {
  allowGeoConflict?: boolean
}

export interface NetworkIdentity {
  language: string
  acceptLanguages: string
  timezone: string
  latitude?: number
  longitude?: number
  accuracyMeters?: number
  source: 'manual' | 'proxy'
}

const COUNTRY_LOCALES: Record<string, { language: string; acceptLanguages: string }> = {
  AD: { language: 'ca-AD', acceptLanguages: 'ca-AD,ca,en-US,en' },
  AE: { language: 'ar-AE', acceptLanguages: 'ar-AE,ar,en-US,en' },
  AF: { language: 'fa-AF', acceptLanguages: 'fa-AF,fa,en-US,en' },
  AG: { language: 'en-AG', acceptLanguages: 'en-AG,en' },
  AI: { language: 'en-AI', acceptLanguages: 'en-AI,en' },
  AL: { language: 'sq-AL', acceptLanguages: 'sq-AL,sq,en-US,en' },
  AM: { language: 'hy-AM', acceptLanguages: 'hy-AM,hy,en-US,en' },
  AO: { language: 'pt-AO', acceptLanguages: 'pt-AO,pt,en-US,en' },
  AQ: { language: 'en-AQ', acceptLanguages: 'en-AQ,en' },
  AR: { language: 'es-AR', acceptLanguages: 'es-AR,es,en-US,en' },
  AS: { language: 'sm-AS', acceptLanguages: 'sm-AS,sm,en-US,en' },
  AT: { language: 'de-AT', acceptLanguages: 'de-AT,de,en-US,en' },
  AU: { language: 'en-AU', acceptLanguages: 'en-AU,en' },
  AW: { language: 'nl-AW', acceptLanguages: 'nl-AW,nl,en-US,en' },
  AX: { language: 'sv-AX', acceptLanguages: 'sv-AX,sv,en-US,en' },
  AZ: { language: 'az-AZ', acceptLanguages: 'az-AZ,az,en-US,en' },
  BA: { language: 'bs-BA', acceptLanguages: 'bs-BA,bs,en-US,en' },
  BB: { language: 'en-BB', acceptLanguages: 'en-BB,en' },
  BD: { language: 'bn-BD', acceptLanguages: 'bn-BD,bn,en-US,en' },
  BE: { language: 'nl-BE', acceptLanguages: 'nl-BE,nl,en-US,en' },
  BF: { language: 'fr-BF', acceptLanguages: 'fr-BF,fr,en-US,en' },
  BG: { language: 'bg-BG', acceptLanguages: 'bg-BG,bg,en-US,en' },
  BH: { language: 'ar-BH', acceptLanguages: 'ar-BH,ar,en-US,en' },
  BI: { language: 'rn-BI', acceptLanguages: 'rn-BI,rn,en-US,en' },
  BJ: { language: 'fr-BJ', acceptLanguages: 'fr-BJ,fr,en-US,en' },
  BL: { language: 'fr-BL', acceptLanguages: 'fr-BL,fr,en-US,en' },
  BM: { language: 'en-BM', acceptLanguages: 'en-BM,en' },
  BN: { language: 'ms-BN', acceptLanguages: 'ms-BN,ms,en-US,en' },
  BO: { language: 'es-BO', acceptLanguages: 'es-BO,es,en-US,en' },
  BQ: { language: 'pap-BQ', acceptLanguages: 'pap-BQ,pap,en-US,en' },
  BR: { language: 'pt-BR', acceptLanguages: 'pt-BR,pt,en-US,en' },
  BS: { language: 'en-BS', acceptLanguages: 'en-BS,en' },
  BT: { language: 'dz-BT', acceptLanguages: 'dz-BT,dz,en-US,en' },
  BV: { language: 'no-BV', acceptLanguages: 'no-BV,no,en-US,en' },
  BW: { language: 'en-BW', acceptLanguages: 'en-BW,en' },
  BY: { language: 'ru-BY', acceptLanguages: 'ru-BY,ru,en-US,en' },
  BZ: { language: 'en-BZ', acceptLanguages: 'en-BZ,en' },
  CA: { language: 'en-CA', acceptLanguages: 'en-CA,en-US,en' },
  CC: { language: 'ms-CC', acceptLanguages: 'ms-CC,ms,en-US,en' },
  CD: { language: 'fr-CD', acceptLanguages: 'fr-CD,fr,en-US,en' },
  CF: { language: 'fr-CF', acceptLanguages: 'fr-CF,fr,en-US,en' },
  CG: { language: 'fr-CG', acceptLanguages: 'fr-CG,fr,en-US,en' },
  CH: { language: 'de-CH', acceptLanguages: 'de-CH,de,en-US,en' },
  CI: { language: 'fr-CI', acceptLanguages: 'fr-CI,fr,en-US,en' },
  CK: { language: 'en-CK', acceptLanguages: 'en-CK,en' },
  CL: { language: 'es-CL', acceptLanguages: 'es-CL,es,en-US,en' },
  CM: { language: 'fr-CM', acceptLanguages: 'fr-CM,fr,en-US,en' },
  CN: { language: 'zh-CN', acceptLanguages: 'zh-CN,zh,en-US,en' },
  CO: { language: 'es-CO', acceptLanguages: 'es-CO,es,en-US,en' },
  CR: { language: 'es-CR', acceptLanguages: 'es-CR,es,en-US,en' },
  CU: { language: 'es-CU', acceptLanguages: 'es-CU,es,en-US,en' },
  CV: { language: 'pt-CV', acceptLanguages: 'pt-CV,pt,en-US,en' },
  CW: { language: 'pap-CW', acceptLanguages: 'pap-CW,pap,en-US,en' },
  CX: { language: 'en-CX', acceptLanguages: 'en-CX,en' },
  CY: { language: 'el-CY', acceptLanguages: 'el-CY,el,en-US,en' },
  CZ: { language: 'cs-CZ', acceptLanguages: 'cs-CZ,cs,en-US,en' },
  DE: { language: 'de-DE', acceptLanguages: 'de-DE,de,en-US,en' },
  DJ: { language: 'fr-DJ', acceptLanguages: 'fr-DJ,fr,en-US,en' },
  DK: { language: 'da-DK', acceptLanguages: 'da-DK,da,en-US,en' },
  DM: { language: 'en-DM', acceptLanguages: 'en-DM,en' },
  DO: { language: 'es-DO', acceptLanguages: 'es-DO,es,en-US,en' },
  DZ: { language: 'ar-DZ', acceptLanguages: 'ar-DZ,ar,en-US,en' },
  EC: { language: 'es-EC', acceptLanguages: 'es-EC,es,en-US,en' },
  EE: { language: 'et-EE', acceptLanguages: 'et-EE,et,en-US,en' },
  EG: { language: 'ar-EG', acceptLanguages: 'ar-EG,ar,en-US,en' },
  EH: { language: 'ar-EH', acceptLanguages: 'ar-EH,ar,en-US,en' },
  ER: { language: 'ti-ER', acceptLanguages: 'ti-ER,ti,en-US,en' },
  ES: { language: 'es-ES', acceptLanguages: 'es-ES,es,en-US,en' },
  ET: { language: 'am-ET', acceptLanguages: 'am-ET,am,en-US,en' },
  FI: { language: 'fi-FI', acceptLanguages: 'fi-FI,fi,en-US,en' },
  FJ: { language: 'en-FJ', acceptLanguages: 'en-FJ,en' },
  FK: { language: 'en-FK', acceptLanguages: 'en-FK,en' },
  FM: { language: 'en-FM', acceptLanguages: 'en-FM,en' },
  FO: { language: 'fo-FO', acceptLanguages: 'fo-FO,fo,en-US,en' },
  FR: { language: 'fr-FR', acceptLanguages: 'fr-FR,fr,en-US,en' },
  GA: { language: 'fr-GA', acceptLanguages: 'fr-GA,fr,en-US,en' },
  GB: { language: 'en-GB', acceptLanguages: 'en-GB,en-US,en' },
  GD: { language: 'en-GD', acceptLanguages: 'en-GD,en' },
  GE: { language: 'ka-GE', acceptLanguages: 'ka-GE,ka,en-US,en' },
  GF: { language: 'fr-GF', acceptLanguages: 'fr-GF,fr,en-US,en' },
  GG: { language: 'en-GG', acceptLanguages: 'en-GG,en' },
  GH: { language: 'en-GH', acceptLanguages: 'en-GH,en' },
  GI: { language: 'en-GI', acceptLanguages: 'en-GI,en' },
  GL: { language: 'kl-GL', acceptLanguages: 'kl-GL,kl,en-US,en' },
  GM: { language: 'en-GM', acceptLanguages: 'en-GM,en' },
  GN: { language: 'fr-GN', acceptLanguages: 'fr-GN,fr,en-US,en' },
  GP: { language: 'fr-GP', acceptLanguages: 'fr-GP,fr,en-US,en' },
  GQ: { language: 'es-GQ', acceptLanguages: 'es-GQ,es,en-US,en' },
  GR: { language: 'el-GR', acceptLanguages: 'el-GR,el,en-US,en' },
  GS: { language: 'en-GS', acceptLanguages: 'en-GS,en' },
  GT: { language: 'es-GT', acceptLanguages: 'es-GT,es,en-US,en' },
  GU: { language: 'en-GU', acceptLanguages: 'en-GU,en' },
  GW: { language: 'pt-GW', acceptLanguages: 'pt-GW,pt,en-US,en' },
  GY: { language: 'en-GY', acceptLanguages: 'en-GY,en' },
  HK: { language: 'zh-HK', acceptLanguages: 'zh-HK,zh-TW,zh,en-US,en' },
  HM: { language: 'en-HM', acceptLanguages: 'en-HM,en' },
  HN: { language: 'es-HN', acceptLanguages: 'es-HN,es,en-US,en' },
  HR: { language: 'hr-HR', acceptLanguages: 'hr-HR,hr,en-US,en' },
  HT: { language: 'ht-HT', acceptLanguages: 'ht-HT,ht,en-US,en' },
  HU: { language: 'hu-HU', acceptLanguages: 'hu-HU,hu,en-US,en' },
  ID: { language: 'id-ID', acceptLanguages: 'id-ID,id,en-US,en' },
  IE: { language: 'en-IE', acceptLanguages: 'en-IE,en' },
  IL: { language: 'he-IL', acceptLanguages: 'he-IL,he,en-US,en' },
  IM: { language: 'en-IM', acceptLanguages: 'en-IM,en' },
  IN: { language: 'en-IN', acceptLanguages: 'en-IN,en' },
  IO: { language: 'en-IO', acceptLanguages: 'en-IO,en' },
  IQ: { language: 'ar-IQ', acceptLanguages: 'ar-IQ,ar,en-US,en' },
  IR: { language: 'fa-IR', acceptLanguages: 'fa-IR,fa,en-US,en' },
  IS: { language: 'is-IS', acceptLanguages: 'is-IS,is,en-US,en' },
  IT: { language: 'it-IT', acceptLanguages: 'it-IT,it,en-US,en' },
  JE: { language: 'en-JE', acceptLanguages: 'en-JE,en' },
  JM: { language: 'en-JM', acceptLanguages: 'en-JM,en' },
  JO: { language: 'ar-JO', acceptLanguages: 'ar-JO,ar,en-US,en' },
  JP: { language: 'ja-JP', acceptLanguages: 'ja-JP,ja,en-US,en' },
  KE: { language: 'sw-KE', acceptLanguages: 'sw-KE,sw,en-US,en' },
  KG: { language: 'ky-KG', acceptLanguages: 'ky-KG,ky,en-US,en' },
  KH: { language: 'km-KH', acceptLanguages: 'km-KH,km,en-US,en' },
  KI: { language: 'en-KI', acceptLanguages: 'en-KI,en' },
  KM: { language: 'ar-KM', acceptLanguages: 'ar-KM,ar,en-US,en' },
  KN: { language: 'en-KN', acceptLanguages: 'en-KN,en' },
  KP: { language: 'ko-KP', acceptLanguages: 'ko-KP,ko,en-US,en' },
  KR: { language: 'ko-KR', acceptLanguages: 'ko-KR,ko,en-US,en' },
  KW: { language: 'ar-KW', acceptLanguages: 'ar-KW,ar,en-US,en' },
  KY: { language: 'en-KY', acceptLanguages: 'en-KY,en' },
  KZ: { language: 'ru-KZ', acceptLanguages: 'ru-KZ,ru,en-US,en' },
  LA: { language: 'lo-LA', acceptLanguages: 'lo-LA,lo,en-US,en' },
  LB: { language: 'ar-LB', acceptLanguages: 'ar-LB,ar,en-US,en' },
  LC: { language: 'en-LC', acceptLanguages: 'en-LC,en' },
  LI: { language: 'de-LI', acceptLanguages: 'de-LI,de,en-US,en' },
  LK: { language: 'si-LK', acceptLanguages: 'si-LK,si,en-US,en' },
  LR: { language: 'en-LR', acceptLanguages: 'en-LR,en' },
  LS: { language: 'st-LS', acceptLanguages: 'st-LS,st,en-US,en' },
  LT: { language: 'lt-LT', acceptLanguages: 'lt-LT,lt,en-US,en' },
  LU: { language: 'fr-LU', acceptLanguages: 'fr-LU,fr,en-US,en' },
  LV: { language: 'lv-LV', acceptLanguages: 'lv-LV,lv,en-US,en' },
  LY: { language: 'ar-LY', acceptLanguages: 'ar-LY,ar,en-US,en' },
  MA: { language: 'ar-MA', acceptLanguages: 'ar-MA,ar,en-US,en' },
  MC: { language: 'fr-MC', acceptLanguages: 'fr-MC,fr,en-US,en' },
  MD: { language: 'ro-MD', acceptLanguages: 'ro-MD,ro,en-US,en' },
  ME: { language: 'sr-ME', acceptLanguages: 'sr-ME,sr,en-US,en' },
  MF: { language: 'fr-MF', acceptLanguages: 'fr-MF,fr,en-US,en' },
  MG: { language: 'mg-MG', acceptLanguages: 'mg-MG,mg,en-US,en' },
  MH: { language: 'en-MH', acceptLanguages: 'en-MH,en' },
  MK: { language: 'mk-MK', acceptLanguages: 'mk-MK,mk,en-US,en' },
  ML: { language: 'bm-ML', acceptLanguages: 'bm-ML,bm,en-US,en' },
  MM: { language: 'my-MM', acceptLanguages: 'my-MM,my,en-US,en' },
  MN: { language: 'mn-MN', acceptLanguages: 'mn-MN,mn,en-US,en' },
  MO: { language: 'zh-MO', acceptLanguages: 'zh-MO,zh,en-US,en' },
  MP: { language: 'en-MP', acceptLanguages: 'en-MP,en' },
  MQ: { language: 'fr-MQ', acceptLanguages: 'fr-MQ,fr,en-US,en' },
  MR: { language: 'ar-MR', acceptLanguages: 'ar-MR,ar,en-US,en' },
  MS: { language: 'en-MS', acceptLanguages: 'en-MS,en' },
  MT: { language: 'mt-MT', acceptLanguages: 'mt-MT,mt,en-US,en' },
  MU: { language: 'fr-MU', acceptLanguages: 'fr-MU,fr,en-US,en' },
  MV: { language: 'dv-MV', acceptLanguages: 'dv-MV,dv,en-US,en' },
  MW: { language: 'en-MW', acceptLanguages: 'en-MW,en' },
  MX: { language: 'es-MX', acceptLanguages: 'es-MX,es,en-US,en' },
  MY: { language: 'ms-MY', acceptLanguages: 'ms-MY,ms,en-US,en' },
  MZ: { language: 'pt-MZ', acceptLanguages: 'pt-MZ,pt,en-US,en' },
  NA: { language: 'en-NA', acceptLanguages: 'en-NA,en' },
  NC: { language: 'fr-NC', acceptLanguages: 'fr-NC,fr,en-US,en' },
  NE: { language: 'fr-NE', acceptLanguages: 'fr-NE,fr,en-US,en' },
  NF: { language: 'en-NF', acceptLanguages: 'en-NF,en' },
  NG: { language: 'en-NG', acceptLanguages: 'en-NG,en' },
  NI: { language: 'es-NI', acceptLanguages: 'es-NI,es,en-US,en' },
  NL: { language: 'nl-NL', acceptLanguages: 'nl-NL,nl,en-US,en' },
  NO: { language: 'nb-NO', acceptLanguages: 'nb-NO,nb,en-US,en' },
  NP: { language: 'ne-NP', acceptLanguages: 'ne-NP,ne,en-US,en' },
  NR: { language: 'en-NR', acceptLanguages: 'en-NR,en' },
  NU: { language: 'en-NU', acceptLanguages: 'en-NU,en' },
  NZ: { language: 'en-NZ', acceptLanguages: 'en-NZ,en' },
  OM: { language: 'ar-OM', acceptLanguages: 'ar-OM,ar,en-US,en' },
  PA: { language: 'es-PA', acceptLanguages: 'es-PA,es,en-US,en' },
  PE: { language: 'es-PE', acceptLanguages: 'es-PE,es,en-US,en' },
  PF: { language: 'fr-PF', acceptLanguages: 'fr-PF,fr,en-US,en' },
  PG: { language: 'en-PG', acceptLanguages: 'en-PG,en' },
  PH: { language: 'en-PH', acceptLanguages: 'en-PH,en-US,en' },
  PK: { language: 'ur-PK', acceptLanguages: 'ur-PK,ur,en-US,en' },
  PL: { language: 'pl-PL', acceptLanguages: 'pl-PL,pl,en-US,en' },
  PM: { language: 'fr-PM', acceptLanguages: 'fr-PM,fr,en-US,en' },
  PN: { language: 'en-PN', acceptLanguages: 'en-PN,en' },
  PR: { language: 'es-PR', acceptLanguages: 'es-PR,es,en-US,en' },
  PS: { language: 'ar-PS', acceptLanguages: 'ar-PS,ar,en-US,en' },
  PT: { language: 'pt-PT', acceptLanguages: 'pt-PT,pt,en-US,en' },
  PW: { language: 'pau-PW', acceptLanguages: 'pau-PW,pau,en-US,en' },
  PY: { language: 'es-PY', acceptLanguages: 'es-PY,es,en-US,en' },
  QA: { language: 'ar-QA', acceptLanguages: 'ar-QA,ar,en-US,en' },
  RE: { language: 'fr-RE', acceptLanguages: 'fr-RE,fr,en-US,en' },
  RO: { language: 'ro-RO', acceptLanguages: 'ro-RO,ro,en-US,en' },
  RS: { language: 'sr-RS', acceptLanguages: 'sr-RS,sr,en-US,en' },
  RU: { language: 'ru-RU', acceptLanguages: 'ru-RU,ru,en-US,en' },
  RW: { language: 'rw-RW', acceptLanguages: 'rw-RW,rw,en-US,en' },
  SA: { language: 'ar-SA', acceptLanguages: 'ar-SA,ar,en-US,en' },
  SB: { language: 'en-SB', acceptLanguages: 'en-SB,en' },
  SC: { language: 'fr-SC', acceptLanguages: 'fr-SC,fr,en-US,en' },
  SD: { language: 'ar-SD', acceptLanguages: 'ar-SD,ar,en-US,en' },
  SE: { language: 'sv-SE', acceptLanguages: 'sv-SE,sv,en-US,en' },
  SG: { language: 'en-SG', acceptLanguages: 'en-SG,en-US,en' },
  SH: { language: 'en-SH', acceptLanguages: 'en-SH,en' },
  SI: { language: 'sl-SI', acceptLanguages: 'sl-SI,sl,en-US,en' },
  SJ: { language: 'nb-SJ', acceptLanguages: 'nb-SJ,nb,en-US,en' },
  SK: { language: 'sk-SK', acceptLanguages: 'sk-SK,sk,en-US,en' },
  SL: { language: 'en-SL', acceptLanguages: 'en-SL,en' },
  SM: { language: 'it-SM', acceptLanguages: 'it-SM,it,en-US,en' },
  SN: { language: 'wo-SN', acceptLanguages: 'wo-SN,wo,en-US,en' },
  SO: { language: 'so-SO', acceptLanguages: 'so-SO,so,en-US,en' },
  SR: { language: 'nl-SR', acceptLanguages: 'nl-SR,nl,en-US,en' },
  SS: { language: 'ar-SS', acceptLanguages: 'ar-SS,ar,en-US,en' },
  ST: { language: 'pt-ST', acceptLanguages: 'pt-ST,pt,en-US,en' },
  SV: { language: 'es-SV', acceptLanguages: 'es-SV,es,en-US,en' },
  SX: { language: 'en-SX', acceptLanguages: 'en-SX,en' },
  SY: { language: 'ar-SY', acceptLanguages: 'ar-SY,ar,en-US,en' },
  SZ: { language: 'en-SZ', acceptLanguages: 'en-SZ,en' },
  TC: { language: 'en-TC', acceptLanguages: 'en-TC,en' },
  TD: { language: 'ar-TD', acceptLanguages: 'ar-TD,ar,en-US,en' },
  TF: { language: 'fr-TF', acceptLanguages: 'fr-TF,fr,en-US,en' },
  TG: { language: 'fr-TG', acceptLanguages: 'fr-TG,fr,en-US,en' },
  TH: { language: 'th-TH', acceptLanguages: 'th-TH,th,en-US,en' },
  TJ: { language: 'tg-TJ', acceptLanguages: 'tg-TJ,tg,en-US,en' },
  TK: { language: 'tkl-TK', acceptLanguages: 'tkl-TK,tkl,en-US,en' },
  TL: { language: 'pt-TL', acceptLanguages: 'pt-TL,pt,en-US,en' },
  TM: { language: 'tk-TM', acceptLanguages: 'tk-TM,tk,en-US,en' },
  TN: { language: 'ar-TN', acceptLanguages: 'ar-TN,ar,en-US,en' },
  TO: { language: 'to-TO', acceptLanguages: 'to-TO,to,en-US,en' },
  TR: { language: 'tr-TR', acceptLanguages: 'tr-TR,tr,en-US,en' },
  TT: { language: 'en-TT', acceptLanguages: 'en-TT,en' },
  TV: { language: 'tvl-TV', acceptLanguages: 'tvl-TV,tvl,en-US,en' },
  TW: { language: 'zh-TW', acceptLanguages: 'zh-TW,zh,en-US,en' },
  TZ: { language: 'sw-TZ', acceptLanguages: 'sw-TZ,sw,en-US,en' },
  UA: { language: 'uk-UA', acceptLanguages: 'uk-UA,uk,en-US,en' },
  UG: { language: 'sw-UG', acceptLanguages: 'sw-UG,sw,en-US,en' },
  UM: { language: 'en-UM', acceptLanguages: 'en-UM,en' },
  US: { language: 'en-US', acceptLanguages: 'en-US,en' },
  UY: { language: 'es-UY', acceptLanguages: 'es-UY,es,en-US,en' },
  UZ: { language: 'uz-UZ', acceptLanguages: 'uz-UZ,uz,en-US,en' },
  VA: { language: 'it-VA', acceptLanguages: 'it-VA,it,en-US,en' },
  VC: { language: 'en-VC', acceptLanguages: 'en-VC,en' },
  VE: { language: 'es-VE', acceptLanguages: 'es-VE,es,en-US,en' },
  VG: { language: 'en-VG', acceptLanguages: 'en-VG,en' },
  VI: { language: 'en-VI', acceptLanguages: 'en-VI,en' },
  VN: { language: 'vi-VN', acceptLanguages: 'vi-VN,vi,en-US,en' },
  VU: { language: 'bi-VU', acceptLanguages: 'bi-VU,bi,en-US,en' },
  WF: { language: 'fr-WF', acceptLanguages: 'fr-WF,fr,en-US,en' },
  WS: { language: 'sm-WS', acceptLanguages: 'sm-WS,sm,en-US,en' },
  XK: { language: 'sq-XK', acceptLanguages: 'sq-XK,sq,en-US,en' },
  YE: { language: 'ar-YE', acceptLanguages: 'ar-YE,ar,en-US,en' },
  YT: { language: 'fr-YT', acceptLanguages: 'fr-YT,fr,en-US,en' },
  ZA: { language: 'en-ZA', acceptLanguages: 'en-ZA,en' },
  ZM: { language: 'en-ZM', acceptLanguages: 'en-ZM,en' },
  ZW: { language: 'en-ZW', acceptLanguages: 'en-ZW,en' },
}

export function localeForCountry(countryCode: string | undefined): { language: string; acceptLanguages: string } | undefined {
  return countryCode ? COUNTRY_LOCALES[countryCode.toUpperCase()] : undefined
}

type CompleteProxyIdentity = ProxyTestResult & {
  ok: true
  ip: string
  countryCode: string
  timezone: string
  latitude: number
  longitude: number
}

export function hasCompleteProxyIdentity(
  check: ProxyTestResult | undefined,
  options: NetworkIdentityOptions = {}
): check is CompleteProxyIdentity {
  return Boolean(check?.ok
    && (check.geoConfidence !== 'conflict' || options.allowGeoConflict)
    && check.ip
    && check.countryCode
    && check.timezone
    && check.latitude !== undefined
    && check.longitude !== undefined)
}

export function effectiveNetworkIdentity(
  fingerprint: FingerprintConfig,
  check?: ProxyTestResult,
  options: NetworkIdentityOptions = {}
): NetworkIdentity {
  const fallback: NetworkIdentity = {
    language: fingerprint.language,
    acceptLanguages: fingerprint.acceptLanguages,
    timezone: fingerprint.timezone,
    source: 'manual'
  }
  if (fingerprint.networkIdentityMode !== 'proxy' || !hasCompleteProxyIdentity(check, options)) return fallback
  const locale = localeForCountry(check.countryCode)
  return {
    language: locale?.language ?? fallback.language,
    acceptLanguages: locale?.acceptLanguages ?? fallback.acceptLanguages,
    timezone: check.timezone ?? fallback.timezone,
    latitude: check.latitude,
    longitude: check.longitude,
    accuracyMeters: check.accuracyMeters,
    source: 'proxy'
  }
}

export function geoConflictConfirmationMessage(errorText: string): string | undefined {
  const marker = errorText.indexOf(GEOIP_CONFLICT_CONFIRMATION_PREFIX)
  if (marker < 0) return undefined
  return errorText.slice(marker + GEOIP_CONFLICT_CONFIRMATION_PREFIX.length).replace(/^\s*[:：]?\s*/, '')
}

export function proxyLaunchError(check: ProxyTestResult, exitPolicy: FingerprintConfig['proxyExitPolicy']): string | undefined {
  if (!check.ok) {
    if (check.failureKind === 'authentication') return '代理认证失败，请检查用户名和密码'
    if (check.failureKind === 'timeout') return '代理连接超时，请检查线路或更换代理'
    return `代理启动前检测失败：${check.error ?? '无法连接代理出口'}`
  }
  if (check.exitChanged && exitPolicy === 'block') {
    return `代理出口已从 ${check.previousIp ?? '原地址'} 变为 ${check.ip ?? '新地址'}；请确认后再次检测再启动`
  }
  return undefined
}

const APP_PROXIES = [
  '🚀 默认',
  '🇭🇰 香港',
  '🇹🇼 台湾',
  '🇯🇵 日本',
  '🇸🇬 新加坡',
  '🇺🇸 美国',
  '🇭🇰 香港自动',
  '🇹🇼 台湾自动',
  '🇯🇵 日本自动',
  '🇸🇬 新加坡自动',
  '🇺🇸 美国自动',
];
const APP_PROXIES_DIRECT = [...APP_PROXIES, 'DIRECT'];

const main = (config) => {
  // 1. 将订阅 hosts 中的中转映射直接展开到节点 server（避免 127.0.0.1 回环 DNS 与 Fake-IP 冲突）
  const hosts = config.hosts || {};
  if (Array.isArray(config.proxies)) {
    for (const p of config.proxies) {
      if (!p || !p.server) continue;
      const mapped = hosts[p.server];
      if (typeof mapped === 'string' && mapped.trim()) {
        p.server = mapped.trim();
      } else if (Array.isArray(mapped) && typeof mapped[0] === 'string' && mapped[0].trim()) {
        p.server = mapped[0].trim();
      }
    }
  }

  // 2. 清理订阅中残留的 127.0.0.1 回环 proxy-server-nameserver-policy（其余 DNS/IPv6 由 FlClash UI 接管）
  if (config.dns && config.dns['proxy-server-nameserver-policy']) {
    const cleanPolicy = {};
    for (const [k, v] of Object.entries(config.dns['proxy-server-nameserver-policy'])) {
      const str = Array.isArray(v) ? v.join(',') : String(v);
      if (!str.includes('127.0.0.1:')) {
        cleanPolicy[k] = v;
      }
    }
    config.dns['proxy-server-nameserver-policy'] = cleanPolicy;
  }

  // 3. 策略组（与 Sparkle 对齐；🌐 全部置顶；5 个地区自动组置底；无 Discord 分组）
  config['proxy-groups'] = [
    {
      name: '🌐 全部',
      type: 'url-test',
      'include-all': true,
      tolerance: 100,
      interval: 300,
      'exclude-filter': '(?=.*?(流量|剩余|期|company-network|备用|官网|自建|链式|落地|实验性|试验性)).*$',
    },
    {
      name: '🚀 默认',
      type: 'select',
      proxies: [
        '🌐 全部',
        '🇭🇰 香港自动',
        '🇹🇼 台湾自动',
        '🇯🇵 日本自动',
        '🇸🇬 新加坡自动',
        '🇺🇸 美国自动',
        '🇭🇰 香港',
        '🇹🇼 台湾',
        '🇯🇵 日本',
        '🇸🇬 新加坡',
        '🇺🇸 美国',
      ],
    },
    {
      name: '🇭🇰 香港',
      type: 'select',
      'include-all': true,
      filter: '(?=.*?(香港|港|HK|Hong Kong|Hongkong|HKSAR)).*$',
    },
    {
      name: '🇹🇼 台湾',
      type: 'select',
      'include-all': true,
      filter: '(?=.*?(台湾|台|Taiwan|TW|ROC|Republic of China|Chinese Taipei)).*$',
    },
    {
      name: '🇯🇵 日本',
      type: 'select',
      'include-all': true,
      filter: '(?=.*?(日本|日(?!利亚)|Japan|Nippon|JP|Japanese)).*$',
    },
    {
      name: '🇸🇬 新加坡',
      type: 'select',
      'include-all': true,
      filter: '(?=.*?(新加坡|新|Singapore|SG|Singapura)).*$',
    },
    {
      name: '🇺🇸 美国',
      type: 'select',
      'include-all': true,
      filter: '(?=.*?(美国|美|美利坚|US|USA|(?i)States|(?i)America)).*$',
    },
    {
      name: '💬 OpenAI',
      type: 'select',
      proxies: [...APP_PROXIES],
    },
    {
      name: 'Ⓜ️ Microsoft',
      type: 'select',
      proxies: [...APP_PROXIES_DIRECT],
    },
    {
      name: '🍎 Apple',
      type: 'select',
      proxies: [...APP_PROXIES_DIRECT],
    },
    {
      name: '🔍 Google',
      type: 'select',
      proxies: [...APP_PROXIES],
    },
    {
      name: '📹 YouTube',
      type: 'select',
      proxies: [...APP_PROXIES],
    },
    {
      name: '📲 Telegram',
      type: 'select',
      proxies: [...APP_PROXIES],
    },
    {
      name: '🐦 X',
      type: 'select',
      proxies: [...APP_PROXIES],
    },
    {
      name: '📘 Facebook',
      type: 'select',
      proxies: [...APP_PROXIES],
    },
    {
      name: '📷 Instagram',
      type: 'select',
      proxies: [...APP_PROXIES],
    },
    {
      name: '💰 PayPal',
      type: 'select',
      proxies: [...APP_PROXIES],
    },
    {
      name: '🇭🇰 香港自动',
      type: 'url-test',
      'include-all-proxies': true,
      tolerance: 100,
      interval: 300,
      filter: '(?=.*?(香港|港|HK|Hong Kong|Hongkong|HKSAR)).*$',
      'exclude-filter': '(?=.*?(下载|链式|中转|美国|自建|实验性|试验性)).*$',
    },
    {
      name: '🇹🇼 台湾自动',
      type: 'url-test',
      'include-all-proxies': true,
      tolerance: 100,
      interval: 300,
      filter: '(?=.*?(台湾|台|Taiwan|TW|ROC|Republic of China|Chinese Taipei)).*$',
      'exclude-filter': '(?=.*?(下载|链式|中转|送中|自建|实验性|试验性)).*$',
    },
    {
      name: '🇯🇵 日本自动',
      type: 'url-test',
      'include-all-proxies': true,
      tolerance: 100,
      interval: 300,
      filter: '(?=.*?(日本|日(?!利亚)|Japan|Nippon|JP|Japanese)).*$',
      'exclude-filter': '(?=.*?(下载|链式|中转|送中|自建|实验性|试验性)).*$',
    },
    {
      name: '🇸🇬 新加坡自动',
      type: 'url-test',
      'include-all-proxies': true,
      tolerance: 200,
      interval: 300,
      filter: '(?=.*?(新加坡|新|Singapore|SG|Singapura)).*$',
      'exclude-filter': '(?=.*?(下载|链式|中转|送中|自建|实验性|试验性)).*$',
    },
    {
      name: '🇺🇸 美国自动',
      type: 'url-test',
      'include-all-proxies': true,
      tolerance: 200,
      interval: 300,
      filter: '(?=.*?(美国|美|美利坚|US|USA|(?i)States|(?i)America)).*$',
      'exclude-filter': '(?=.*?(下载|链式|中转|送中|自建|实验性|试验性)).*$',
    },
  ];

  // 4. 分流规则（与 Sparkle 通用规则对齐 + Android 专属包名/广告适配，无 Windows 独有规则）
  config['rules'] = [
    // 广告、PCDN 与 Android MIUI/字节跳动广告拦截
    'GEOSITE,category-ads-all,REJECT',
    'DOMAIN-SUFFIX,mcdn.bilivideo.com,REJECT',
    'DOMAIN-SUFFIX,mcdn.bilivideo.cn,REJECT',
    'DOMAIN-SUFFIX,szbdyd.com,REJECT',
    'DOMAIN,ad.zijieapi.com,REJECT',
    'DOMAIN-REGEX,^ads.*\\.zijieapi\\.com$,REJECT',
    'DOMAIN-REGEX,^p\\d+-ad-sign\\.byteimg\\.com$,REJECT',
    'DOMAIN,fraud-detection.engine.miui.com,REJECT',
    'DOMAIN,flash.sec.miui.com,REJECT',
    'DOMAIN,dm.wo.com.cn,REJECT',

    // 通用站点
    'DOMAIN-REGEX,\\.gov$,🇺🇸 美国自动',
    'DOMAIN-SUFFIX,afdian.com,🚀 默认',
    'DOMAIN-SUFFIX,npmjs.org,🚀 默认',
    'DOMAIN-SUFFIX,linux.do,🚀 默认',
    'DOMAIN-SUFFIX,browserleaks.com,🚀 默认',
    'DOMAIN-REGEX,^\\d+\\.xyz$,🚀 默认',

    // 微软服务与遥测拦截（github 需在 microsoft 规则前）
    'GEOSITE,github,🚀 默认',
    'PROCESS-NAME,com.microsoft.bing,Ⓜ️ Microsoft',
    'DOMAIN,dcg.microsoft.com,DIRECT',
    'GEOSITE,microsoft@telemetry,REJECT',
    'DOMAIN-SUFFIX,aria.microsoft.com,REJECT',
    'DOMAIN-SUFFIX,clarity.microsoft.com,REJECT',
    'DOMAIN-SUFFIX,bat.bing.com,REJECT',
    'DOMAIN-SUFFIX,arc.msn.com,REJECT',

    // AI 产品与 Android 客户端
    'DOMAIN-SUFFIX,kimi.com,💬 OpenAI',
    'DOMAIN-SUFFIX,cerebras.ai,💬 OpenAI',
    'DOMAIN-SUFFIX,modal.com,💬 OpenAI',
    'DOMAIN-SUFFIX,factory.ai,💬 OpenAI',
    'DOMAIN-SUFFIX,api.jetbrains.ai,💬 OpenAI',
    'DOMAIN-SUFFIX,minimaxi.com,💬 OpenAI',
    'DOMAIN-SUFFIX,perplexity.ai,💬 OpenAI',
    'DOMAIN-SUFFIX,diabrowser.com,🇺🇸 美国自动',
    'DOMAIN-SUFFIX,slack.com,🇺🇸 美国自动',
    'DOMAIN-SUFFIX,devin.ai,🇺🇸 美国自动',
    'DOMAIN-SUFFIX,workbuddy.ai,🇺🇸 美国自动',
    'DOMAIN-SUFFIX,codebuddy.ai,🇺🇸 美国自动',
    'DOMAIN-SUFFIX,codeium.com,DIRECT',
    'DOMAIN-SUFFIX,cursor.com,🚀 默认',
    'DOMAIN-SUFFIX,artificialanalysis.ai,🚀 默认',
    'PROCESS-NAME,com.openai.chatgpt,💬 OpenAI',
    'PROCESS-NAME,com.anthropic.claude,💬 OpenAI',
    'PROCESS-NAME,ai.x.grok,💬 OpenAI',

    // Google / YouTube（youtube 需在 google 规则前；GEOSITE 在 GEOIP 前）
    'GEOSITE,youtube,📹 YouTube',
    'DOMAIN,update.googleapis.com,DIRECT',
    'DOMAIN,tools.google.com,DIRECT',
    'DOMAIN,dl.google.com,DIRECT',
    'DOMAIN-SUFFIX,gvt1.com,DIRECT',
    'DOMAIN-SUFFIX,gvt1-cn.com,DIRECT',
    'DOMAIN,chromeskills.pa.googleapis.com,🔍 Google',
    'PROCESS-NAME,com.google.android.apps.bard,🔍 Google',
    'GEOSITE,google,🔍 Google',
    'GEOIP,google,🔍 Google,no-resolve',

    // AI 兜底与微软直连/代理兜底
    'GEOSITE,openai,💬 OpenAI',
    'GEOSITE,category-ai-!cn,💬 OpenAI',
    'DOMAIN-SUFFIX,openai.azure.com,💬 OpenAI',
    'GEOSITE,microsoft,Ⓜ️ Microsoft',

    // 社交与常用应用（含 Android 包名适配）
    'GEOSITE,x,🐦 X',
    'GEOIP,twitter,🐦 X,no-resolve',
    'PROCESS-NAME,com.twitter.android,🐦 X',
    'GEOSITE,apple@cn,DIRECT',
    'GEOSITE,apple,🍎 Apple',
    'GEOIP,apple,🍎 Apple,no-resolve',
    'GEOSITE,steam@cn,DIRECT',
    'GEOSITE,category-games@cn,DIRECT',
    'GEOSITE,telegram,📲 Telegram',
    'GEOIP,telegram,📲 Telegram,no-resolve',
    'PROCESS-NAME,org.telegram.messenger,📲 Telegram',
    'PROCESS-NAME,org.telegram.group,📲 Telegram',
    'GEOSITE,facebook,📘 Facebook',
    'GEOIP,facebook,📘 Facebook,no-resolve',
    'GEOSITE,instagram,📷 Instagram',
    'GEOSITE,paypal,💰 PayPal',

    // 国内电商、局域网与最终兜底（GEOSITE 在 GEOIP 前）
    'GEOSITE,jd,DIRECT',
    'GEOSITE,private,DIRECT',
    'GEOIP,private,DIRECT,no-resolve',
    'GEOSITE,cn,DIRECT',
    'GEOIP,CN,DIRECT,no-resolve',
    'MATCH,🚀 默认',
  ];

  return config;
};

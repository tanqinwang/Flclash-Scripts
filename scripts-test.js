// ============================================================
// FlClash SecretLisa
// Based on FlClash-Scripts
// https://github.com/teressalodas/Flclash-Scripts
// https://wiki.metacubex.one/config/dns/#geoip
// ============================================================

// ============================================================
// 全局配置
// ============================================================

const CONFIG = {
  // 节点过滤
  filterNames: true,

  // 倍率过滤（只影响地区分组，不删除节点）
  filterRate: false,
  maxRate: 3,

  // 地区策略组类型
  // select: 手动选择
  // url-test: 自动选择延迟最低节点
  regionGroupType: "select",

  // 是否保留手动选择节点组
  manualGroup: true,

  // 是否支持 proxy-providers
  supportProviders: true,

  // QUIC 拦截
  blockQuic: false,

  // DNS
  fakeIpFilter: ["+.secretlisa.com"],
  dnsNameserver: [
    "https://dns.pub/dns-query",
    "tls://119.29.29.29",
    "https://dns.alidns.com/dns-query",
    "tls://223.5.5.5",
  ],
  dnsFallback: [
    "https://dns.google/dns-query",
    "tls://8.8.8.8",
    "https://cloudflare-dns.com/dns-query",
    "tls://1.1.1.1",
  ],

  // 规则集更新间隔
  ruleProviderInterval: 86400,

  // 图标 CDN
  iconBaseUrl:
    "https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/",

  // 节点健康检查
  healthCheck: {
    url: "https://www.google.com/generate_204",
    interval: 300,
    timeout: 3000,
    lazy: true,
    "max-failed-times": 3,
  },
};

// ============================================================
// 图标
// ============================================================

const ICONS = {
  PROXY: "Proxy.png",
  HK: "Hong_Kong.png",
  JP: "Japan.png",
  SG: "Singapore.png",
  TW: "Taiwan.png",
  US: "United_States.png",
  CURSOR: "AI.png",
  DIRECT: "Direct.png",
  REJECT: "Reject.png",
  AVAILABLE: "Available.png",
  GLOBAL: "Global.png",
};

// 获取图标 URL
function getIcon(name) {
  return `${CONFIG.iconBaseUrl}${ICONS[name]}`;
}

// ============================================================
// 自定义分流规则
// https://wiki.metacubex.one/config/rules/
// https://smsfox.org/services/openai/france
// chatgpt
// ============================================================

const rules = [
  // custom
  "DOMAIN-SUFFIX,secretlisa.com,DIRECT,no-resolve",
  "DOMAIN-SUFFIX,cloudflarestorage.com,DIRECT,no-resolve",
  "DOMAIN-SUFFIX,elb.amazonaws.com,DIRECT,no-resolve", // 有的代理有问题如香港，直连是正常的
  "DOMAIN-SUFFIX,local,DIRECT",

  "PROCESS-NAME-REGEX,Music,DIRECT",
  "PROCESS-NAME-REGEX,itunes,DIRECT",
  "PROCESS-NAME-REGEX,obscura,DIRECT",

  "DST-PORT,22,DIRECT,no-resolve",
  "PROCESS-NAME-REGEX,.*ssh,DIRECT",

  "PROCESS-NAME-REGEX,softupdated,DIRECT",
  "PROCESS-NAME-REGEX,apsd,DIRECT",
  "PROCESS-NAME-REGEX,akd,DIRECT",
  "PROCESS-NAME-REGEX,accountsd,DIRECT",

  "DOMAIN-KEYWORD,appsflyer,PROXY", // 在reject里
  "DOMAIN-KEYWORD,applovin,PROXY", // 在reject里

  // 自定义规则
  "DOMAIN-KEYWORD,google,PROXY", // Google服务
  "DOMAIN-SUFFIX,gstatic.com,PROXY", // Google静态资源
  "DOMAIN-SUFFIX,xn--ngstr-lra8j.com,PROXY", // Google Play下载服务
  "DOMAIN-SUFFIX,github.io,PROXY", // Github Pages
  "DOMAIN,v2rayse.com,PROXY", // V2rayse节点工具
  "DOMAIN-SUFFIX,envoyproxy.io,PROXY", // envoyproxy
  "DOMAIN-KEYWORD,github,PROXY",
  "DOMAIN-KEYWORD,unity,PROXY",
  "DOMAIN-SUFFIX,ssmmessages.us-east-1.amazonaws.com,DIRECT",
  "DOMAIN-SUFFIX,gnu.org,DIRECT",
  "DOMAIN-KEYWORD,truthsocial,US",

  "GEOSITE,category-ads-all,REJECT",
  // "RULE-SET,adblock,REJECT",

  // 规则集
  "RULE-SET,direct,DIRECT",
  "RULE-SET,proxy,PROXY",
  // "RULE-SET,reject,REJECT",
  "RULE-SET,private,DIRECT",
  "RULE-SET,apple,DIRECT",
  "RULE-SET,icloud,DIRECT",
  "RULE-SET,google,PROXY",
  "RULE-SET,gfw,PROXY",
  "RULE-SET,tld-not-cn,PROXY",
  "RULE-SET,telegramcidr,PROXY,no-resolve",
  "RULE-SET,lancidr,DIRECT,no-resolve",
  "RULE-SET,cncidr,DIRECT,no-resolve",
  // "RULE-SET,applications,DIRECT",

  "RULE-SET,openai,SG",
  "RULE-SET,chatgpt,SG",
  "RULE-SET,cursor,CURSOR",

  // 其他规则
  "GEOIP,LAN,DIRECT,no-resolve",
  "GEOIP,CN,DIRECT,no-resolve",
  "MATCH,PROXY",
];

// ============================================================
// 地区配置
// ============================================================

function buildRegionRegex(cn, en, codes, flags) {
  return new RegExp(
    `${cn}|${en}|(?<![A-Za-z])(?:${codes})(?![A-Za-z])|${flags}`,
    "i",
  );
}

const REGIONS = [
  {
    name: "HK",
    regex: buildRegionRegex("香港", "Hong[\\s_-]*Kong", "HK|HKG", "🇭🇰"),
    icon: ICONS.HK,
  },
  {
    name: "JP",
    regex: buildRegionRegex(
      "日本|东京|大阪|埼玉",
      "Japan|Tokyo|Osaka|Saitama",
      "JP|JPN|TYO|NRT|KIX",
      "🇯🇵",
    ),
    icon: ICONS.JP,
  },
  {
    name: "SG",
    regex: buildRegionRegex("新加坡|狮城", "Singapore", "SG|SGP|SIN", "🇸🇬"),
    icon: ICONS.SG,
  },
  {
    name: "TW",
    regex: buildRegionRegex(
      "台湾|台北|新北|彰化|台中|高雄",
      "Taiwan|Taipei",
      "TW|TWN|TPE",
      "🇹🇼",
    ),
    icon: ICONS.TW,
  },
  {
    name: "US",
    regex: buildRegionRegex(
      "美国|美西|美东|纽约|洛杉矶|旧金山|圣何塞|硅谷|西雅图|芝加哥|达拉斯",
      "United[\\s_-]*States|New[\\s_-]*York|Los[\\s_-]*Angeles|San[\\s_-]*Francisco|San[\\s_-]*Jose|Silicon[\\s_-]*Valley|Seattle|Chicago|Dallas",
      "US|USA|LAX|SFO|SJC|ORD|DFW",
      "🇺🇸",
    ),
    icon: ICONS.US,
  },
];

// ============================================================
// 节点处理
// ============================================================

// 节点名称黑名单
const blacklistRegex =
  /群|邀请|返利|官网|官方(?:网|群|通知|公告)|网址|订阅|购买|续费|到期|过期|邮箱|客服|工单|倒卖|失联|梯子|发布页|备用|重置|剩余|延迟\s*[≠=!<>]+\s*速度|(?:^|[^A-Za-z])traffic(?!\S)|(?:^|[^A-Za-z])expire(?!\S)/i;

// 节点倍率识别
const rateRegex =
  /(?<![A-Za-z])[xX✕✖⨉×]\s*(\d+(?:\.\d+)?)|(?<![\dA-Za-z.])(\d+(?:\.\d+)?)\s*[xX✕✖⨉×倍](?![A-Za-z\d])|倍率[:：\s]*(\d+(?:\.\d+)?)/;

// 获取节点倍率
function getRate(name) {
  const match = rateRegex.exec(name);

  return match ? parseFloat(match[1] ?? match[2] ?? match[3]) : 1;
}

// ============================================================
// 节点清洗
// ============================================================

function processProxies(config) {
  const providers = config["proxy-providers"] || {};

  const providerNames = Object.keys(providers);

  const hasProviders = CONFIG.supportProviders && providerNames.length > 0;

  const rawProxies = (Array.isArray(config.proxies) ? config.proxies : [])
    .filter(
      (proxy) => proxy && typeof proxy === "object" && proxy.name !== undefined,
    )
    .map((proxy) => {
      proxy.name = String(proxy.name).trim();
      return proxy;
    })
    .filter((proxy) => proxy.name);

  if (!rawProxies.length && !hasProviders) {
    throw new Error("配置文件中未找到任何有效代理节点");
  }

  // 黑名单过滤
  const removedNames = new Set();

  let proxies = rawProxies.filter((proxy) => {
    if (CONFIG.filterNames && blacklistRegex.test(proxy.name)) {
      removedNames.add(proxy.name);
      return false;
    }

    return true;
  });

  // 倍率过滤：只影响地区分组，不删除节点
  const highRateSet = new Set();

  proxies.forEach((proxy) => {
    if (CONFIG.filterRate && getRate(proxy.name) > CONFIG.maxRate) {
      highRateSet.add(proxy);
    }
  });

  // dialer-proxy 失效引用清理
  let changed = true;

  while (changed) {
    const names = new Set(proxies.map((proxy) => proxy.name));

    const nextProxies = proxies.filter((proxy) => {
      const dialerProxy = proxy["dialer-proxy"];

      if (!dialerProxy) return true;

      return hasProviders
        ? !removedNames.has(dialerProxy)
        : names.has(dialerProxy);
    });

    changed = nextProxies.length !== proxies.length;

    if (changed) {
      const kept = new Set(nextProxies);

      proxies.forEach((proxy) => {
        if (!kept.has(proxy)) {
          removedNames.add(proxy.name);
        }
      });
    }

    proxies = nextProxies;
  }

  // 节点重名处理
  const usedNames = new Set([
    "DIRECT",
    "REJECT",
    "REJECT-DROP",
    "PASS",
    "COMPATIBLE",
    "GLOBAL",
    "PROXY",
    "HK",
    "JP",
    "SG",
    "TW",
    "US",
    "CURSOR",
    "手动选择",
  ]);

  const renameMap = new Map();

  rawProxies.forEach((proxy) => {
    const originalName = proxy.name;

    if (!proxies.includes(proxy)) return;

    let name = originalName;
    let suffix = 0;

    while (usedNames.has(name)) {
      name = `${originalName} #${++suffix}`;
    }

    usedNames.add(name);

    if (name !== originalName) {
      renameMap.set(originalName, name);
      proxy.name = name;
    }
  });

  // 同步修复 dialer-proxy
  proxies.forEach((proxy) => {
    const dialerProxy = proxy["dialer-proxy"];

    if (renameMap.has(dialerProxy)) {
      proxy["dialer-proxy"] = renameMap.get(dialerProxy);
    }
  });

  return {
    proxies,
    providerNames: hasProviders ? providerNames : [],
    hasProviders,
    highRateSet,
  };
}

// ============================================================
// 策略组
// ============================================================

function getProxyGroups(data) {
  const { proxies, providerNames, hasProviders, highRateSet } = data;

  const groups = [];

  const matchedNames = new Set();

  const regionGroupType = CONFIG.regionGroupType;

  const regionGroupBase = {
    ...CONFIG.healthCheck,
    type: regionGroupType,
  };

  if (regionGroupType === "url-test") {
    regionGroupBase.tolerance = 50;
  }

  // 地区组
  const regionNames = [];

  REGIONS.forEach((region) => {
    const matched = proxies
      .filter(
        (proxy) =>
          !highRateSet.has(proxy) &&
          !matchedNames.has(proxy.name) &&
          region.regex.test(proxy.name),
      )
      .map((proxy) => proxy.name);

    matched.forEach((name) => matchedNames.add(name));

    if (!matched.length && !hasProviders) return;

    regionNames.push(region.name);

    groups.push({
      ...regionGroupBase,
      name: region.name,
      icon: getIcon(region.name),
      ...(matched.length ? { proxies: matched } : {}),
      ...(hasProviders
        ? {
            use: providerNames,
            filter: `(?i)${region.regex.source}`,
            ...(CONFIG.filterNames
              ? {
                  "exclude-filter": `(?i)${blacklistRegex.source}`,
                }
              : {}),
          }
        : {}),
    });
  });

  // 手动选择全部节点
  if (CONFIG.manualGroup) {
    groups.unshift({
      name: "手动选择",
      type: "select",
      icon: getIcon("AVAILABLE"),
      "include-all": true,
    });
  }

  // PROXY
  groups.unshift({
    ...CONFIG.healthCheck,
    name: "PROXY",
    type: "select",
    icon: getIcon("PROXY"),
    proxies: [
      "DIRECT",
      "HK",
      "JP",
      "SG",
      "TW",
      "US",
      ...(CONFIG.manualGroup ? ["手动选择"] : []),
    ],
    "include-all": true,
    "exclude-filter": "(?i)Traffic|Expire",
  });

  // CURSOR
  groups.push({
    ...CONFIG.healthCheck,
    name: "CURSOR",
    type: "select",
    icon: getIcon("CURSOR"),
    proxies: ["DIRECT", "HK", "JP", "SG", "TW", "US"],
  });

  return groups;
}

// ============================================================
// Rule Provider
// ============================================================

const RULE_PROVIDER_BASE = {
  loyalsoldier: {
    url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/",
    path: "./ruleset/loyalsoldier/",
  },
  blackmatrix7: {
    url: "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/OpenAI/",
    path: "./ruleset/blackmatrix7/",
  },
  g4free: {
    url: "https://raw.githubusercontent.com/G4free/clash-ruleset/main/ruleset/",
    path: "./ruleset/G4free/",
  },
  skywalkerJi: {
    url: "https://raw.githubusercontent.com/SkywalkerJi/Clash-Rules/refs/heads/master/AI/",
    path: "./ruleset/SkywalkerJi/",
  },
  reiji007: {
    url: "https://raw.githubusercontent.com/REIJI007/AdBlock_Rule_For_Clash/main/",
    path: "./ruleset/REIJI007/",
  },
};

// 规则集合通用配置
function createRuleProvider(behavior, url, path) {
  return {
    type: "http",
    behavior,
    format: "yaml",
    interval: CONFIG.ruleProviderInterval,
    url,
    path,
  };
}

function loyalsoldierRule(name, behavior) {
  const { url, path } = RULE_PROVIDER_BASE.loyalsoldier;
  return createRuleProvider(
    behavior,
    `${url}${name}.txt`,
    `${path}${name}.yaml`,
  );
}

function thirdPartyRule(source, remoteFile, localFile, behavior) {
  const { url, path } = RULE_PROVIDER_BASE[source];
  return createRuleProvider(
    behavior,
    `${url}${remoteFile}`,
    `${path}${localFile}`,
  );
}

// 规则集合配置
function getRuleProviders() {
  const ruleProviders = {
    direct: loyalsoldierRule("direct", "domain"),
    proxy: loyalsoldierRule("proxy", "domain"),
    reject: loyalsoldierRule("reject", "domain"),
    private: loyalsoldierRule("private", "domain"),
    apple: loyalsoldierRule("apple", "domain"),
    icloud: loyalsoldierRule("icloud", "domain"),
    google: loyalsoldierRule("google", "domain"),
    gfw: loyalsoldierRule("gfw", "domain"),
    "tld-not-cn": loyalsoldierRule("tld-not-cn", "domain"),
    telegramcidr: loyalsoldierRule("telegramcidr", "ipcidr"),
    lancidr: loyalsoldierRule("lancidr", "ipcidr"),
    cncidr: loyalsoldierRule("cncidr", "ipcidr"),
    applications: loyalsoldierRule("applications", "classical"),
    openai: thirdPartyRule(
      "blackmatrix7",
      "OpenAI.yaml",
      "openai.yaml",
      "classical",
    ),
    chatgpt: thirdPartyRule(
      "g4free",
      "ChatGPT.yaml",
      "chatgpt.yaml",
      "classical",
    ),
    cursor: thirdPartyRule(
      "skywalkerJi",
      "Cursor.yaml",
      "cursor.yaml",
      "classical",
    ),
    adblock: thirdPartyRule(
      "reiji007",
      "adblock_reject.yaml",
      "adblock_reject.yaml",
      "classical",
    ),
  };

  return ruleProviders;
}

// ============================================================
// 规则处理
// ============================================================

// 清理不存在的 RULE-SET
function filterInvalidRules(rules, providers) {
  const providerNames = new Set(Object.keys(providers));

  return rules.filter((rule) => {
    const matches = [...rule.matchAll(/RULE-SET\s*,\s*([^,()\s]+)/gi)];

    return matches.every((match) => providerNames.has(match[1]));
  });
}

// ============================================================
// DNS
// ============================================================

function processDns(config) {
  // fake-ip-filter
  if (!config.dns) return;

  const currentFilters = config.dns["fake-ip-filter"] || [];

  config.dns["fake-ip-filter"] = [
    ...new Set([...currentFilters, ...CONFIG.fakeIpFilter]),
  ];

  const currentNameserver = config.dns.nameserver || [];
  config.dns.nameserver = [
    ...new Set([...currentNameserver, ...CONFIG.dnsNameserver]),
  ];

  const currentFallback = config.dns.fallback || [];
  config.dns.fallback = [
    ...new Set([...currentFallback, ...CONFIG.dnsFallback]),
  ];
}

// ============================================================
// 主程序入口
// ============================================================

function main(config) {
  // 检查代理列表
  const proxyCount = config?.proxies?.length ?? 0;

  // 检查代理集合
  const providerCount =
    typeof config?.["proxy-providers"] === "object"
      ? Object.keys(config["proxy-providers"]).length
      : 0;

  if (!proxyCount && !providerCount) {
    throw new Error("配置文件中未找到任何代理");
  }

  // 节点处理
  const proxyData = processProxies(config);

  // 覆盖策略组
  config["proxy-groups"] = getProxyGroups(proxyData);

  // 合并 Rule Providers
  config["rule-providers"] = {
    ...(config["rule-providers"] || {}),
    ...getRuleProviders(),
  };

  // 规则处理
  const mergedRules = [...rules.filter((rule) => !rule.startsWith("MATCH,"))];

  // 可选 QUIC 拦截
  if (CONFIG.blockQuic) {
    mergedRules.unshift("AND,((NETWORK,UDP),(DST-PORT,443)),REJECT");
  }

  // 清理无效规则
  config.rules = filterInvalidRules(mergedRules, config["rule-providers"]);

  // MATCH 兜底规则
  config.rules.push("MATCH,PROXY");

  // DNS
  processDns(config);

  // 返回配置
  return config;
}

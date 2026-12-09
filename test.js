// 规则
// https://wiki.metacubex.one/config/rules/
// https://smsfox.org/services/openai/france 
// chatgpt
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
    "DOMAIN-KEYWORD,ssmmessages.us-east-1.amazonaws.com,DIRECT",
    "DOMAIN-KEYWORD,gnu.org,DIRECT",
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
  
  // 程序入口
  function main(config) {
    // 检查代理列表（出口列表、出站代理）
    const proxyCount = config?.proxies?.length ?? 0;
  
    // 检查代理集合
    const proxyProviders = config?.["proxy-providers"];
    const proxyProviderCount =
      proxyProviders && typeof proxyProviders === "object"
        ? Object.keys(proxyProviders).length
        : 0;
  
    if (proxyCount === 0 && proxyProviderCount === 0) {
      throw new Error("配置文件中未找到任何代理");
    }
  
    // 覆盖原配置中的策略组
    config["proxy-groups"] = getProxyGroups();
  
    // 覆盖原配置中的规则
    config["rule-providers"] = getRuleProviders();
    config.rules = rules;
  
    // fake-ip-filter
    if (config.dns) {
      const fakeIpFilter = config.dns["fake-ip-filter"] ?? [];
  
      config.dns["fake-ip-filter"] = [
        ...new Set([...fakeIpFilter, "*.secretlisa.com"]),
      ];
    }
  
    // 返回修改后的配置
    return config;
  }
  
  // https://wiki.metacubex.one/config/proxy-groups/
  function getProxyGroups() {
    // 策略组通用配置
    const groupBaseOption = {
      interval: 300,
      timeout: 3000,
      url: "https://www.google.com/generate_204",
      lazy: true,
      "max-failed-times": 3,
      hidden: false,
    };
    const proxyGroups = [
      {
        ...groupBaseOption,
        name: "PROXY",
        type: "select",
        proxies: ["DIRECT", "HK", "JP", "SG", "TW", "US"],
        "include-all": true,
        "exclude-filter": "(?i)Traffic|Expire",
        icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxZW0iIGhlaWdodD0iMWVtIiB2aWV3Qm94PSIwIDAgNjQgNjQiPgoJPHBhdGggZD0iTTAgMGg2NHY2NEgweiIgZmlsbD0ibm9uZSIgLz4KCTxwYXRoIGZpbGw9IiM0YzUzNTkiIGQ9Ik00LjUgMi4yYy0zLjUgMi4yLTMuNCAyNS41LjggMzNsMjYuMS0xNmMtNC03LjEtMjMuNi0xOS0yNi45LTE3IiAvPgoJPHBhdGggZmlsbD0iI2Y3YTRhNCIgZD0iTTkuNSAxMS4zYy0xLjUuOS0yLjIgMTYuMi40IDIxbDE2LjctMTAuMmMtMi40LTQuNi0xNS43LTExLjYtMTcuMS0xMC44IiAvPgoJPHBhdGggZmlsbD0iIzRjNTM1OSIgZD0iTTU5LjUgMi4yYzMuNSAyLjIgMy40IDI1LjUtLjcgMzNsLTI2LjEtMTZjMy45LTcuMSAyMy41LTE5IDI2LjgtMTciIC8+Cgk8cGF0aCBmaWxsPSIjZjdhNGE0IiBkPSJNNTQuNSAxMS4zYzEuNS45IDIuMiAxNi4yLS40IDIxTDM3LjMgMjIuMWMyLjUtNC42IDE1LjgtMTEuNiAxNy4yLTEwLjgiIC8+Cgk8cGF0aCBmaWxsPSIjNGM1MzU5IiBkPSJNMzEuOCAxMy4xQzQuNyAxMy4xIDIuMiAzMi41IDIuMiA0My41QzIuMiA0OCAxNS40IDYyIDMxLjggNjJzMjkuNi0xNCAyOS42LTE4LjVjMC0xMS0yLjUtMzAuNC0yOS42LTMwLjQiIC8+Cgk8cGF0aCBmaWxsPSIjYmZmZmFiIiBkPSJNMjQuMiAzOC43cy0zLjEgNC44LTguOCAzLjNzLTYtNy4yLTYtNy4yczMuMS00LjggOC44LTMuM2M1LjggMS41IDYgNy4yIDYgNy4yIiAvPgoJPHBhdGggZmlsbD0iIzkzZTY3ZiIgZD0iTTIzLjYgMzYuMnMtMi43IDMtNi41IDNjLTQuMSAwLTYuNS01LjktNi41LTUuOXMyLjctMy4xIDcuNi0xLjljNC41IDEuMiA1LjQgNC44IDUuNCA0LjgiIC8+Cgk8cGF0aCBmaWxsPSIjNGM1MzU5IiBkPSJNMTkuNCAzNi4xYzAgNi42LTMuMiA2LjYtMy4yIDBjLjEtNi42IDMuMi02LjYgMy4yIDAiIC8+Cgk8cGF0aCBmaWxsPSIjYmZmZmFiIiBkPSJNMzkuNCAzOC43czMuMSA0LjggOC44IDMuM3M2LTcuMiA2LTcuMnMtMy4xLTQuOC04LjgtMy4zYy01LjggMS41LTYgNy4yLTYgNy4yIiAvPgoJPHBhdGggZmlsbD0iIzkzZTY3ZiIgZD0iTTM5LjkgMzYuMnMyLjcgMyA2LjUgM2M0LjEgMCA2LjUtNS45IDYuNS01LjlzLTIuNy0zLjEtNy42LTEuOWMtNC41IDEuMi01LjQgNC44LTUuNCA0LjgiIC8+Cgk8cGF0aCBmaWxsPSIjNGM1MzU5IiBkPSJNNDQuMSAzNi4xYzAgNi42IDMuMiA2LjYgMy4yIDBzLTMuMi02LjYtMy4yIDAiIC8+Cgk8cGF0aCBmaWxsPSIjZmZmIiBkPSJNNDAuNCA0NGMtMi42LTItNS40LTguNy04LjYtOC43UzI1LjcgNDIgMjMuMSA0NGMtNC4xIDMuMi0xNSA2LjgtMTUgNi44UzE5LjcgNjEgMzEuNyA2MXMyMy42LTEwLjIgMjMuNi0xMC4yYy4xIDAtMTAuOC0zLjYtMTQuOS02LjgiIC8+Cgk8ZWxsaXBzZSBjeD0iMzEuOCIgY3k9IjU0LjUiIGZpbGw9IiNmZjk0YTQiIHJ4PSIxLjciIHJ5PSIyLjUiIC8+Cgk8ZyBmaWxsPSIjNGM1MzU5Ij4KCQk8cGF0aCBkPSJNNDAuMiA1My4xYy0xIC42LTIuMS44LTMuMS44Yy0xLjEtLjEtMi4xLS40LTIuOS0xLjFjLS44LS42LTEuNC0xLjUtMS42LTIuNmwtLjgtNC41bC0uOCA0LjVjLS4yIDEtLjggMS45LTEuNiAyLjZzLTEuOSAxLTIuOSAxLjFjLTEuMSAwLTIuMi0uMi0zLjEtLjhjLTEtLjYtMS44LTEuNS0yLjItMi43Yy4xIDEuMy43IDIuNSAxLjcgMy40czIuMyAxLjQgMy41IDEuNGMxLjQuMSAyLjctLjMgMy44LTEuMWMuNi0uNCAxLjEtMSAxLjUtMS42Yy40LjYuOSAxLjIgMS41IDEuNmMxLjEuOCAyLjUgMS4yIDMuOCAxLjFzMi42LS42IDMuNi0xLjRjMS0uOSAxLjctMi4xIDEuNy0zLjRjLS4zIDEuMS0xLjEgMi4xLTIuMSAyLjciIC8+CgkJPHBhdGggZD0iTTM1LjggNDQuOGMtLjgtMS0zLjMtMS4xLTQtMS4xcy0zLjIuMS00IDEuMWMtLjYuNy0uMSAyLjUgMS40IDRjMSAxIDEuOSAxLjMgMi42IDEuM3MxLjctLjMgMi42LTEuM2MxLjUtMS42IDItMy4zIDEuNC00IiAvPgoJPC9nPgo8L3N2Zz4K",
      },
      {
        ...groupBaseOption,
        name: "JP",
        type: "select",
        "include-all-proxies": true,
        filter: "(?i)日本|jp|tokyo|japan|東京",
        icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxZW0iIGhlaWdodD0iMWVtIiB2aWV3Qm94PSIwIDAgNzIgNzIiPgoJPHBhdGggZD0iTTAgMGg3MnY3MkgweiIgZmlsbD0ibm9uZSIgLz4KCTxwYXRoIGZpbGw9IiM5MmQzZjUiIGQ9Ik0xNy4xMzUgNTguODk5cy0yLTEzLjUgMTAtMTMuNWMzLjE5MSAyLjEyOCA1LjkyNiAzLjU5OCA5IDMuNTkyaC0uMTI1YzMuMTAyLS4xNTIgNS40MDgtMi4xNjQgOC42LTQuMjkyYzE1LjU3IDAgMTAuOCAxNC4yIDEwLjggMTQuMiIgLz4KCTxwYXRoIGZpbGw9IiM2MWIyZTQiIGQ9Ik00OS4yOTcgNTguODYxVjQ1Ljk4NmwtNC40OTEtLjc4NHY3LjI0NUgyNi45MjlsLjAwMi03LjI0NWwtNC42NjYuNzg0djEyLjg3NXoiIC8+Cgk8cGF0aCBmaWxsPSIjZDBjZmNlIiBkPSJtNjcuMDg3IDQzLjQyM2wtNi45NSAxNi4zNDloLTI0Ljk5bDYuOTUtMTYuMzQ5eiIgLz4KCTxwYXRoIGZpbGw9IiM5YjliOWEiIGQ9Im02Ny4zMDMgNDMuNDIzbC02Ljk1IDE2LjM0OWgtOC45OWw2Ljk1LTE2LjM0OXoiIC8+Cgk8cGF0aCBmaWxsPSIjZjRhYTQxIiBkPSJNNDkuMTYzIDMzLjc4OGMtMi4xMTMgNS4yODUtNy40MiA4LjcwMy0xMy42MzEgOC43MDNjLTUuMzU1IDAtMTEuMzEtMy4zMDgtMTMuNDIzLTguNTkybC0uMDc1LS4xODJjLS42Ny0xLjY1Ny0uNTYyLTMuNjg2LS41NjItNS41ODNMMjMuNjI2IDkuMzdsNi4wMDggNS44NDNhMTQuNCAxNC40IDAgMCAxIDUuNTg2LTEuMTI0aC42MjRjMS45MTktLjAwMiAzLjgxOC4zOCA1LjU4NiAxLjEyNGw2LjU5NS02LjQyM2wyLjE4NyAxOS42MzZhMTQuMyAxNC4zIDAgMCAxLTEuMDQgNS4zNjYiIC8+Cgk8cGF0aCBmaWxsPSIjZTI3MDIyIiBkPSJNMzUuNTMyIDQyLjQ5YzYuMjMxLjIgMTEuOTU1LTMuMzk3IDE0LjA2OC04LjY4MmwuMDY1LS4xMzRjLjY3LTEuNjU4LjU2My0zLjk5OC41NjMtNS44OTVMNDguMDI1IDguNzkiIC8+Cgk8cGF0aCBmaWxsPSIjYjM5OWM4IiBkPSJtMjIuNjUyIDE3LjdsLS40ODcgNC43MjhsMjcuMTMyLTEuNjQxbC0uMjgzLTIuNDU0eiIgLz4KCTxwYXRoIGZpbGw9IiNiMzk5YzgiIGQ9Ik01MC44OTcgMTkuNmEyIDIgMCAxIDEtNCAwYTIgMiAwIDAgMSA0IDAiIC8+Cgk8cGF0aCBmaWxsPSIjZmZmIiBkPSJNNDcuMDcyIDI0Ljk3NXMtOC4xNjggMy40MDctNy43ODMgMy44NGM3LjgxNSA3LjAxNiA4LjQyOC0yLjg2MyA3Ljc4My0zLjg0bS0yMi40NDQgMHM3LjU1NyA0LjAxIDcuNzg0IDMuODRjLTcuNTQ1IDcuMzg0LTguNTQ2LTIuMjM3LTcuNzg0LTMuODRtMjkuMDk0IDI2Ljc2M2EzLjQyIDMuNDIgMCAwIDEtMi44NSAyYy0xLjEwMyAwLTEuNjItLjg5Ni0xLjE1LTJhMy40MiAzLjQyIDAgMCAxIDIuODQ5LTJjMS4xMDMgMCAxLjYxOS44OTYgMS4xNSAyIiAvPgoJPHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMiIgZD0iTTM2Ljg3MiA0Ny44OTljLS4zNTIuMDU0LS43MS4wODItMS4wNjYuMDhoLjEyNWMtMy4wNzQuMDA3LTUuODA4LTEuNDYzLTktMy41OTFjLTEyIDAtOS44ODYgMTMuNTYtOS44ODYgMTMuNTYiIC8+Cgk8cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIyIiBkPSJNMzUuNDY3IDUyLjEzM2gtOC41MzhsLjAwMi03LjI0NW0tNC42NjYuODY5djEyLjExbTEyLjg4MiAxLjkwNWgyNC45OWw2Ljk1LTE2LjM0OWgtMjQuOTl6bS0xMC45Ny4wMDFoMTAuOTciIC8+Cgk8cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIxLjgiIGQ9Im0zOC4yOTQgMzUuNTg5bC0yLjQ0NC0zLjAxNG0tMi40NDMgMy4wMTRsMi40NDMtMy4wMTRtLTIuNDQzIDBoNC44ODciIC8+Cgk8cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIyIiBkPSJtNDkuNzY3IDIzLjg2OWwuNDM4IDQuMTg0YTEzLjcgMTMuNyAwIDAgMS0xLjAxNyA1LjE5bS0yNi42NzYtLjAwMWExMy43IDEzLjcgMCAwIDEtMS4wMTctNS4xODlsMi4xMzgtMTguOTlsNi40NSA2LjIxMWExNC4yIDE0LjIgMCAwIDEgNS40NjItMS4wODZoLjYxYTE0LjIgMTQuMiAwIDAgMSA1LjQ2NCAxLjA4Nmw2LjQ0OC02LjIxbC42NjYgNi4zOTgiIC8+Cgk8cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIxLjgiIGQ9Ik0yOC4xMTIgMzkuOTcyYTE0LjEgMTQuMSAwIDAgMCA3LjQzMyAyLjA5N2guNjFjMi42MjUuMDA1IDUuMTk5LS43MiA3LjQzMy0yLjA5NyIgLz4KCTxlbGxpcHNlIGN4PSIyOC41MiIgY3k9IjI3Ljc1MiIgcng9IjEuMjIyIiByeT0iMS4yMDYiIC8+Cgk8ZWxsaXBzZSBjeD0iNDMuMTgxIiBjeT0iMjcuNzUyIiByeD0iMS4yMjIiIHJ5PSIxLjIwNiIgLz4KCTxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2Utd2lkdGg9IjEuNiIgZD0iTTQ3LjA3MiAyNC45NDdzLTguMTY4IDMuNDA4LTcuNzgzIDMuODRjNy44MTUgNy4wMTYgOC40MjgtMi44NjIgNy43ODMtMy44NG0zLjg1IDEyLjI0OGwtNS40OTgtMy4wMTVtMy4yNTQgNS42MjlsLTUuNDk3LTMuMDE0TTI0LjYyOCAyNC45NDdzNy41NTcgNC4wMSA3Ljc4NCAzLjg0Yy03LjU0NSA3LjM4NC04LjU0Ni0yLjIzNy03Ljc4NC0zLjg0bS0zLjg0OSAxMi4yNDhsNS40OTctMy4wMTVtLTMuMjU0IDUuNjI5bDUuNDk4LTMuMDE0bTE4LjQ3OC0xOC41MTFMMjIuNjUyIDE3LjdsLS40ODcgNC43MjhsMjQuODQtMS41MDIiIC8+Cgk8cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIxLjYiIGQ9Ik01MC40OTcgMTkuNmEyIDIgMCAxIDEtNCAwYTIgMiAwIDAgMSA0IDAiIC8+Cjwvc3ZnPgo=",
      },
      {
        ...groupBaseOption,
        name: "HK",
        type: "select",
        "include-all-proxies": true,
        filter: "(?i)港|hk|hongkong|hong kong",
        icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxZW0iIGhlaWdodD0iMWVtIiB2aWV3Qm94PSIwIDAgODAgODAiPgoJPHBhdGggZD0iTTAgMGg4MHY4MEgweiIgZmlsbD0ibm9uZSIgLz4KCTxnIGZpbGw9Im5vbmUiPgoJCTxwYXRoIGZpbGw9IiNmMmM5NGMiIGQ9Im00MCAxMmw2Ljk2NSAxMS4xODVsMTIuODM0LTIuOTg0bC0yLjk4NCAxMi44MzRMNjggNDBsLTExLjE4NSA2Ljk2NWwyLjk4NCAxMi44MzRsLTEyLjgzNC0yLjk4NEw0MCA2OGwtNi45NjUtMTEuMTg1bC0xMi44MzQgMi45ODRsMi45ODQtMTIuODM0TDEyIDQwbDExLjE4NS02Ljk2NWwtMi45ODQtMTIuODM0bDEyLjgzNCAyLjk4NHoiIC8+CgkJPHBhdGggZmlsbD0iI2ViNTc1NyIgZD0iTTM1Ljc1NyAyOS43NTdhMTEuMDg2IDExLjA4NiAwIDEgMSA4LjQ4NiAyMC40ODRhMTEuMDg2IDExLjA4NiAwIDAgMS04LjQ4Ni0yMC40ODQiIC8+Cgk8L2c+Cjwvc3ZnPgo=",
      },
      {
        ...groupBaseOption,
        name: "TW",
        type: "select",
        "include-all-proxies": true,
        filter: "(?i)台湾|tw|taiwan|台北|taipei",
        icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxZW0iIGhlaWdodD0iMWVtIiB2aWV3Qm94PSIwIDAgMzYgMzYiPgoJPHBhdGggZD0iTTAgMGgzNnYzNkgweiIgZmlsbD0ibm9uZSIgLz4KCTxwYXRoIGZpbGw9IiNmZTAwMDAiIGQ9Ik0zMiA1SDE3djEzSDB2OWE0IDQgMCAwIDAgNCA0aDI4YTQgNCAwIDAgMCA0LTRWOWE0IDQgMCAwIDAtNC00IiAvPgoJPHBhdGggZmlsbD0iIzAwMDA5NSIgZD0iTTE3IDVINGE0IDQgMCAwIDAtNCA0djloMTd6bS02LjA2MyA0LjYxbDIuMDM1LS41NDhsLTEuNDkxIDEuNDg3YTIuOSAyLjkgMCAwIDAtLjU0NC0uOTM5bS4yNTEgMS44OWEyLjQzOCAyLjQzOCAwIDEgMS00Ljg3NiAwYTIuNDM4IDIuNDM4IDAgMCAxIDQuODc2IDBtMC00LjIyMmwtLjU0OCAyLjAzNWEyLjkgMi45IDAgMCAwLS45MzktLjU0NHpNOC43NSA2LjYyNWwuNTQyIDIuMDM0cS0uMjY0LS4wNS0uNTQyLS4wNTJjLS4yNzgtLjAwMi0uMzY3LjAxOS0uNTQyLjA1MnptLS45NTEgMi4xNDRhMi45IDIuOSAwIDAgMC0uOTM5LjU0NGwtLjU0OC0yLjAzNXptLTEuMjM2Ljg0MWEyLjkgMi45IDAgMCAwLS41NDQuOTM5TDQuNTI4IDkuMDYyem0tLjY1NCAxLjM0OGEyLjkgMi45IDAgMCAwIDAgMS4wODRMMy44NzUgMTEuNXptLjExIDEuNDkyYy4xMjEuMzQ4LjMwOC42NjYuNTQ0LjkzOWwtMi4wMzUuNTQ4em0uMjkzIDMuMjcybC41NDgtMi4wMzVjLjI3My4yMzYuNTkxLjQyMy45MzkuNTQ0em0yLjQzOC42NTNsLS41NDItMi4wMzRhMi45IDIuOSAwIDAgMCAxLjA4NCAwem0uOTUxLTIuMTQ0Yy4zNDgtLjEyMS42NjYtLjMwOC45MzktLjU0NGwuNTQ4IDIuMDM1em0xLjIzNi0uODQxYy4yMzctLjI3My40MjMtLjU5MS41NDQtLjkzOWwxLjQ5MSAxLjQ4N3ptLjY1NC0xLjM0OGEyLjkgMi45IDAgMCAwIDAtMS4wODRsMi4wMzQuNTQyeiIgLz4KCTxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik05LjI5MiA4LjY1OUw4Ljc1IDYuNjI1bC0uNTQyIDIuMDM0cS4yNjQtLjA1LjU0Mi0uMDUyYy4yNzgtLjAwMi4zNjcuMDE5LjU0Mi4wNTJNNS44NTcgMTEuNXEwLS4yNzguMDUyLS41NDJsLTIuMDM0LjU0MmwyLjAzNC41NDJhMyAzIDAgMCAxLS4wNTItLjU0Mm0yLjM1MSAyLjg0MWwuNTQyIDIuMDM0bC41NDItMi4wMzRhMi45IDIuOSAwIDAgMS0xLjA4NCAwbTMuNDM1LTIuODQxcTAgLjI3OC0uMDUyLjU0MmwyLjAzNC0uNTQybC0yLjAzNC0uNTQycS4wNS4yNjQuMDUyLjU0Mm0tLjQ1NS00LjIyMkw5LjcwMSA4Ljc2OWMuMzQ4LjEyMi42NjYuMzA4LjkzOS41NDR6bS0uMjUxIDYuMTEybDIuMDM1LjU0OGwtMS40OTEtMS40ODdhMi45IDIuOSAwIDAgMS0uNTQ0LjkzOW0tNC42MjUgMi4zMzJsMS40ODctMS40OTFhMi45IDIuOSAwIDAgMS0uOTM5LS41NDR6bS4yNTEtNi4xMTJsLTIuMDM1LS41NDhsMS40OTEgMS40ODdjLjEyMS0uMzQ4LjMwNy0uNjY1LjU0NC0uOTM5bTMuMTM4IDQuNjIxbDEuNDg3IDEuNDkxbC0uNTQ4LTIuMDM1YTIuOSAyLjkgMCAwIDEtLjkzOS41NDRNNi4wMTkgMTIuNDVsLTEuNDkxIDEuNDg3bDIuMDM1LS41NDhhMi45IDIuOSAwIDAgMS0uNTQ0LS45MzltMS43OC0zLjY4MUw2LjMxMiA3LjI3OGwuNTQ4IDIuMDM1Yy4yNzQtLjIzNy41OTEtLjQyMy45MzktLjU0NG01LjE3My4yOTNsLTIuMDM1LjU0OGMuMjM3LjI3My40MjMuNTkxLjU0NC45Mzl6IiAvPgoJPGNpcmNsZSBjeD0iOC43NSIgY3k9IjExLjUiIHI9IjIuNDM4IiBmaWxsPSIjZmZmIiAvPgo8L3N2Zz4K",
      },
      {
        ...groupBaseOption,
        name: "SG",
        type: "select",
        "include-all-proxies": true,
        filter: "(?i)新加坡|sg|singapore",
        icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxZW0iIGhlaWdodD0iMWVtIiB2aWV3Qm94PSIwIDAgNzIgNzIiPgoJPHBhdGggZD0iTTAgMGg3MnY3MkgweiIgZmlsbD0ibm9uZSIgLz4KCTxwYXRoIGZpbGw9IiNkMjJmMjciIGQ9Ik01IDE3aDYydjM4SDV6IiAvPgoJPHBhdGggZmlsbD0iI2ZmZiIgZD0iTTUgMzZoNjJ2MTlINXoiIC8+Cgk8Y2lyY2xlIGN4PSIyMCIgY3k9IjIyIiByPSIxIiBmaWxsPSIjZmZmIiAvPgoJPGNpcmNsZSBjeD0iMTgiIGN5PSIyNyIgcj0iMSIgZmlsbD0iI2ZmZiIgLz4KCTxjaXJjbGUgY3g9IjIyIiBjeT0iMjciIHI9IjEiIGZpbGw9IiNmZmYiIC8+Cgk8Y2lyY2xlIGN4PSIxNyIgY3k9IjI0IiByPSIxIiBmaWxsPSIjZmZmIiAvPgoJPGNpcmNsZSBjeD0iMjMiIGN5PSIyNCIgcj0iMSIgZmlsbD0iI2ZmZiIgLz4KCTxwYXRoIGZpbGw9IiNmZmYiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBkPSJNMTEuMTk5IDI0LjkyM0E0Ljg3IDQuODcgMCAwIDEgMTUgMjAuMDk0YTQuNSA0LjUgMCAwIDAtLjkxMi0uMDk0YTQuOTI3IDQuOTI3IDAgMCAwIDAgOS44NDVhNC41IDQuNSAwIDAgMCAuOTEyLS4wOTRhNC44NyA0Ljg3IDAgMCAxLTMuODAxLTQuODI4IiAvPgoJPHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMiIgZD0iTTUgMTdoNjJ2MzhINXoiIC8+Cjwvc3ZnPgo=",
      },
      {
        ...groupBaseOption,
        name: "US",
        type: "select",
        "include-all-proxies": true,
        filter: "(?i)美国|us|usa|纽约",
        icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxZW0iIGhlaWdodD0iMWVtIiB2aWV3Qm94PSIwIDAgNTEyIDUxMiI+Cgk8cGF0aCBkPSJNMCAwaDUxMnY1MTJIMHoiIGZpbGw9Im5vbmUiIC8+Cgk8cGF0aCBmaWxsPSIjYmQzZDQ0IiBkPSJNMCAwaDUxMnY1MTJIMCIgLz4KCTxwYXRoIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSI0MCIgZD0iTTAgNThoNTEyTTAgMTM3aDUxMk0wIDIxNmg1MTJNMCAyOTVoNTEyTTAgMzc0aDUxMk0wIDQ1M2g1MTIiIC8+Cgk8cGF0aCBmaWxsPSIjMTkyZjVkIiBkPSJNMCAwaDM5MHYyNzVIMHoiIC8+Cgk8bWFya2VyIGlkPSJTVkcxeU9HemVDeiIgbWFya2VySGVpZ2h0PSIzMCIgbWFya2VyV2lkdGg9IjMwIj4KCQk8cGF0aCBmaWxsPSIjZmZmIiBkPSJtMTUgMGw5LjMgMjguNkwwIDExaDMwTDUuNyAyOC42IiAvPgoJPC9tYXJrZXI+Cgk8cGF0aCBmaWxsPSJub25lIiBtYXJrZXItbWlkPSJ1cmwoI1NWRzF5T0d6ZUN6KSIgZD0ibTAgMGwxOCAxMWg2NWg2NWg2NWg2NWg2Nkw1MSAzOWg2NWg2NWg2NWg2NUwxOCA2Nmg2NWg2NWg2NWg2NWg2Nkw1MSA5NGg2NWg2NWg2NWg2NUwxOCAxMjFoNjVoNjVoNjVoNjVoNjZMNTEgMTQ5aDY1aDY1aDY1aDY1TDE4IDE3N2g2NWg2NWg2NWg2NWg2Nkw1MSAyMDVoNjVoNjVoNjVoNjVMMTggMjMyaDY1aDY1aDY1aDY1aDY2eiIgLz4KPC9zdmc+Cg==",
      },
      {
        ...groupBaseOption,
        name: "CURSOR",
        type: "select",
        proxies: ["DIRECT", "HK", "JP", "SG", "TW", "US"],
        icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxZW0iIGhlaWdodD0iMWVtIiB2aWV3Qm94PSIwIDAgNzIgNzIiPgoJPHBhdGggZD0iTTAgMGg3MnY3MkgweiIgZmlsbD0ibm9uZSIgLz4KCTxwYXRoIGZpbGw9IiNmNGFhNDEiIGQ9Ik01OC4zNjMgNDkuMjgzYy0zLjU1IDguOTk1LTEyLjQ2MyAxNC44MS0yMi44OTggMTQuODFjLTguOTk1IDAtMTguOTk4LTUuNjI4LTIyLjU0OC0xNC42MjNsLS4xMjQtLjMwOGMtMS4xMjctMi44MjItLjkzMS02LjI3NS0uOTMxLTkuNTA0bDMuNjE3LTMxLjkyNWwxMC4wNzkgOS45MzJhMjMuOCAyMy44IDAgMCAxIDkuMzgzLTEuOTEzaDEuMDVjMy4zMjcgMCA2LjQ5OS42ODEgOS4zODIgMS45MTNMNTYuNDUyIDYuNzMzbDMuNjcyIDMzLjQyM2MwIDMuMjI5LS42MiA2LjMxMi0xLjc0NyA5LjEzMyIgLz4KCTxwYXRoIGZpbGw9IiNlMjcwMjIiIGQ9Ik0zNS40NjYgNjQuMDkzYzEwLjQ2Ny4zMzggMjAuMDgyLTUuNzgyIDIzLjYzMS0xNC43NzdsLjExLS4yMjhjMS4xMjYtMi44MjEuOTMxLTYuODA0LjkzMS0xMC4wMzNMNTYuNDUyIDYuNzMzIiAvPgoJPGVsbGlwc2UgY3g9IjM2IiBjeT0iNTEuNzE5IiBmaWxsPSIjZWE1YTQ3IiByeD0iNi40NTIiIHJ5PSI3Ljc1MSIgLz4KCTxlbGxpcHNlIGN4PSIyNC40NTYiIGN5PSIzNC4xOTQiIGZpbGw9IiNmZmYiIHJ4PSI3Ljc1MSIgcnk9IjYuNDUyIiB0cmFuc2Zvcm09InJvdGF0ZSgtNzAuNDk0IDI0LjQ1NiAzNC4xOTQpIiAvPgoJPGVsbGlwc2UgY3g9IjQ2Ljg0IiBjeT0iMzQuMTk1IiBmaWxsPSIjZmZmIiByeD0iNi40NTIiIHJ5PSI3Ljc1MSIgdHJhbnNmb3JtPSJyb3RhdGUoLTE5LjUwNiA0Ni44NCAzNC4xOTUpIiAvPgoJPHBhdGggZmlsbD0iI2Y0YWE0MSIgZD0iTTE1LjI5NSA2NWg5LjAzNXMxLjM3My0xMy4zNjkgMC0xNS44MWMtLjk5OS0xLjc3NC0yLjU0OC01LjI3MS02Ljg1My01LjEzOGMtMS41NTguMDQ4LTYuMDExIDEuMzQ3LTQuNzEgNS4yNTFjMS44MTMgNS40NCAzLjQyMiA0LjUwNSA0LjI5MyA2LjE3OEMxOC4yMDQgNTcuNjggMTUuMjk1IDY1IDE1LjI5NSA2NW00MS4wMjkgMEg0Ny4yOXMtMS4zNzQtMTMuMzY5IDAtMTUuODFjLjk5OC0xLjc3NCAyLjU0OC01LjI3MSA2Ljg1My01LjEzOGMxLjU1Ny4wNDggNi4wMSAxLjM0NyA0LjcxIDUuMjUxYy0xLjgxNCA1LjQ0LTMuNDIzIDQuNTA1LTQuMjk0IDYuMTc4QzUzLjQxNSA1Ny42OCA1Ni4zMjQgNjUgNTYuMzI0IDY1IiAvPgoJPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLXdpZHRoPSIyIj4KCQk8cGF0aCBkPSJtNjEuNjUgNTQuNDVsLTQuMDQtMi4yNW0tLjA2IDcuMzhsLTMuMjEtMS43OE0xMi45MiA0Ni40OHMtLjAxLS4wMSAwLS4wMWMtLjY3LTIuMTktMS4wMy00LjUtMS4wMy02LjlsMy41OS0zMi4zMmwxMC44MyAxMC41N2EyMy41NSAyMy41NSAwIDAgMSA5LjE4LTEuODVoMS4wMmMzLjI2IDAgNi4zNi42NiA5LjE4IDEuODVMNTYuNTIgNy4yNWwzLjU5IDMyLjMyYzAgMi41OS0uNDEgNS4wNy0xLjE5IDcuNE0yNC43IDYwLjU2YzMuMjMgMS42NyA2LjkgMi42MSAxMC43OSAyLjYxaDEuMDJjMy43NSAwIDcuMjgtLjg3IDEwLjQzLTIuNDJNMTQuMSA1Mi4zNmwtMy43NSAyLjA5bTYuOSAzLjU3bC0yLjggMS41NiIgLz4KCQk8ZWxsaXBzZSBjeD0iMzYiIGN5PSI1MS43MTkiIHJ4PSI2LjQ1MiIgcnk9IjcuNzUxIiAvPgoJCTxlbGxpcHNlIGN4PSIyNC40NTYiIGN5PSIzNC4xOTQiIHJ4PSI3Ljc1MSIgcnk9IjYuNDUyIiB0cmFuc2Zvcm09InJvdGF0ZSgtNzAuNDk0IDI0LjQ1NiAzNC4xOTQpIiAvPgoJCTxlbGxpcHNlIGN4PSI0Ni44NCIgY3k9IjM0LjE5NSIgcng9IjYuNDUyIiByeT0iNy43NTEiIHRyYW5zZm9ybT0icm90YXRlKC0xOS41MDYgNDYuODQgMzQuMTk1KSIgLz4KCQk8cGF0aCBkPSJNMTUuMjk1IDY1aDkuMDM1czEuMzczLTEzLjM2OSAwLTE1LjgxYy0uOTk5LTEuNzc0LTIuNTQ4LTUuMjcxLTYuODUzLTUuMTM4Yy0xLjU1OC4wNDgtNi4wMTEgMS4zNDctNC43MSA1LjI1MWMxLjgxMyA1LjQ0IDMuNDIyIDQuNTA1IDQuMjkzIDYuMTc4QzE4LjIwNCA1Ny42OCAxNS4yOTUgNjUgMTUuMjk1IDY1bTQxLjAyOSAwSDQ3LjI5cy0xLjM3NC0xMy4zNjkgMC0xNS44MWMuOTk4LTEuNzc0IDIuNTQ4LTUuMjcxIDYuODUzLTUuMTM4YzEuNTU3LjA0OCA2LjAxIDEuMzQ3IDQuNzEgNS4yNTFjLTEuODE0IDUuNDQtMy40MjMgNC41MDUtNC4yOTQgNi4xNzhDNTMuNDE1IDU3LjY4IDU2LjMyNCA2NSA1Ni4zMjQgNjUiIC8+Cgk8L2c+Cjwvc3ZnPgo="
      },
    ];
    return proxyGroups;
  }
  
  function getRuleProviders() {
    // 规则集合通用配置
    const ruleProviderCommon = {
      type: "http",
      format: "yaml",
      interval: 86400,
    };
  
    // 规则集合配置
    const ruleProviders = {
      direct: {
        ...ruleProviderCommon,
        behavior: "domain",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/direct.txt",
        path: "./ruleset/loyalsoldier/direct.yaml",
      },
      proxy: {
        ...ruleProviderCommon,
        behavior: "domain",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/proxy.txt",
        path: "./ruleset/loyalsoldier/proxy.yaml",
      },
      reject: {
        ...ruleProviderCommon,
        behavior: "domain",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/reject.txt",
        path: "./ruleset/loyalsoldier/reject.yaml",
      },
      private: {
        ...ruleProviderCommon,
        behavior: "domain",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/private.txt",
        path: "./ruleset/loyalsoldier/private.yaml",
      },
      apple: {
        ...ruleProviderCommon,
        behavior: "domain",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/apple.txt",
        path: "./ruleset/loyalsoldier/apple.yaml",
      },
      icloud: {
        ...ruleProviderCommon,
        behavior: "domain",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/icloud.txt",
        path: "./ruleset/loyalsoldier/icloud.yaml",
      },
      google: {
        ...ruleProviderCommon,
        behavior: "domain",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/google.txt",
        path: "./ruleset/loyalsoldier/google.yaml",
      },
      gfw: {
        ...ruleProviderCommon,
        behavior: "domain",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/gfw.txt",
        path: "./ruleset/loyalsoldier/gfw.yaml",
      },
      "tld-not-cn": {
        ...ruleProviderCommon,
        behavior: "domain",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/tld-not-cn.txt",
        path: "./ruleset/loyalsoldier/tld-not-cn.yaml",
      },
      telegramcidr: {
        ...ruleProviderCommon,
        behavior: "ipcidr",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/telegramcidr.txt",
        path: "./ruleset/loyalsoldier/telegramcidr.yaml",
      },
      lancidr: {
        ...ruleProviderCommon,
        behavior: "ipcidr",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/lancidr.txt",
        path: "./ruleset/loyalsoldier/lancidr.yaml",
      },
      cncidr: {
        ...ruleProviderCommon,
        behavior: "ipcidr",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/cncidr.txt",
        path: "./ruleset/loyalsoldier/cncidr.yaml",
      },
      applications: {
        ...ruleProviderCommon,
        behavior: "classical",
        url: "https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/applications.txt",
        path: "./ruleset/loyalsoldier/applications.yaml",
      },
      openai: {
        ...ruleProviderCommon,
        behavior: "classical",
        url: "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/OpenAI/OpenAI.yaml",
        path: "./ruleset/blackmatrix7/openai.yaml",
      },
      chatgpt: {
        ...ruleProviderCommon,
        behavior: "classical",
        url: "https://raw.githubusercontent.com/G4free/clash-ruleset/main/ruleset/ChatGPT.yaml",
        path: "./ruleset/G4free/chatgpt.yaml",
      },
      cursor: {
        ...ruleProviderCommon,
        behavior: "classical",
        url: "https://raw.githubusercontent.com/SkywalkerJi/Clash-Rules/refs/heads/master/AI/Cursor.yaml",
        path: "./ruleset/SkywalkerJi/cursor.yaml",
      },
      adblock: {
        ...ruleProviderCommon,
        behavior: "classical",
        url: "https://raw.githubusercontent.com/REIJI007/AdBlock_Rule_For_Clash/main/adblock_reject.yaml",
        path: "./ruleset/REIJI007/adblock_reject.yaml",
      },
    };
    return ruleProviders;
  }
  
  // Define main function (script entry)
  // function main(config, profileName) {
  //   return config;
  // }
  
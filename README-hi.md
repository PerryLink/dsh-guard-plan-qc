# dsh-guard-plan-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन लोकल रीड-ओनली प्लगइन
<!-- /automd:compat -->

## परिचय

`dsh-guard-plan-qc` सुरक्षा अधिकारियों और PPE समन्वयकों के लिए DeepSeek Harness (DSH) का एक ऑफ़लाइन रीड-ओनली प्लगइन है। यह JSON या YAML PPE आवंटन तालिका पढ़ता है और `rules/guard-plan-qc.yaml` (`GP-001`–`GP-006`) के विरुद्ध आवश्यक कॉलम, धनात्मक मात्रा पार्सिंग, प्रति-व्यक्ति अनुपात, जारी करने की तिथि सीमा, समाप्ति क्रम और अनिवार्य श्रेणी कवरेज की जाँच करता है।

![dsh-guard-plan-qc टूल कार्ड](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### इंस्टॉल के बाद पहली जाँच

> बंडल किए गए नमूने पर यह जाँच चलाएँ और बताएँ कि कितनी समस्याएँ मिलीं और उनकी गंभीरता क्या है।

*(बंडल नमूना: `samples/quickstart/input/GP-001-unsafe.json`)*

2. बिल्ड के बाद बंडल नमूना चलाएँ:

```sh
node samples/quickstart/run.mjs --json
```

अपेक्षित आउटपुट: `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}`। अनइंस्टॉल के लिए `dsh plugin --profile <name> remove dsh-guard-plan-qc` चलाएँ।

## मुख्य क्षमताएँ

- **तालिका संगति के 6 नियम**: आवश्यक फ़ील्ड (`GP-001`), धनात्मक मात्रा (`GP-002`), कर्मचारी × प्रति-व्यक्ति मानक (`GP-003`), अवधि के भीतर जारी तिथि (`GP-004`), समाप्ति तिथि क्रम (`GP-005`), और अनिवार्य PPE श्रेणियाँ (`GP-006`)।
- **स्प्रेडशीट-अनुकूल पार्सिंग**: इकाई व पूर्ण-चौड़ाई अंकों (`2双`, `1,200`, `１２`, `1.5`) को पार्स करता है और अपार्सनीय टेक्स्ट को शून्य/ऋणात्मक मान से अलग करता है।
- **स्पष्ट `skipped` और ईमानदार उद्धरण**: `factors` और `requiredCategories` डिफ़ॉल्ट रूप से खाली हैं (`skipped`); GB 39800.1—2020 का शब्दशः पाठ शामिल न होने से गंभीरता `warn`/`info` तक सीमित है।
- **रीड-ओनली गैर-निर्णायक आउटपुट**: स्रोत फ़ाइल कभी नहीं बदलती और संरचित `issues`, `skipped`, `warnings` मिलते हैं।

## कार्यप्रणाली

प्लगइन हेडर (`headcount`, `periodFrom`, `periodTo`) और `rows[]` को इन-मेमोरी नियम इंजन में मूल्यांकित करता है और बिना नेटवर्क या मॉडल कॉल के `issues[]` व `skipped[]` बनाता है।

![dsh-guard-plan-qc वर्कफ़्लो आरेख](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## कमांड, टूल और UI

- **टूल**: `guard_plan_qc` (JSON/YAML फ़ाइल या इनलाइन इनपुट; पूरा विवरण [docs/configuration.md](docs/configuration.md) में)।
- **UI**: सीधे DSH टूल परिणाम कार्ड में रेंडर होता है।

## कॉन्फ़िगरेशन

शीर्ष-स्तरीय विकल्पों में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs` और नियम-स्तरीय विकल्पों में `requiredFields`, `factors`, `requiredCategories` शामिल हैं। विस्तृत संदर्भ [docs/configuration.md](docs/configuration.md) में देखें।

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: पूर्णतः स्थानीय रीड-ओनली ESM प्लगइन (`network: false`, `writes: []`)।
- **कोई अंतर्निहित कोटा मान नहीं**: प्रति-व्यक्ति कोटा या अनिवार्य PPE सूची हार्डकोड नहीं करता और न ही सुरक्षा रेटिंग का निर्णय देता है।
- **उद्धरण सुरक्षा**: GB 39800.1—2020 का शब्दशः पाठ न होने से `check:citations` गंभीरता सीमा लागू करता है।

## संगतता

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित), Node.js `^24.22.3 || >=26.13.1`, और `pnpm@11.28.5`।
- **इतिहास**: [CHANGELOG.md](CHANGELOG.md) देखें।

## विस्तार और उन्नत उपयोग

- **संगठन टेम्पलेट**: `rules/guard-plan-qc.yaml` की प्रतिलिपि बनाकर `requiredFields`, `factors` व `requiredCategories` सेट करें और `rulesFile` में दें।
- **चैट रूपांतरण**: Excel तालिका को JSON/YAML में बदलकर `guard_plan_qc` चलाएँ।

## FAQ

**क्या प्लगइन बताता है कि प्रति व्यक्ति कितने PPE चाहिए?**
नहीं। `factors` और `requiredCategories` कार्यस्थल जोखिम मूल्यांकन पर निर्भर करते हैं, इसलिए डिफ़ॉल्ट रूप से खाली (`skipped`) रहते हैं।

**क्या अपार्सनीय टेक्स्ट और शून्य मान एक जैसे रिपोर्ट होते हैं?**
नहीं। `GP-002` दोनों को अलग-अलग रिपोर्ट करता है।

**क्या नाम में भिन्नता होने पर श्रेणी मेल खाएगी?**
`GP-006` शाब्दिक सबस्ट्रिंग मिलान करता है; अपने प्रचलित नाम `requiredCategories` में जोड़ें।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

PerryLink DeepSeek Harness प्लगइन परिवार का हिस्सा है और `dsh-hazchem-check`, `dsh-hazplan-check` व `dsh-hidden-risk-map` के साथ काम करता है। पूरी सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` टाइपचेक, टेस्ट, `check:citations`, README सिंक, सेल्फ़-कंटेंड और लॉकफ़ाइल जाँच चलाता है। [Apache-2.0](LICENSE) लाइसेंस के अंतर्गत।

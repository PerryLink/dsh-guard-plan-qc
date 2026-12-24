# dsh-guard-plan-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन केवल-पठन स्थानीय प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,469** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-guard-plan-qc); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-guard-plan-qc` सुरक्षा अधिकारियों और PPE समन्वयकों के लिए एक ऑफ़लाइन, केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML में PPE आवंटन शेड्यूल (हेडर में जनशक्ति और अवधि तथा प्रति आइटम एक पंक्ति) पढ़ता है और आवश्यक स्तंभों, धनात्मक संख्यात्मक मात्राओं, प्रति-व्यक्ति अनुपात संगति, जारी तिथि सीमाओं, समाप्ति क्रम और आवश्यक श्रेणी कवरेज के लिए `rules/guard-plan-qc.yaml` (`GP-001`–`GP-006`) के विरुद्ध इसकी जाँच करता है।

![dsh-guard-plan-qc tool card screenshot](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## त्वरित आरंभ

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

2. इसे अपने प्रोफ़ाइल पैच में सक्षम करें (`rules/guard-plan-qc.yaml` के साथ तुरंत काम करता है):

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
```

3. पंजीकरण सत्यापित करें और बंडल किया गया नमूना चलाएँ (`lib/` बनाने के लिए पहले `pnpm run build` चलाएँ):

```sh
dsh --profile <name> --dump-config | grep 'dsh-guard-plan-qc'
node samples/quickstart/run.mjs --json
```

अपेक्षित आउटपुट सारांश: `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}` (`samples/quickstart/expected/result.json` के अनुसार)। अनइंस्टॉल करने के लिए `dsh plugin --profile <name> remove dsh-guard-plan-qc` चलाएँ।

## मुख्य क्षमताएँ

- **शेड्यूल संगति के लिए छह नियम**: आवश्यक फ़ील्ड (`GP-001`), पार्स करने योग्य धनात्मक मात्राएँ (`GP-002`), जनशक्ति × प्रति-व्यक्ति कारक जाँच (`GP-003`), घोषित अवधि के भीतर जारी तिथियाँ (`GP-004`), जारी तिथि से बाद की समाप्ति तिथियाँ (`GP-005`) और आवश्यक PPE श्रेणियाँ (`GP-006`) सत्यापित करता है।
- **स्प्रेडशीट-अनुकूल मात्रा पार्सिंग**: मात्राओं को इकाइयों और पूर्ण-चौड़ाई अंकों (जैसे `2双`, `1,200`, `１２`, `1.5`) के समर्थन वाली स्ट्रिंग के रूप में पढ़ता है, और अपार्स करने योग्य सेल को शून्य या ऋणात्मक मानों से अलग करता है।
- **स्पष्ट स्किप और ईमानदार उद्धरण**: `factors` और `requiredCategories` डिफ़ॉल्ट रूप से खाली रहते हैं और `skipped` में रिपोर्ट होते हैं; चूँकि GB 39800.1—2020 का शब्दशः पाठ शामिल नहीं है, हर नियम उस अंतर को स्पष्ट रूप से बताता है और गंभीरता को `warn` या `info` तक सीमित रखता है।
- **केवल-पठन, गैर-निर्णयात्मक आउटपुट**: स्रोत फ़ाइलों को कभी नहीं बदलता और संरचित `issues`, `skipped`, `clean`, `execution` व पार्स `warnings` लौटाता है।

## कार्यप्रणाली

यह प्लगइन शुद्ध इन-मेमोरी नियम इंजन में हेडर घोषणाओं (`headcount`, `periodFrom`, `periodTo`) को `rows[]` के साथ जोड़ता है और बिना किसी नेटवर्क या मॉडल कॉल के निष्कर्षों को `issues[]` व अनिष्पादित जाँचों को `skipped[]` में विभाजित करता है।

![dsh-guard-plan-qc architecture flow](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## कमांड, टूल और UI

- **टूल**: `guard_plan_qc` (JSON/YAML फ़ाइल पथ या इनलाइन सामग्री स्वीकार करता है; पूर्ण पैरामीटर और नियम संदर्भ [docs/configuration.md](docs/configuration.md) में हैं)।
- **UI**: अतिरिक्त क्लाइंट स्लॉट या स्लैश कमांड पंजीकृत किए बिना सीधे DSH होस्ट टूल परिणाम कार्ड के माध्यम से रेंडर होता है।

## कॉन्फ़िगरेशन

शीर्ष-स्तरीय विकल्पों में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` और `timeoutMs` शामिल हैं; नियम-स्तरीय विकल्प `requiredFields`, `factors` और `requiredCategories` का समर्थन करते हैं। पूर्ण संदर्भ के लिए [docs/configuration.md](docs/configuration.md) देखें।

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: पूर्णतः स्थानीय, केवल-पठन ESM प्लगइन (`network: false`, `writes: []`), जिसमें कोई नेटवर्क अनुरोध, मॉडल कॉल या फ़ाइल लेखन नहीं है।
- **कोई अंतर्निर्मित आवंटन मानक नहीं**: प्रति-व्यक्ति कोटा या अनिवार्य PPE सूचियाँ हार्डकोड नहीं करता, और न ही जोखिम उपयुक्तता, सुरक्षा रेटिंग या कानूनी अनुपालन का निर्णय करता है।
- **उद्धरण सुरक्षा गार्ड**: GB 39800.1—2020 के शब्दशः अंश शामिल नहीं हैं; `check:citations` और `rules/citations-baseline.json` गंभीरता सीमाएँ लागू करते हैं।

## संगतता

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` और `pnpm@11.7.0`।
- **इतिहास**: [CHANGELOG.md](CHANGELOG.md) देखें।

## एक्सटेंशन और उन्नत उपयोग

- **संगठन टेम्पलेट**: `rules/guard-plan-qc.yaml` की प्रतिलिपि बनाएँ, `GP-001` के `requiredFields`, `GP-003` के `factors` और `GP-006` के `requiredCategories` कॉन्फ़िगर करें, और `rulesFile` को अपने कस्टम YAML पर इंगित करें।
- **चैट रूपांतरण**: Excel शेड्यूल को JSON/YAML में निर्यात करें या `guard_plan_qc` कॉल करने से पहले चैट में सारणीबद्ध डेटा को रूपांतरित कराएँ।

## अक्सर पूछे जाने वाले प्रश्न

**क्या यह प्लगइन बताता है कि मेरे कार्यस्थल को कौन से PPE आइटम या कितनी मात्रा चाहिए?**
नहीं। प्रति-व्यक्ति `factors` और `requiredCategories` कार्यस्थल-विशिष्ट खतरे की पहचान पर निर्भर करते हैं; दोनों खाली आते हैं और संगठन द्वारा कॉन्फ़िगर किए जाने तक `skipped` में दिखते हैं।

**क्या अपार्स करने योग्य सेल (जैसे 「若干」) और शून्य मात्राएँ एक ही तरह रिपोर्ट की जाती हैं?**
नहीं। `GP-002` अपार्स करने योग्य टेक्स्ट को शून्य या ऋणात्मक संख्यात्मक मानों से अलग करता है क्योंकि दोनों के लिए अलग सुधार चाहिए।

**क्या 「安全帽」 「安全头盔」 नामक आवश्यक श्रेणी से मेल खाएगा?**
नहीं। `GP-006` आइटम नाम और विनिर्देशों में शाब्दिक सबस्ट्रिंग मिलान करता है; `requiredCategories` में सामान्य उपनाम शामिल करें या रजिस्टर नामकरण मानकीकृत करें।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

[PerryLink](https://github.com/PerryLink) DeepSeek Harness प्लगइन परिवार का हिस्सा, जो `dsh-hazchem-check`, `dsh-hazplan-check` और `dsh-hidden-risk-map` जैसे सुरक्षा प्लगइन का पूरक है। सभी 99 प्लगइन [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` टाइप-चेकिंग, Vitest परीक्षण, उद्धरण गार्ड (`check:citations`), README सिंक जाँच, स्व-निहित सत्यापन और लॉकफ़ाइल जाँच चलाता है। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->

# Session 1: Node.js Introduction — Theory (हिंदी में)

यह नोट्स `kirana_stock.js` असाइनमेंट के तीनों प्रश्नों (Questions 1, 2 और 3) में उपयोग होने वाले सभी प्रमुख Node.js और JavaScript concepts को सरल हिंदी में समझाते हैं।

---

## प्रश्न 1: किराना स्टोर स्टॉक डेटा, लूप और कुल स्टॉक मूल्य

### 1. Node.js क्या है?
- **Node.js** एक JavaScript Runtime Environment है, जिसकी मदद से हम JavaScript कोड को Web Browser (जैसे Chrome) के बाहर, सीधे अपने कंप्यूटर (Terminal / Command Prompt) या Server पर चला सकते हैं।
- किसी भी `.js` फ़ाइल को चलाने के लिए हम कमांड लिखते हैं:
  ```bash
  node kirana_stock.js
  ```

### 2. Array of Objects (ऑब्जेक्ट्स का ऐरे)
- जब हमें एक जैसी कई वस्तुओं (जैसे किराना दुकान के सामान) का डेटा स्टोर करना होता है, तो हम **Array of Objects** का उपयोग करते हैं।
- **Array (`[]`)**: कई items की एक सूची (list) रखने के लिए।
- **Object (`{}`)**: किसी एक item से जुड़ी अलग-अलग जानकारियाँ (`name`, `quantity`, `price`) `key: value` के रूप में रखने के लिए।
- उदाहरण:
  ```js
  const kiranaStock = [
    { name: "Basmati Rice (1kg)", quantity: 4, price: 120 },
    { name: "Toor Dal (1kg)", quantity: 8, price: 150 }
  ];
  ```

### 3. `console.log()` और Loop से Stock Value निकालना
- `console.log(...)` टर्मिनल (स्क्रीन) पर आउटपुट प्रिंट करने के लिए उपयोग होता है।
- `for` लूप की मदद से हम ऐरे के हर item पर एक-एक करके जाते हैं, प्रत्येक item का मूल्य (`quantity * price`) निकालते हैं, और सभी को जोड़कर **Total Stock Value** (`totalStockValue`) प्राप्त करते हैं।

### 4. Plain JavaScript Constraint (`require()` या npm पैकेज के बिना)
- Node.js की बुनियादी समझ के लिए पहले केवल **Plain JavaScript** (core JS + Node.js के built-in globals जैसे `console`, `process`, `setTimeout`) का उपयोग किया गया है।
- इसमें किसी बाहरी लाइब्रेरी या `require()` की आवश्यकता नहीं होती।

---

## प्रश्न 2: Command-Line Arguments (`process.argv`) और Validation

### 1. `process.argv` क्या है?
- Node.js में `process` एक global object है, जो वर्तमान में चल रहे Node प्रोग्राम की जानकारी रखता है।
- `process.argv` (Argument Vector) एक **Array** है जिसमें टर्मिनल से कमांड चलाते समय दिए गए सभी शब्द (strings) स्टोर होते हैं:
  - `process.argv[0]` → Node.js executable का path
  - `process.argv[1]` → चलायी जा रही JavaScript फ़ाइल का path (`kirana_stock.js`)
  - `process.argv[2]` → यूज़र द्वारा दिया गया पहला argument (जैसे `10`, `5`, या `abc`)
- उदाहरण: यदि आप चलाते हैं:
  ```bash
  node kirana_stock.js 5
  ```
  तो `process.argv[2]` का मान `"5"` होगा (ध्यान दें: यह हमेशा **String/Text** होता है, नंबर नहीं)।
- यदि कोई वैल्यू नहीं दी गई (`node kirana_stock.js`), तो `process.argv[2]` का मान `undefined` होता है। इस स्थिति में डिफ़ॉल्ट सीमा (`10`) उपयोग की जाती है।

### 2. `Number()` और `Number.isNaN()` से जांच (Validation)
- चूँकि `process.argv[2]` हमेशा text (string) होता है, इसलिए गणितीय तुलना (`item.quantity < lowStockLimit`) करने से पहले हम इसे `Number(rawLimit)` से नंबर में बदलते हैं।
- अगर यूज़र ने `"abc"` जैसा कोई गलत मान दिया, तो `Number("abc")` का परिणाम **`NaN`** (Not-a-Number) आता है।
- **`Number.isNaN(value)`** यह जाँचने का सुरक्षित तरीका है कि बदला गया मान `NaN` है या नहीं:
  - `Number.isNaN(Number("10"))` → `false` (वैध संख्या है)
  - `Number.isNaN(Number("abc"))` → `true` (अमान्य मान है → स्पष्ट संदेश प्रिंट करके प्रोग्राम रोक दें)
- **सावधानी**: खाली स्ट्रिंग (`""` या `"   "`) को `Number("")` करने पर `0` बन जाता है, इसलिए `rawLimit.trim() === ""` की जाँच भी जोड़ना अच्छी प्रैक्टिस है।

---

## प्रश्न 3: `process.version`, `process.platform` और `setTimeout()` (Asynchronous Execution)

### 1. `process.version` और `process.platform`
- **`process.version`**: यह बताता है कि आपके सिस्टम में Node.js का कौन-सा संस्करण (version) चल रहा है (उदाहरण: `v24.16.0`)।
- **`process.platform`**: यह बताता है कि कोड किस Operating System प्लेटफॉर्म पर चल रहा है:
  - `win32` → Windows
  - `darwin` → macOS
  - `linux` → Linux

### 2. `setTimeout()` और Non-Blocking (Asynchronous) व्यवहार
- `setTimeout(callbackFunction, delayInMs)` Node.js का एक built-in timer फ़ंक्शन है जो किसी काम को तय समय (milliseconds) के बाद चलाने के लिए schedule करता है (`2000 ms = 2 सेकंड`)।
- यहाँ बिना Promise या `async/await` के एक साधारण **plain function** पास किया जाता है:
  ```js
  setTimeout(function () {
    console.log("Supplier reorder list ready");
  }, 2000);
  ```
- **महत्वपूर्ण अवधारणा — रिपोर्ट पहले और मैसेज बाद में क्यों आता है?**
  - यद्यपि कोड में `setTimeout(...)` को स्टॉक रिपोर्ट के `for` लूप से **पहले** लिखा गया है, फिर भी Node.js इस टाइमर के लिए इंतज़ार करते हुए प्रोग्राम को रोकता (block) नहीं है।
  - Node.js का **Event Loop** टाइमर को बैकग्राउंड में रजिस्टर कर देता है और तुरंत आगे बढ़कर पूरी स्टॉक रिपोर्ट और Total Stock Value प्रिंट कर देता है।
  - जब 2000 ms (2 सेकंड) पूरे हो जाते हैं, तब Event Loop उस callback function को चलाता है और अंत में `"Supplier reorder list ready"` प्रिंट होता है।
  - इसी गुण को **Non-blocking Asynchronous Execution** कहते हैं, जो Node.js की सबसे बड़ी ताकत है।

---

## टेस्ट करने के कमांड (Testing Commands)

`session 1` फ़ोल्डर के अंदर जाकर नीचे दिए गए चारों टेस्ट कमांड चलाएँ:

1. **Limit `5` के साथ:**
   ```bash
   node kirana_stock.js 5
   ```
   *(केवल 5 से कम quantity वाले items प्रिंट होंगे)*

2. **Limit `10` के साथ:**
   ```bash
   node kirana_stock.js 10
   ```
   *(केवल 10 से कम quantity वाले items प्रिंट होंगे)*

3. **बिना किसी वैल्यू के (Default = 10):**
   ```bash
   node kirana_stock.js
   ```
   *(अपने-आप 10 की limit लागू होगी)*

4. **गलत वैल्यू `'abc'` के साथ:**
   ```bash
   node kirana_stock.js abc
   ```
   *(स्पष्ट त्रुटि संदेश प्रिंट होगा कि कृपया एक मान्य नंबर दें)*

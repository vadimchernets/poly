# Poly — the one-line install for Windows (council 24.11.2026, the phone-computer link council, plan 2.1, 2.2, 2.5, 2.6).
#
#   $env:POLY_LANG='en'; $env:POLY_AI='claude'; $env:POLY_PAIR='<pair>'; irm https://polyhelper.ai/install.ps1 | iex
#   powershell -ExecutionPolicy Bypass -File install.ps1 --lang en --ai claude --pair <pair>
#
# The same steps as site/install.sh: Python 3 (installed for this user when missing: winget, else python.org's own
# installer), SHA256SUMS + kit-install.py + <lang>/start.zip checked by SHA-256, the kit into Documents\Poly Helper, the free
# OpenCode when no AI agent is on the computer at all, then `poly.py setup --lang --ai --pair`.
# The words it prints come from config/install-words.json (site/build-install.py writes the block below).
# POLY_BASE overrides the site address (tests); POLY_MIRROR the spare address ('none' — no spare); POLY_DOCS the Documents
# folder; POLY_NO_AGENT_INSTALL=1 skips the OpenCode step.
# Eggs in more than one basket (council НАДЁЖНОСТЬ-САЙТА-2611, 27.11.2026): steps 2-3 ask polyhelper.ai first and, when it
# does not answer or its files do not match, the same files on the GitHub mirror (scripts/mirror-github.sh). Every file is
# still checked by SHA-256; a folder that is not Poly's still stops it at once.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}

$Lang = $env:POLY_LANG; $Ai = $env:POLY_AI; $Pair = $env:POLY_PAIR
for ($i = 0; $i -lt $args.Count; $i++) {
  switch -regex ($args[$i]) {
    '^--?lang$' { $Lang = $args[$i + 1]; $i++ }
    '^--?ai$'   { $Ai = $args[$i + 1]; $i++ }
    '^--?pair$' { $Pair = $args[$i + 1]; $i++ }
  }
}
if (@('en','zh','hi','es','ar','fr','bn','ru','pt','uk','id','ur','de','ja','ko','sw','fil','vi','ha','am') -notcontains "$Lang") { $Lang = 'en' }   # config/languages.json (site/build-install.py)
$Ai = "$Ai".ToLower()
if ($Ai -eq 'agy') { $Ai = 'gemini' }
if ($Ai -eq 'vibe') { $Ai = 'mistral' }
if (@('claude','codex','opencode','gemini','grok','mistral','kimi','auto') -notcontains $Ai) { $Ai = 'auto' }
$Pair = ("$Pair" -replace '[^0-9A-Za-z-]', '')
if ($Pair.Length -gt 64) { $Pair = $Pair.Substring(0, 64) }

# --- WORDS (site/build-install.py) ---
$Words = @{
  en = @{ start = 'Poly: installing on this computer…'; nopy_mac = 'Python is needed. A window will offer to install developer tools: press Install, wait until it finishes, then run this line again.'; nopy_linux = 'Python is needed: install python3 (for example: sudo apt install python3), then run this line again.'; py_get = 'Installing Python…'; nopy_win = 'Python could not be installed by itself. Install it from python.org (tick “Add python.exe to PATH”), then run this again.'; agent = 'There is no AI on this computer yet that can work with files: installing the free OpenCode.'; agent_fail = 'OpenCode could not be installed. Install an AI later, and it will find Poly. Claude — only from claude.com/download.'; fail = 'The download did not work or did not match. Nothing was changed. Try again in a minute.'; keep = 'Poly is already in Documents: keeping it as it is.'; done = 'Done. The Poly icon is on your Desktop.'; doctor_note = 'Poly is installed. Its own check named something to look at: your AI will see it and fix it.' }
  zh = @{ start = 'Poly：正在安装到这台电脑…'; nopy_mac = '需要 Python。会弹出安装开发者工具的窗口：点「安装」，等它完成，再运行一次这一行。'; nopy_linux = '需要 Python：先安装 python3（例如：sudo apt install python3），再运行一次这一行。'; py_get = '正在安装 Python…'; nopy_win = 'Python 没能自动安装。请从 python.org 安装（勾选「Add python.exe to PATH」），再运行一次。'; agent = '这台电脑上还没有能处理文件的 AI：正在安装免费的 OpenCode。'; agent_fail = 'OpenCode 没能安装。以后装一个 AI，它会找到 Poly。Claude 只从 claude.com/download 下载。'; fail = '下载没有成功或文件不一致。什么都没有改动。请一分钟后再试。'; keep = 'Poly 已经在「文稿」里：保持不变。'; done = '完成。Poly 图标在您的桌面上。'; doctor_note = 'Poly 已安装。它的自检发现了需要看一下的地方：你的 AI 会看到并处理。' }
  hi = @{ start = 'Poly: इस कंप्यूटर पर लग रहा है…'; nopy_mac = 'Python चाहिए। एक विंडो डेवलपर टूल लगाने को कहेगी: Install दबाएँ, पूरा होने दें, फिर यह लाइन दोबारा चलाएँ।'; nopy_linux = 'Python चाहिए: python3 लगाएँ (जैसे: sudo apt install python3), फिर यह लाइन दोबारा चलाएँ।'; py_get = 'Python लग रहा है…'; nopy_win = 'Python अपने-आप नहीं लग सका। python.org से लगाएँ (“Add python.exe to PATH” पर टिक करें), फिर इसे दोबारा चलाएँ।'; agent = 'इस कंप्यूटर पर अभी ऐसा AI नहीं है जो फ़ाइलों के साथ काम करे: मुफ़्त OpenCode लगा रहे हैं।'; agent_fail = 'OpenCode नहीं लग सका। बाद में कोई AI लगाएँ, वह Poly को ढूँढ लेगा। Claude — सिर्फ़ claude.com/download से।'; fail = 'डाउनलोड नहीं हुआ या फ़ाइल मेल नहीं खाई। कुछ नहीं बदला। एक मिनट बाद फिर कोशिश करें।'; keep = 'Poly पहले से Documents में है: उसे वैसे ही रखा।'; done = 'हो गया। Poly का आइकन आपके डेस्कटॉप पर है।'; doctor_note = 'Poly लग गया है। उसकी अपनी जाँच को कुछ मिला है: आपका AI उसे देखेगा और ठीक करेगा।' }
  es = @{ start = 'Poly: instalando en esta computadora…'; nopy_mac = 'Hace falta Python. Aparecerá una ventana para instalar las herramientas de desarrollo: pulse «Instalar», espere a que termine y vuelva a ejecutar esta línea.'; nopy_linux = 'Hace falta Python: instale python3 (por ejemplo: sudo apt install python3) y vuelva a ejecutar esta línea.'; py_get = 'Instalando Python…'; nopy_win = 'Python no se pudo instalar solo. Instálelo desde python.org (marque «Add python.exe to PATH») y vuelva a ejecutar esto.'; agent = 'En esta computadora todavía no hay una IA que trabaje con archivos: instalando OpenCode, que es gratis.'; agent_fail = 'No se pudo instalar OpenCode. Instale una IA más tarde y encontrará Poly. Claude, solo desde claude.com/download.'; fail = 'La descarga no funcionó o no coincide. No se cambió nada. Inténtelo de nuevo en un minuto.'; keep = 'Poly ya está en Documentos: se queda como está.'; done = 'Listo. El icono de Poly está en su Escritorio.'; doctor_note = 'Poly está instalado. Su propia revisión encontró algo: su IA lo verá y lo arreglará.' }
  ar = @{ start = 'Poly: جارٍ التثبيت على هذا الحاسوب…'; nopy_mac = 'يلزم Python. ستعرض عليك نافذة تثبيت أدوات المطوّرين: اضغط «تثبيت»، وانتظر حتى ينتهي، ثم شغّل هذا السطر مرة أخرى.'; nopy_linux = 'يلزم Python: ثبّت python3 (مثلًا: sudo apt install python3)، ثم شغّل هذا السطر مرة أخرى.'; py_get = 'جارٍ تثبيت Python…'; nopy_win = 'تعذّر تثبيت Python تلقائيًا. ثبّته من python.org (فعّل «Add python.exe to PATH»)، ثم شغّل هذا مرة أخرى.'; agent = 'لا يوجد على هذا الحاسوب ذكاء اصطناعي يعمل مع الملفات بعد: جارٍ تثبيت OpenCode المجاني.'; agent_fail = 'تعذّر تثبيت OpenCode. ثبّت ذكاءً اصطناعيًا لاحقًا وسيجد Poly. Claude — فقط من claude.com/download.'; fail = 'لم ينجح التنزيل أو لم يطابق النسخة الأصلية. لم يتغير شيء. حاول مرة أخرى بعد دقيقة.'; keep = 'Poly موجود بالفعل في «المستندات»: سيبقى كما هو.'; done = 'تم. أيقونة Poly على سطح المكتب.'; doctor_note = 'تم تثبيت Poly. وأشار فحصه الخاص إلى شيء يستحق النظر: سيراه ذكاؤك الاصطناعي ويصلحه.' }
  fr = @{ start = 'Poly : installation sur cet ordinateur…'; nopy_mac = 'Python est nécessaire. Une fenêtre proposera d’’installer les outils de développement : cliquez sur « Installer », attendez la fin, puis relancez cette ligne.'; nopy_linux = 'Python est nécessaire : installez python3 (par exemple : sudo apt install python3), puis relancez cette ligne.'; py_get = 'Installation de Python…'; nopy_win = 'Python n’’a pas pu s’’installer tout seul. Installez-le depuis python.org (cochez « Add python.exe to PATH »), puis relancez ceci.'; agent = 'Il n’’y a pas encore sur cet ordinateur d’’IA qui travaille avec les fichiers : installation d’’OpenCode, gratuit.'; agent_fail = 'OpenCode n’’a pas pu s’’installer. Installez une IA plus tard, elle trouvera Poly. Claude : uniquement sur claude.com/download.'; fail = 'Le téléchargement n’’a pas marché ou ne correspond pas. Rien n’’a été changé. Réessayez dans une minute.'; keep = 'Poly est déjà dans Documents : on le garde tel quel.'; done = 'C’’est fait. L’’icône de Poly est sur votre Bureau.'; doctor_note = 'Poly est installé. Sa propre vérification a trouvé quelque chose : votre IA le verra et le réglera.' }
  bn = @{ start = 'Poly: এই কম্পিউটারে ইনস্টল হচ্ছে…'; nopy_mac = 'Python দরকার। একটি উইন্ডো ডেভেলপার টুলস ইনস্টল করার প্রস্তাব দেবে: Install চাপুন, শেষ হওয়া পর্যন্ত অপেক্ষা করুন, তারপর এই লাইনটি আবার চালান।'; nopy_linux = 'Python দরকার: python3 ইনস্টল করুন (যেমন: sudo apt install python3), তারপর এই লাইনটি আবার চালান।'; py_get = 'Python ইনস্টল হচ্ছে…'; nopy_win = 'Python নিজে থেকে ইনস্টল হয়নি। python.org থেকে ইনস্টল করুন (“Add python.exe to PATH” টিক দিন), তারপর এটি আবার চালান।'; agent = 'এই কম্পিউটারে ফাইলে কাজ করতে পারে এমন কোনো এআই এখনও নেই: বিনামূল্যের OpenCode ইনস্টল হচ্ছে।'; agent_fail = 'OpenCode ইনস্টল করা যায়নি। পরে একটি এআই ইনস্টল করুন, সেটি Poly-কে খুঁজে নেবে। Claude — শুধু claude.com/download থেকে।'; fail = 'ডাউনলোড কাজ করেনি বা মেলেনি। কিছুই বদলানো হয়নি। এক মিনিট পরে আবার চেষ্টা করুন।'; keep = 'Poly আগে থেকেই Documents-এ আছে: যেমন আছে তেমনই রাখা হচ্ছে।'; done = 'সম্পন্ন। Poly-র আইকন আপনার ডেস্কটপে আছে।'; doctor_note = 'Poly ইনস্টল হয়েছে। তার নিজের পরীক্ষা দেখার মতো কিছু উল্লেখ করেছে: আপনার এআই সেটি দেখবে এবং ঠিক করে দেবে।' }
  ru = @{ start = 'Poly: ставлю на этот компьютер…'; nopy_mac = 'Нужен Python. Появится окно с предложением установить инструменты разработчика: нажмите «Установить», дождитесь конца и запустите эту строку ещё раз.'; nopy_linux = 'Нужен Python: установите python3 (например: sudo apt install python3) и запустите эту строку ещё раз.'; py_get = 'Ставлю Python…'; nopy_win = 'Python не поставился сам. Установите его с python.org (поставьте галочку «Add python.exe to PATH») и запустите это ещё раз.'; agent = 'На этом компьютере пока нет ИИ, который работает с файлами: ставлю бесплатный OpenCode.'; agent_fail = 'OpenCode не поставился. Поставьте ИИ позже, и он найдёт Poly. Claude — только с claude.com/download.'; fail = 'Скачать не вышло или файл не совпал. Ничего не изменено. Попробуйте через минуту.'; keep = 'Poly уже есть в Документах: оставляю как есть.'; done = 'Готово. Значок Poly — на рабочем столе.'; doctor_note = 'Poly установлен. Его проверка кое-что нашла: ваш ИИ это увидит и поправит.' }
  pt = @{ start = 'Poly: instalando neste computador…'; nopy_mac = 'É preciso o Python. Vai aparecer uma janela para instalar as ferramentas de desenvolvedor: clique em “Instalar”, espere terminar e rode esta linha de novo.'; nopy_linux = 'É preciso o Python: instale o python3 (por exemplo: sudo apt install python3) e rode esta linha de novo.'; py_get = 'Instalando o Python…'; nopy_win = 'O Python não se instalou sozinho. Instale-o pelo python.org (marque “Add python.exe to PATH”) e rode isto de novo.'; agent = 'Ainda não há neste computador uma IA que trabalhe com arquivos: instalando o OpenCode, que é grátis.'; agent_fail = 'Não foi possível instalar o OpenCode. Instale uma IA depois, e ela vai encontrar o Poly. Claude: só pelo claude.com/download.'; fail = 'O download não deu certo ou não confere. Nada foi alterado. Tente de novo em um minuto.'; keep = 'O Poly já está em Documentos: fica como está.'; done = 'Pronto. O ícone do Poly está na sua Mesa.'; doctor_note = 'O Poly está instalado. A própria verificação encontrou algo: a sua IA vai ver e resolver.' }
  uk = @{ start = 'Poly: встановлюю на цей комп’’ютер…'; nopy_mac = 'Потрібен Python. З’’явиться вікно з пропозицією встановити інструменти розробника: натисніть «Встановити», дочекайтеся кінця й запустіть цей рядок ще раз.'; nopy_linux = 'Потрібен Python: встановіть python3 (наприклад: sudo apt install python3) і запустіть цей рядок ще раз.'; py_get = 'Встановлюю Python…'; nopy_win = 'Python не встановився сам. Встановіть його з python.org (поставте позначку «Add python.exe to PATH») і запустіть це ще раз.'; agent = 'На цьому комп’’ютері поки немає ШІ, який працює з файлами: встановлюю безкоштовний OpenCode.'; agent_fail = 'OpenCode не встановився. Встановіть ШІ пізніше, і він знайде Poly. Claude — тільки з claude.com/download.'; fail = 'Завантажити не вдалося або файл не збігся. Нічого не змінено. Спробуйте за хвилину.'; keep = 'Poly вже є в Документах: залишаю як є.'; done = 'Готово. Значок Poly — на робочому столі.'; doctor_note = 'Poly встановлено. Його перевірка дещо знайшла: ваш ШІ це побачить і виправить.' }
  id = @{ start = 'Poly: memasang di komputer ini…'; nopy_mac = 'Python diperlukan. Sebuah jendela akan menawarkan pemasangan alat pengembang: tekan Install, tunggu sampai selesai, lalu jalankan baris ini lagi.'; nopy_linux = 'Python diperlukan: pasang python3 (misalnya: sudo apt install python3), lalu jalankan baris ini lagi.'; py_get = 'Memasang Python…'; nopy_win = 'Python tidak dapat dipasang sendiri. Pasang dari python.org (centang “Add python.exe to PATH”), lalu jalankan ini lagi.'; agent = 'Belum ada AI di komputer ini yang bisa bekerja dengan berkas: memasang OpenCode yang gratis.'; agent_fail = 'OpenCode tidak dapat dipasang. Pasang sebuah AI nanti, dan ia akan menemukan Poly. Claude — hanya dari claude.com/download.'; fail = 'Unduhan tidak berhasil atau tidak cocok. Tidak ada yang diubah. Coba lagi dalam semenit.'; keep = 'Poly sudah ada di Documents: dibiarkan apa adanya.'; done = 'Selesai. Ikon Poly ada di Desktop Anda.'; doctor_note = 'Poly sudah terpasang. Pemeriksaannya sendiri menyebut sesuatu untuk dilihat: AI Anda akan melihatnya dan memperbaikinya.' }
  ur = @{ start = 'Poly: اس کمپیوٹر پر انسٹال ہو رہا ہے…'; nopy_mac = 'Python چاہیے۔ ایک ونڈو ڈویلپر ٹولز انسٹال کرنے کی پیشکش کرے گی: Install دبائیں، ختم ہونے تک انتظار کریں، پھر یہی سطر دوبارہ چلائیں۔'; nopy_linux = 'Python چاہیے: python3 انسٹال کریں (مثلاً: sudo apt install python3)، پھر یہی سطر دوبارہ چلائیں۔'; py_get = 'Python انسٹال ہو رہا ہے…'; nopy_win = 'Python خود انسٹال نہ ہو سکا۔ اسے python.org سے انسٹال کریں (“Add python.exe to PATH” پر نشان لگائیں)، پھر دوبارہ چلائیں۔'; agent = 'اس کمپیوٹر پر ابھی کوئی ایسا اے آئی نہیں جو فائلوں کے ساتھ کام کر سکے: مفت OpenCode انسٹال ہو رہا ہے۔'; agent_fail = 'OpenCode انسٹال نہ ہو سکا۔ بعد میں کوئی اے آئی انسٹال کریں، وہ Poly کو ڈھونڈ لے گا۔ Claude — صرف claude.com/download سے۔'; fail = 'ڈاؤن لوڈ نہیں ہوا یا میل نہیں کھایا۔ کچھ نہیں بدلا۔ ایک منٹ بعد دوبارہ کوشش کریں۔'; keep = 'Poly پہلے سے Documents میں ہے: جیسا ہے ویسا ہی رہنے دیا۔'; done = 'ہو گیا۔ Poly کا آئیکن آپ کے ڈیسک ٹاپ پر ہے۔'; doctor_note = 'Poly انسٹال ہو گیا۔ اس کی اپنی جانچ نے دیکھنے کے لیے کچھ بتایا ہے: آپ کا اے آئی اسے دیکھ کر ٹھیک کر دے گا۔' }
  de = @{ start = 'Poly: wird auf diesem Computer installiert…'; nopy_mac = 'Python wird gebraucht. Ein Fenster bietet an, die Entwicklerwerkzeuge zu installieren: Klicken Sie auf „Installieren“, warten Sie bis zum Ende und starten Sie diese Zeile noch einmal.'; nopy_linux = 'Python wird gebraucht: Installieren Sie python3 (zum Beispiel: sudo apt install python3) und starten Sie diese Zeile noch einmal.'; py_get = 'Python wird installiert…'; nopy_win = 'Python ließ sich nicht von selbst installieren. Installieren Sie es von python.org (Häkchen bei „Add python.exe to PATH“) und starten Sie das hier noch einmal.'; agent = 'Auf diesem Computer gibt es noch keine KI, die mit Dateien arbeiten kann: Das kostenlose OpenCode wird installiert.'; agent_fail = 'OpenCode ließ sich nicht installieren. Installieren Sie später eine KI, sie findet Poly. Claude – nur von claude.com/download.'; fail = 'Der Download hat nicht geklappt oder passt nicht. Nichts wurde geändert. Versuchen Sie es in einer Minute noch einmal.'; keep = 'Poly ist schon in Dokumente: Es bleibt, wie es ist.'; done = 'Fertig. Das Poly-Symbol liegt auf Ihrem Schreibtisch.'; doctor_note = 'Poly ist installiert. Die eigene Prüfung hat etwas gefunden: Ihre KI sieht es und behebt es.' }
  ja = @{ start = 'Poly：このパソコンに入れています…'; nopy_mac = 'Python が必要です。開発者ツールのインストールを勧める画面が出たら「インストール」を押し、終わったらこの行をもう一度実行してください。'; nopy_linux = 'Python が必要です。python3 を入れて（例：sudo apt install python3）、この行をもう一度実行してください。'; py_get = 'Python を入れています…'; nopy_win = 'Python を自動で入れられませんでした。python.org から入れて（「Add python.exe to PATH」にチェック）、もう一度実行してください。'; agent = 'このパソコンには、まだファイルを扱える AI がありません。無料の OpenCode を入れます。'; agent_fail = 'OpenCode を入れられませんでした。あとで AI を入れれば、Poly を見つけます。Claude は claude.com/download からだけ入れてください。'; fail = 'ダウンロードできなかったか、ファイルが一致しません。何も変えていません。1分後にもう一度お試しください。'; keep = 'Poly はすでに「書類」にあります。そのままにします。'; done = '完了しました。Poly のアイコンはデスクトップにあります。'; doctor_note = 'Poly を入れました。自己チェックで気になる点が見つかりました。あなたの AI が確認して直します。' }
  ko = @{ start = 'Poly: 이 컴퓨터에 설치하는 중…'; nopy_mac = 'Python이 필요해요. 개발자 도구를 설치하라는 창이 뜨면 ''설치''를 누르고, 끝나면 이 줄을 다시 실행하세요.'; nopy_linux = 'Python이 필요해요. python3를 설치하고(예: sudo apt install python3) 이 줄을 다시 실행하세요.'; py_get = 'Python을 설치하는 중…'; nopy_win = 'Python을 저절로 설치하지 못했어요. python.org에서 설치하고(''Add python.exe to PATH''에 체크) 다시 실행하세요.'; agent = '이 컴퓨터에는 아직 파일을 다루는 AI가 없어요. 무료 OpenCode를 설치할게요.'; agent_fail = 'OpenCode를 설치하지 못했어요. 나중에 AI를 설치하면 Poly를 찾아요. Claude는 claude.com/download에서만 받으세요.'; fail = '다운로드가 안 됐거나 파일이 맞지 않아요. 아무것도 바뀌지 않았어요. 1분 뒤에 다시 해 보세요.'; keep = 'Poly가 이미 문서 폴더에 있어요. 그대로 둘게요.'; done = '완료했어요. Poly 아이콘이 데스크탑에 있어요.'; doctor_note = 'Poly가 설치됐어요. 자체 점검에서 살펴볼 것이 나왔어요. AI가 보고 고칠 거예요.' }
  sw = @{ start = 'Poly: inasakinishwa kwenye kompyuta hii…'; nopy_mac = 'Python inahitajika. Dirisha litakuonyesha kusakinisha zana za wasanidi: bonyeza Install, subiri hadi ikamilike, kisha endesha mstari huu tena.'; nopy_linux = 'Python inahitajika: sakinisha python3 (kwa mfano: sudo apt install python3), kisha endesha mstari huu tena.'; py_get = 'Inasakinisha Python…'; nopy_win = 'Python haikuweza kusakinishwa yenyewe. Isakinishe kutoka python.org (weka alama kwenye “Add python.exe to PATH”), kisha endesha hii tena.'; agent = 'Bado hakuna AI kwenye kompyuta hii inayoweza kufanya kazi na faili: inasakinisha OpenCode ya bure.'; agent_fail = 'OpenCode haikuweza kusakinishwa. Sakinisha AI baadaye, nayo itaipata Poly. Claude — kutoka claude.com/download pekee.'; fail = 'Upakuaji haukufanya kazi au haukulingana. Hakuna kilichobadilishwa. Jaribu tena baada ya dakika moja.'; keep = 'Poly tayari iko kwenye Documents: inaiacha kama ilivyo.'; done = 'Imekamilika. Ikoni ya Poly iko kwenye Desktop yako.'; doctor_note = 'Poly imesakinishwa. Ukaguzi wake ulitaja kitu cha kuangalia: AI yako itakiona na kukirekebisha.' }
  fil = @{ start = 'Poly: ini-install sa computer na ito…'; nopy_mac = 'Kailangan ang Python. May lalabas na window na mag-aalok na mag-install ng mga developer tool: pindutin ang Install, hintaying matapos, pagkatapos patakbuhin ulit ang linyang ito.'; nopy_linux = 'Kailangan ang Python: i-install ang python3 (halimbawa: sudo apt install python3), pagkatapos patakbuhin ulit ang linyang ito.'; py_get = 'Ini-install ang Python…'; nopy_win = 'Hindi nakapag-install ng Python nang mag-isa. I-install ito mula sa python.org (lagyan ng tsek ang “Add python.exe to PATH”), pagkatapos patakbuhin ulit ito.'; agent = 'Wala pang AI sa computer na ito na kayang gumamit ng mga file: ini-install ang libreng OpenCode.'; agent_fail = 'Hindi na-install ang OpenCode. Mag-install ng AI sa ibang pagkakataon, at mahahanap nito ang Poly. Claude — sa claude.com/download lang.'; fail = 'Hindi gumana ang download o hindi ito tumugma. Walang binago. Subukan ulit pagkalipas ng isang minuto.'; keep = 'Nasa Documents na ang Poly: iniiwan ito kung ano ito.'; done = 'Tapos na. Nasa Desktop mo na ang icon ng Poly.'; doctor_note = 'Naka-install na ang Poly. May napansin ang sarili nitong pag-check na dapat tingnan: makikita at aayusin iyon ng AI mo.' }
  vi = @{ start = 'Poly: đang cài đặt trên máy tính này…'; nopy_mac = 'Cần có Python. Một cửa sổ sẽ đề nghị cài công cụ dành cho nhà phát triển: nhấn Cài đặt, chờ đến khi xong, rồi chạy lại dòng này.'; nopy_linux = 'Cần có Python: hãy cài python3 (ví dụ: sudo apt install python3), rồi chạy lại dòng này.'; py_get = 'Đang cài đặt Python…'; nopy_win = 'Không thể tự cài Python. Hãy cài nó từ python.org (đánh dấu “Add python.exe to PATH”), rồi chạy lại dòng này.'; agent = 'Trên máy tính này chưa có AI nào làm việc được với tệp: đang cài OpenCode miễn phí.'; agent_fail = 'Không cài được OpenCode. Hãy cài một AI sau, và nó sẽ tìm thấy Poly. Claude — chỉ từ claude.com/download.'; fail = 'Tải xuống không thành công hoặc không khớp. Chưa có gì bị thay đổi. Hãy thử lại sau một phút.'; keep = 'Poly đã có trong Tài liệu: giữ nguyên như hiện có.'; done = 'Xong. Biểu tượng Poly đã có trên Màn hình nền của bạn.'; doctor_note = 'Poly đã được cài. Phần tự kiểm tra của nó nêu ra một chỗ cần xem: AI của bạn sẽ thấy và sửa.' }
  ha = @{ start = 'Poly: ana shigarwa a wannan kwamfuta…'; nopy_mac = 'Ana buƙatar Python. Taga za ta ba da shawarar shigar da kayan masu shirya manhaja: ku danna Install, ku jira har ya ƙare, sannan ku sake gudanar da wannan layi.'; nopy_linux = 'Ana buƙatar Python: ku shigar da python3 (misali: sudo apt install python3), sannan ku sake gudanar da wannan layi.'; py_get = 'Ana shigar da Python…'; nopy_win = 'Ba a iya shigar da Python da kansa ba. Ku shigar da shi daga python.org (ku yi alama “Add python.exe to PATH”), sannan ku sake gudanar da wannan.'; agent = 'Babu AI a wannan kwamfuta tukuna da zai iya aiki da fayiloli: ana shigar da OpenCode kyauta.'; agent_fail = 'Ba a iya shigar da OpenCode ba. Ku shigar da AI daga baya, zai sami Poly. Claude — daga claude.com/download kawai.'; fail = 'Saukewar bai yi aiki ba ko bai dace ba. Ba a canza komai ba. Ku sake gwadawa nan da minti ɗaya.'; keep = 'Poly ya riga ya kasance a Documents: ana barin shi yadda yake.'; done = 'An gama. Alamar Poly tana kan Desktop ɗinku.'; doctor_note = 'An shigar da Poly. Binciken nasa ya ambaci abin da za a duba: AI ɗinku zai gani ya gyara.' }
  am = @{ start = 'Poly፦ በዚህ ኮምፒውተር ላይ እየተጫነ ነው…'; nopy_mac = 'Python ያስፈልጋል። አንድ መስኮት የገንቢ መሣሪያዎችን ለመጫን ያቀርባል፦ ጫን ይጫኑ፣ እስኪጨርስ ይጠብቁ፣ ከዚያ ይህን መስመር እንደገና ያሂዱ።'; nopy_linux = 'Python ያስፈልጋል፦ python3ን ይጫኑ (ለምሳሌ፦ sudo apt install python3)፣ ከዚያ ይህን መስመር እንደገና ያሂዱ።'; py_get = 'Python እየተጫነ ነው…'; nopy_win = 'Python በራሱ መጫን አልቻለም። ከpython.org ይጫኑት (“Add python.exe to PATH” ላይ ምልክት ያድርጉ)፣ ከዚያ ይህን እንደገና ያሂዱ።'; agent = 'በዚህ ኮምፒውተር ላይ ከፋይሎች ጋር መሥራት የሚችል AI እስካሁን የለም፦ ነጻውን OpenCode እየጫንን ነው።'; agent_fail = 'OpenCode መጫን አልተቻለም። AIን በኋላ ይጫኑ፣ Polyንም ያገኘዋል። Claude — ከclaude.com/download ብቻ።'; fail = 'ማውረዱ አልሠራም ወይም አልተዛመደም። ምንም አልተቀየረም። ከአንድ ደቂቃ በኋላ እንደገና ይሞክሩ።'; keep = 'Poly አስቀድሞ በ Documents ውስጥ አለ፦ እንዳለ እንተወዋለን።'; done = 'ተጠናቀቀ። የPoly አዶ በዴስክቶፕዎ ላይ ነው።'; doctor_note = 'Poly ተጭኗል። የራሱ ፍተሻ የሚታይ ነገር ጠቅሷል፦ AIዎ ያየዋል እና ያስተካክለዋል።' }
}
$W = $Words[$Lang]
# --- /WORDS ---
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
function Say($key) { Write-Host $W[$key] }

$Bases = @($(if ($env:POLY_BASE) { $env:POLY_BASE } else { 'https://polyhelper.ai' }))
$Mirror = if ($env:POLY_MIRROR) { $env:POLY_MIRROR } else { 'https://vadimchernets.github.io/poly' }
if ($Mirror -ne 'none') { $Bases += $Mirror }
Say 'start'

function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
}
# A real Python 3 (the Microsoft Store's python.exe stand-in prints nothing and fails: it does not count).
function Find-Python {
  foreach ($c in @(@('py', '-3'), @('python'), @('python3'))) {
    $exe = $c[0]; $pre = @($c | Select-Object -Skip 1)
    if (-not (Get-Command $exe -ErrorAction SilentlyContinue)) { continue }
    try {
      $out = & $exe @pre -c 'import sys; print(sys.version_info[0])' 2>$null
      if ("$out".Trim() -eq '3') { return ,$c }
    } catch {}
  }
  return $null
}

# 1. Python 3: for this user, no administrator needed.
$Py = Find-Python
if (-not $Py) {
  Say 'py_get'
  try {
    if (Get-Command winget -ErrorAction SilentlyContinue) {
      & winget install -e --id Python.Python.3.13 --scope user --silent --accept-package-agreements --accept-source-agreements | Out-Null
    } else {
      $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'amd64' }
      $exe = Join-Path $env:TEMP "python-3.13.1-$arch.exe"
      Invoke-WebRequest -UseBasicParsing "https://www.python.org/ftp/python/3.13.1/python-3.13.1-$arch.exe" -OutFile $exe
      Start-Process $exe -ArgumentList '/quiet', 'InstallAllUsers=0', 'PrependPath=1', 'Include_launcher=1' -Wait
    }
  } catch {}
  Refresh-Path
  $Py = Find-Python
  if (-not $Py) { Say 'nopy_win'; $global:LASTEXITCODE = 4; return }
}
$PyExe = $Py[0]; $PyPre = @($Py | Select-Object -Skip 1)

# 2-3. The files checked by SHA-256, then the kit: for each address in turn (below).
$Tmp = Join-Path $env:TEMP ('poly-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $Tmp | Out-Null
try {
  # For each address in turn: the files checked by SHA-256, then Documents\Poly Helper (OneDrive-moved Documents included:
  # the system's own Documents folder). The next address is tried only when this one could not give matching files; a
  # conflict stops (exit 3).
  $Docs = if ($env:POLY_DOCS) { $env:POLY_DOCS } else { [Environment]::GetFolderPath('MyDocuments') }
  if (-not $Docs) { $Docs = Join-Path $HOME 'Documents' }
  New-Item -ItemType Directory -Force -Path $Docs | Out-Null
  # The kit's folder is "Poly Helper" (owner 26.11.2026); an older kit in Documents\Poly-A1 is brought up to date where it
  # is (the person's AI project points at that folder), as long as there is no Poly Helper yet.
  $Kit = Join-Path $Docs 'Poly Helper'
  $OldKit = Join-Path $Docs 'Poly-A1'
  if (-not (Test-Path -LiteralPath $Kit) -and (Test-Path -LiteralPath (Join-Path $OldKit 'Poly-A2\poly.py'))) { $Kit = $OldKit }
  $rc = 4
  foreach ($Base in $Bases) {
    try {
      Invoke-WebRequest -UseBasicParsing "$Base/SHA256SUMS" -OutFile (Join-Path $Tmp 'SHA256SUMS')
      Invoke-WebRequest -UseBasicParsing "$Base/kit-install.py" -OutFile (Join-Path $Tmp 'kit-install.py')
    } catch { continue }
    $sums = @{}
    foreach ($line in Get-Content (Join-Path $Tmp 'SHA256SUMS')) {
      $p = $line -split '\s+', 2
      if ($p.Count -eq 2) { $sums[$p[1].Trim()] = $p[0].ToLower() }
    }
    $have = (Get-FileHash -Algorithm SHA256 (Join-Path $Tmp 'kit-install.py')).Hash.ToLower()
    if (-not $sums['kit-install.py'] -or $have -ne $sums['kit-install.py']) { continue }
    $zipSum = $sums["$Lang/start.zip"]
    $KitLang = $Lang
    # a language whose kit is not built yet (vi, ha, am: kitPending) gets the English kit; Poly itself still sets up in the person's language
    if (-not $zipSum) { $KitLang = 'en'; $zipSum = $sums['en/start.zip'] }
    if (-not $zipSum) { continue }
    # --adopt: a Poly kit unpacked by hand earlier is taken over and brought up to date; any other folder is never touched.
    & $PyExe @PyPre (Join-Path $Tmp 'kit-install.py') --from "$Base/$KitLang/start.zip" --sha256 $zipSum --dest $Kit --adopt
    $rc = $LASTEXITCODE
    if (@(0, 3, 5) -contains $rc) { break }
  }
  if ($rc -eq 5) { Say 'doctor_note' }
  elseif ($rc -ne 0) { Say 'fail'; $global:LASTEXITCODE = $rc; return }

  # 4. An AI agent that works with files; the Claude and Codex desktop apps count (their Code mode is the agent).
  $hasAgent = $false
  foreach ($a in @('claude', 'codex', 'opencode', 'agy', 'gemini', 'grok', 'kimi', 'vibe')) {
    if (Get-Command $a -ErrorAction SilentlyContinue) { $hasAgent = $true; break }
  }
  foreach ($d in @("$env:LOCALAPPDATA\AnthropicClaude", "$env:LOCALAPPDATA\Programs\Claude", "$env:LOCALAPPDATA\Programs\Codex", "$env:LOCALAPPDATA\Programs\opencode")) {
    if ($d -and (Test-Path $d)) { $hasAgent = $true }
  }
  if (-not $hasAgent -and $env:POLY_NO_AGENT_INSTALL -ne '1') {
    Say 'agent'
    # OpenCode's own Windows build (opencode.ai/docs, checked 24.11.2026: a standalone zip; npm when Node is there).
    try {
      $oa = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
      $oz = Join-Path $Tmp 'opencode.zip'
      $od = Join-Path $env:LOCALAPPDATA 'Programs\opencode'
      Invoke-WebRequest -UseBasicParsing "https://opencode.ai/update/api/latest/cli/opencode/opencode-windows-$oa.zip" -OutFile $oz
      New-Item -ItemType Directory -Force -Path $od | Out-Null
      Expand-Archive -Force $oz $od
      $bin = Get-ChildItem -Recurse -Filter 'opencode.exe' $od | Select-Object -First 1
      if ($bin) {
        $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
        if (-not $userPath) { $userPath = '' }
        if (";$userPath;" -notlike "*;$($bin.DirectoryName);*") {
          [Environment]::SetEnvironmentVariable('Path', ("$userPath".TrimEnd(';') + ';' + $bin.DirectoryName).TrimStart(';'), 'User')
        }
        Refresh-Path
      }
    } catch {}
    # npm when the zip did not work and Node is there: @opencode/cli is OpenCode 2 (its docs), opencode-ai the 1.x line.
    if (-not (Get-Command opencode -ErrorAction SilentlyContinue) -and (Get-Command npm -ErrorAction SilentlyContinue)) {
      try { & npm.cmd install -g @opencode/cli 2>$null | Out-Null } catch {}
      if (-not (Get-Command opencode -ErrorAction SilentlyContinue)) { try { & npm.cmd install -g opencode-ai 2>$null | Out-Null } catch {} }
      Refresh-Path
    }
    # Only a program that is really there counts: then OpenCode leads (the AI the phone named is not on this computer).
    if (Get-Command opencode -ErrorAction SilentlyContinue) { $Ai = 'opencode' } else { Say 'agent_fail' }
  }

  # 5. The setup — the same command every other way runs. A kit older than the pair gets it without --pair.
  $poly = Join-Path $Kit 'Poly-A2\poly.py'
  $setup = @('setup', '--lang', $Lang, '--ai', $Ai)
  if ($Pair -and (Select-String -Path $poly -Pattern '--pair' -SimpleMatch -Quiet)) { $setup += @('--pair', $Pair) }
  Push-Location $Docs
  try { & $PyExe @PyPre $poly @setup } finally { Pop-Location }
  $rc = $LASTEXITCODE
  if ($rc -ne 0) { Say 'fail'; $global:LASTEXITCODE = $rc; return }
  Say 'done'
  $global:LASTEXITCODE = 0
} finally {
  Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
}

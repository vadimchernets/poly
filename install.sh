#!/bin/sh
# Poly — the one-line install for Mac and Linux (council 24.11.2026, the phone-computer link council, plan 2.1, 2.2, 2.5, 2.6).
#
#   curl -fsSL https://polyhelper.ai/install.sh | sh -s -- --lang en --ai claude --pair <pair>
#
# What it does, in order, and nothing else:
#   1. finds Python 3 (POLY_PY first; a Mac without Apple's developer tools: asks for them once and stops with exit 6);
#   2. downloads SHA256SUMS, kit-install.py and <lang>/start.zip from polyhelper.ai and checks both by SHA-256;
#   3. puts the kit into Documents/Poly Helper (an older Documents/Poly-A1 kit: there) with kit-install.py (our files only; a kit already there is kept);
#   4. no AI agent on the computer at all (claude codex opencode agy gemini grok kimi vibe, nor the Claude or Codex app):
#      installs the free OpenCode with its own official installer and says so in one line;
#   5. runs `poly.py setup --lang <lang> --ai <ai> --pair <pair>` — the same code as every other way in.
# The words it prints come from config/install-words.json (site/build-install.py writes the block below).
# POLY_BASE overrides the site address (tests); POLY_MIRROR the spare address ("" — none); POLY_DOCS the Documents folder;
# POLY_NO_AGENT_INSTALL=1 skips step 4.
# Eggs in more than one basket (council НАДЁЖНОСТЬ-САЙТА-2611, 27.11.2026): steps 2-3 ask polyhelper.ai first and, when it
# does not answer or its files do not match, the same files on the GitHub mirror (scripts/mirror-github.sh copies every
# publish there, byte for byte). Every file is still checked by SHA-256; a folder that is not Poly's still stops it at once.
set -u

LANG_CODE=en
AI=auto
PAIR=
while [ $# -gt 0 ]; do
  case "$1" in
    --lang) LANG_CODE=${2:-en}; shift 2 ;;
    --ai) AI=${2:-auto}; shift 2 ;;
    --pair) PAIR=${2:-}; shift 2 ;;
    --lang=*) LANG_CODE=${1#*=}; shift ;;
    --ai=*) AI=${1#*=}; shift ;;
    --pair=*) PAIR=${1#*=}; shift ;;
    *) shift ;;
  esac
done
case "$LANG_CODE" in en|zh|hi|es|ar|fr|bn|ru|pt|uk|id|ur|de|ja|ko|sw|fil|vi|ha|am) ;; *) LANG_CODE=en ;; esac   # config/languages.json (site/build-install.py)
AI=$(printf '%s' "$AI" | tr '[:upper:]' '[:lower:]')
case "$AI" in claude|codex|opencode|gemini|grok|mistral|kimi|auto) ;; agy) AI=gemini ;; vibe) AI=mistral ;; *) AI=auto ;; esac
# A pair is 32 hex (the phone's link) or the phone's pair code (letters and digits, maybe in groups with dashes).
PAIR=$(printf '%s' "$PAIR" | tr -cd '0-9A-Za-z-' | cut -c1-64)

# --- WORDS (site/build-install.py) ---
words() {
  case "$1" in
    en) W_start='Poly: installing on this computer…'; W_nopy_mac='Python is needed. A window will offer to install developer tools: press Install, wait until it finishes, then run this line again.'; W_nopy_linux='Python is needed: install python3 (for example: sudo apt install python3), then run this line again.'; W_py_get='Installing Python…'; W_nopy_win='Python could not be installed by itself. Install it from python.org (tick “Add python.exe to PATH”), then run this again.'; W_agent='There is no AI on this computer yet that can work with files: installing the free OpenCode.'; W_agent_fail='OpenCode could not be installed. Install an AI later, and it will find Poly. Claude — only from claude.com/download.'; W_fail='The download did not work or did not match. Nothing was changed. Try again in a minute.'; W_keep='Poly is already in Documents: keeping it as it is.'; W_done='Done. The Poly icon is on your Desktop.'; W_doctor_note='Poly is installed. Its own check named something to look at: your AI will see it and fix it.' ;;
    zh) W_start='Poly：正在安装到这台电脑…'; W_nopy_mac='需要 Python。会弹出安装开发者工具的窗口：点「安装」，等它完成，再运行一次这一行。'; W_nopy_linux='需要 Python：先安装 python3（例如：sudo apt install python3），再运行一次这一行。'; W_py_get='正在安装 Python…'; W_nopy_win='Python 没能自动安装。请从 python.org 安装（勾选「Add python.exe to PATH」），再运行一次。'; W_agent='这台电脑上还没有能处理文件的 AI：正在安装免费的 OpenCode。'; W_agent_fail='OpenCode 没能安装。以后装一个 AI，它会找到 Poly。Claude 只从 claude.com/download 下载。'; W_fail='下载没有成功或文件不一致。什么都没有改动。请一分钟后再试。'; W_keep='Poly 已经在「文稿」里：保持不变。'; W_done='完成。Poly 图标在您的桌面上。'; W_doctor_note='Poly 已安装。它的自检发现了需要看一下的地方：你的 AI 会看到并处理。' ;;
    hi) W_start='Poly: इस कंप्यूटर पर लग रहा है…'; W_nopy_mac='Python चाहिए। एक विंडो डेवलपर टूल लगाने को कहेगी: Install दबाएँ, पूरा होने दें, फिर यह लाइन दोबारा चलाएँ।'; W_nopy_linux='Python चाहिए: python3 लगाएँ (जैसे: sudo apt install python3), फिर यह लाइन दोबारा चलाएँ।'; W_py_get='Python लग रहा है…'; W_nopy_win='Python अपने-आप नहीं लग सका। python.org से लगाएँ (“Add python.exe to PATH” पर टिक करें), फिर इसे दोबारा चलाएँ।'; W_agent='इस कंप्यूटर पर अभी ऐसा AI नहीं है जो फ़ाइलों के साथ काम करे: मुफ़्त OpenCode लगा रहे हैं।'; W_agent_fail='OpenCode नहीं लग सका। बाद में कोई AI लगाएँ, वह Poly को ढूँढ लेगा। Claude — सिर्फ़ claude.com/download से।'; W_fail='डाउनलोड नहीं हुआ या फ़ाइल मेल नहीं खाई। कुछ नहीं बदला। एक मिनट बाद फिर कोशिश करें।'; W_keep='Poly पहले से Documents में है: उसे वैसे ही रखा।'; W_done='हो गया। Poly का आइकन आपके डेस्कटॉप पर है।'; W_doctor_note='Poly लग गया है। उसकी अपनी जाँच को कुछ मिला है: आपका AI उसे देखेगा और ठीक करेगा।' ;;
    es) W_start='Poly: instalando en esta computadora…'; W_nopy_mac='Hace falta Python. Aparecerá una ventana para instalar las herramientas de desarrollo: pulse «Instalar», espere a que termine y vuelva a ejecutar esta línea.'; W_nopy_linux='Hace falta Python: instale python3 (por ejemplo: sudo apt install python3) y vuelva a ejecutar esta línea.'; W_py_get='Instalando Python…'; W_nopy_win='Python no se pudo instalar solo. Instálelo desde python.org (marque «Add python.exe to PATH») y vuelva a ejecutar esto.'; W_agent='En esta computadora todavía no hay una IA que trabaje con archivos: instalando OpenCode, que es gratis.'; W_agent_fail='No se pudo instalar OpenCode. Instale una IA más tarde y encontrará Poly. Claude, solo desde claude.com/download.'; W_fail='La descarga no funcionó o no coincide. No se cambió nada. Inténtelo de nuevo en un minuto.'; W_keep='Poly ya está en Documentos: se queda como está.'; W_done='Listo. El icono de Poly está en su Escritorio.'; W_doctor_note='Poly está instalado. Su propia revisión encontró algo: su IA lo verá y lo arreglará.' ;;
    ar) W_start='Poly: جارٍ التثبيت على هذا الحاسوب…'; W_nopy_mac='يلزم Python. ستعرض عليك نافذة تثبيت أدوات المطوّرين: اضغط «تثبيت»، وانتظر حتى ينتهي، ثم شغّل هذا السطر مرة أخرى.'; W_nopy_linux='يلزم Python: ثبّت python3 (مثلًا: sudo apt install python3)، ثم شغّل هذا السطر مرة أخرى.'; W_py_get='جارٍ تثبيت Python…'; W_nopy_win='تعذّر تثبيت Python تلقائيًا. ثبّته من python.org (فعّل «Add python.exe to PATH»)، ثم شغّل هذا مرة أخرى.'; W_agent='لا يوجد على هذا الحاسوب ذكاء اصطناعي يعمل مع الملفات بعد: جارٍ تثبيت OpenCode المجاني.'; W_agent_fail='تعذّر تثبيت OpenCode. ثبّت ذكاءً اصطناعيًا لاحقًا وسيجد Poly. Claude — فقط من claude.com/download.'; W_fail='لم ينجح التنزيل أو لم يطابق النسخة الأصلية. لم يتغير شيء. حاول مرة أخرى بعد دقيقة.'; W_keep='Poly موجود بالفعل في «المستندات»: سيبقى كما هو.'; W_done='تم. أيقونة Poly على سطح المكتب.'; W_doctor_note='تم تثبيت Poly. وأشار فحصه الخاص إلى شيء يستحق النظر: سيراه ذكاؤك الاصطناعي ويصلحه.' ;;
    fr) W_start='Poly : installation sur cet ordinateur…'; W_nopy_mac='Python est nécessaire. Une fenêtre proposera d’installer les outils de développement : cliquez sur « Installer », attendez la fin, puis relancez cette ligne.'; W_nopy_linux='Python est nécessaire : installez python3 (par exemple : sudo apt install python3), puis relancez cette ligne.'; W_py_get='Installation de Python…'; W_nopy_win='Python n’a pas pu s’installer tout seul. Installez-le depuis python.org (cochez « Add python.exe to PATH »), puis relancez ceci.'; W_agent='Il n’y a pas encore sur cet ordinateur d’IA qui travaille avec les fichiers : installation d’OpenCode, gratuit.'; W_agent_fail='OpenCode n’a pas pu s’installer. Installez une IA plus tard, elle trouvera Poly. Claude : uniquement sur claude.com/download.'; W_fail='Le téléchargement n’a pas marché ou ne correspond pas. Rien n’a été changé. Réessayez dans une minute.'; W_keep='Poly est déjà dans Documents : on le garde tel quel.'; W_done='C’est fait. L’icône de Poly est sur votre Bureau.'; W_doctor_note='Poly est installé. Sa propre vérification a trouvé quelque chose : votre IA le verra et le réglera.' ;;
    bn) W_start='Poly: এই কম্পিউটারে ইনস্টল হচ্ছে…'; W_nopy_mac='Python দরকার। একটি উইন্ডো ডেভেলপার টুলস ইনস্টল করার প্রস্তাব দেবে: Install চাপুন, শেষ হওয়া পর্যন্ত অপেক্ষা করুন, তারপর এই লাইনটি আবার চালান।'; W_nopy_linux='Python দরকার: python3 ইনস্টল করুন (যেমন: sudo apt install python3), তারপর এই লাইনটি আবার চালান।'; W_py_get='Python ইনস্টল হচ্ছে…'; W_nopy_win='Python নিজে থেকে ইনস্টল হয়নি। python.org থেকে ইনস্টল করুন (“Add python.exe to PATH” টিক দিন), তারপর এটি আবার চালান।'; W_agent='এই কম্পিউটারে ফাইলে কাজ করতে পারে এমন কোনো এআই এখনও নেই: বিনামূল্যের OpenCode ইনস্টল হচ্ছে।'; W_agent_fail='OpenCode ইনস্টল করা যায়নি। পরে একটি এআই ইনস্টল করুন, সেটি Poly-কে খুঁজে নেবে। Claude — শুধু claude.com/download থেকে।'; W_fail='ডাউনলোড কাজ করেনি বা মেলেনি। কিছুই বদলানো হয়নি। এক মিনিট পরে আবার চেষ্টা করুন।'; W_keep='Poly আগে থেকেই Documents-এ আছে: যেমন আছে তেমনই রাখা হচ্ছে।'; W_done='সম্পন্ন। Poly-র আইকন আপনার ডেস্কটপে আছে।'; W_doctor_note='Poly ইনস্টল হয়েছে। তার নিজের পরীক্ষা দেখার মতো কিছু উল্লেখ করেছে: আপনার এআই সেটি দেখবে এবং ঠিক করে দেবে।' ;;
    ru) W_start='Poly: ставлю на этот компьютер…'; W_nopy_mac='Нужен Python. Появится окно с предложением установить инструменты разработчика: нажмите «Установить», дождитесь конца и запустите эту строку ещё раз.'; W_nopy_linux='Нужен Python: установите python3 (например: sudo apt install python3) и запустите эту строку ещё раз.'; W_py_get='Ставлю Python…'; W_nopy_win='Python не поставился сам. Установите его с python.org (поставьте галочку «Add python.exe to PATH») и запустите это ещё раз.'; W_agent='На этом компьютере пока нет ИИ, который работает с файлами: ставлю бесплатный OpenCode.'; W_agent_fail='OpenCode не поставился. Поставьте ИИ позже, и он найдёт Poly. Claude — только с claude.com/download.'; W_fail='Скачать не вышло или файл не совпал. Ничего не изменено. Попробуйте через минуту.'; W_keep='Poly уже есть в Документах: оставляю как есть.'; W_done='Готово. Значок Poly — на рабочем столе.'; W_doctor_note='Poly установлен. Его проверка кое-что нашла: ваш ИИ это увидит и поправит.' ;;
    pt) W_start='Poly: instalando neste computador…'; W_nopy_mac='É preciso o Python. Vai aparecer uma janela para instalar as ferramentas de desenvolvedor: clique em “Instalar”, espere terminar e rode esta linha de novo.'; W_nopy_linux='É preciso o Python: instale o python3 (por exemplo: sudo apt install python3) e rode esta linha de novo.'; W_py_get='Instalando o Python…'; W_nopy_win='O Python não se instalou sozinho. Instale-o pelo python.org (marque “Add python.exe to PATH”) e rode isto de novo.'; W_agent='Ainda não há neste computador uma IA que trabalhe com arquivos: instalando o OpenCode, que é grátis.'; W_agent_fail='Não foi possível instalar o OpenCode. Instale uma IA depois, e ela vai encontrar o Poly. Claude: só pelo claude.com/download.'; W_fail='O download não deu certo ou não confere. Nada foi alterado. Tente de novo em um minuto.'; W_keep='O Poly já está em Documentos: fica como está.'; W_done='Pronto. O ícone do Poly está na sua Mesa.'; W_doctor_note='O Poly está instalado. A própria verificação encontrou algo: a sua IA vai ver e resolver.' ;;
    uk) W_start='Poly: встановлюю на цей комп’ютер…'; W_nopy_mac='Потрібен Python. З’явиться вікно з пропозицією встановити інструменти розробника: натисніть «Встановити», дочекайтеся кінця й запустіть цей рядок ще раз.'; W_nopy_linux='Потрібен Python: встановіть python3 (наприклад: sudo apt install python3) і запустіть цей рядок ще раз.'; W_py_get='Встановлюю Python…'; W_nopy_win='Python не встановився сам. Встановіть його з python.org (поставте позначку «Add python.exe to PATH») і запустіть це ще раз.'; W_agent='На цьому комп’ютері поки немає ШІ, який працює з файлами: встановлюю безкоштовний OpenCode.'; W_agent_fail='OpenCode не встановився. Встановіть ШІ пізніше, і він знайде Poly. Claude — тільки з claude.com/download.'; W_fail='Завантажити не вдалося або файл не збігся. Нічого не змінено. Спробуйте за хвилину.'; W_keep='Poly вже є в Документах: залишаю як є.'; W_done='Готово. Значок Poly — на робочому столі.'; W_doctor_note='Poly встановлено. Його перевірка дещо знайшла: ваш ШІ це побачить і виправить.' ;;
    id) W_start='Poly: memasang di komputer ini…'; W_nopy_mac='Python diperlukan. Sebuah jendela akan menawarkan pemasangan alat pengembang: tekan Install, tunggu sampai selesai, lalu jalankan baris ini lagi.'; W_nopy_linux='Python diperlukan: pasang python3 (misalnya: sudo apt install python3), lalu jalankan baris ini lagi.'; W_py_get='Memasang Python…'; W_nopy_win='Python tidak dapat dipasang sendiri. Pasang dari python.org (centang “Add python.exe to PATH”), lalu jalankan ini lagi.'; W_agent='Belum ada AI di komputer ini yang bisa bekerja dengan berkas: memasang OpenCode yang gratis.'; W_agent_fail='OpenCode tidak dapat dipasang. Pasang sebuah AI nanti, dan ia akan menemukan Poly. Claude — hanya dari claude.com/download.'; W_fail='Unduhan tidak berhasil atau tidak cocok. Tidak ada yang diubah. Coba lagi dalam semenit.'; W_keep='Poly sudah ada di Documents: dibiarkan apa adanya.'; W_done='Selesai. Ikon Poly ada di Desktop Anda.'; W_doctor_note='Poly sudah terpasang. Pemeriksaannya sendiri menyebut sesuatu untuk dilihat: AI Anda akan melihatnya dan memperbaikinya.' ;;
    ur) W_start='Poly: اس کمپیوٹر پر انسٹال ہو رہا ہے…'; W_nopy_mac='Python چاہیے۔ ایک ونڈو ڈویلپر ٹولز انسٹال کرنے کی پیشکش کرے گی: Install دبائیں، ختم ہونے تک انتظار کریں، پھر یہی سطر دوبارہ چلائیں۔'; W_nopy_linux='Python چاہیے: python3 انسٹال کریں (مثلاً: sudo apt install python3)، پھر یہی سطر دوبارہ چلائیں۔'; W_py_get='Python انسٹال ہو رہا ہے…'; W_nopy_win='Python خود انسٹال نہ ہو سکا۔ اسے python.org سے انسٹال کریں (“Add python.exe to PATH” پر نشان لگائیں)، پھر دوبارہ چلائیں۔'; W_agent='اس کمپیوٹر پر ابھی کوئی ایسا اے آئی نہیں جو فائلوں کے ساتھ کام کر سکے: مفت OpenCode انسٹال ہو رہا ہے۔'; W_agent_fail='OpenCode انسٹال نہ ہو سکا۔ بعد میں کوئی اے آئی انسٹال کریں، وہ Poly کو ڈھونڈ لے گا۔ Claude — صرف claude.com/download سے۔'; W_fail='ڈاؤن لوڈ نہیں ہوا یا میل نہیں کھایا۔ کچھ نہیں بدلا۔ ایک منٹ بعد دوبارہ کوشش کریں۔'; W_keep='Poly پہلے سے Documents میں ہے: جیسا ہے ویسا ہی رہنے دیا۔'; W_done='ہو گیا۔ Poly کا آئیکن آپ کے ڈیسک ٹاپ پر ہے۔'; W_doctor_note='Poly انسٹال ہو گیا۔ اس کی اپنی جانچ نے دیکھنے کے لیے کچھ بتایا ہے: آپ کا اے آئی اسے دیکھ کر ٹھیک کر دے گا۔' ;;
    de) W_start='Poly: wird auf diesem Computer installiert…'; W_nopy_mac='Python wird gebraucht. Ein Fenster bietet an, die Entwicklerwerkzeuge zu installieren: Klicken Sie auf „Installieren“, warten Sie bis zum Ende und starten Sie diese Zeile noch einmal.'; W_nopy_linux='Python wird gebraucht: Installieren Sie python3 (zum Beispiel: sudo apt install python3) und starten Sie diese Zeile noch einmal.'; W_py_get='Python wird installiert…'; W_nopy_win='Python ließ sich nicht von selbst installieren. Installieren Sie es von python.org (Häkchen bei „Add python.exe to PATH“) und starten Sie das hier noch einmal.'; W_agent='Auf diesem Computer gibt es noch keine KI, die mit Dateien arbeiten kann: Das kostenlose OpenCode wird installiert.'; W_agent_fail='OpenCode ließ sich nicht installieren. Installieren Sie später eine KI, sie findet Poly. Claude – nur von claude.com/download.'; W_fail='Der Download hat nicht geklappt oder passt nicht. Nichts wurde geändert. Versuchen Sie es in einer Minute noch einmal.'; W_keep='Poly ist schon in Dokumente: Es bleibt, wie es ist.'; W_done='Fertig. Das Poly-Symbol liegt auf Ihrem Schreibtisch.'; W_doctor_note='Poly ist installiert. Die eigene Prüfung hat etwas gefunden: Ihre KI sieht es und behebt es.' ;;
    ja) W_start='Poly：このパソコンに入れています…'; W_nopy_mac='Python が必要です。開発者ツールのインストールを勧める画面が出たら「インストール」を押し、終わったらこの行をもう一度実行してください。'; W_nopy_linux='Python が必要です。python3 を入れて（例：sudo apt install python3）、この行をもう一度実行してください。'; W_py_get='Python を入れています…'; W_nopy_win='Python を自動で入れられませんでした。python.org から入れて（「Add python.exe to PATH」にチェック）、もう一度実行してください。'; W_agent='このパソコンには、まだファイルを扱える AI がありません。無料の OpenCode を入れます。'; W_agent_fail='OpenCode を入れられませんでした。あとで AI を入れれば、Poly を見つけます。Claude は claude.com/download からだけ入れてください。'; W_fail='ダウンロードできなかったか、ファイルが一致しません。何も変えていません。1分後にもう一度お試しください。'; W_keep='Poly はすでに「書類」にあります。そのままにします。'; W_done='完了しました。Poly のアイコンはデスクトップにあります。'; W_doctor_note='Poly を入れました。自己チェックで気になる点が見つかりました。あなたの AI が確認して直します。' ;;
    ko) W_start='Poly: 이 컴퓨터에 설치하는 중…'; W_nopy_mac='Python이 필요해요. 개발자 도구를 설치하라는 창이 뜨면 '\''설치'\''를 누르고, 끝나면 이 줄을 다시 실행하세요.'; W_nopy_linux='Python이 필요해요. python3를 설치하고(예: sudo apt install python3) 이 줄을 다시 실행하세요.'; W_py_get='Python을 설치하는 중…'; W_nopy_win='Python을 저절로 설치하지 못했어요. python.org에서 설치하고('\''Add python.exe to PATH'\''에 체크) 다시 실행하세요.'; W_agent='이 컴퓨터에는 아직 파일을 다루는 AI가 없어요. 무료 OpenCode를 설치할게요.'; W_agent_fail='OpenCode를 설치하지 못했어요. 나중에 AI를 설치하면 Poly를 찾아요. Claude는 claude.com/download에서만 받으세요.'; W_fail='다운로드가 안 됐거나 파일이 맞지 않아요. 아무것도 바뀌지 않았어요. 1분 뒤에 다시 해 보세요.'; W_keep='Poly가 이미 문서 폴더에 있어요. 그대로 둘게요.'; W_done='완료했어요. Poly 아이콘이 데스크탑에 있어요.'; W_doctor_note='Poly가 설치됐어요. 자체 점검에서 살펴볼 것이 나왔어요. AI가 보고 고칠 거예요.' ;;
    sw) W_start='Poly: inasakinishwa kwenye kompyuta hii…'; W_nopy_mac='Python inahitajika. Dirisha litakuonyesha kusakinisha zana za wasanidi: bonyeza Install, subiri hadi ikamilike, kisha endesha mstari huu tena.'; W_nopy_linux='Python inahitajika: sakinisha python3 (kwa mfano: sudo apt install python3), kisha endesha mstari huu tena.'; W_py_get='Inasakinisha Python…'; W_nopy_win='Python haikuweza kusakinishwa yenyewe. Isakinishe kutoka python.org (weka alama kwenye “Add python.exe to PATH”), kisha endesha hii tena.'; W_agent='Bado hakuna AI kwenye kompyuta hii inayoweza kufanya kazi na faili: inasakinisha OpenCode ya bure.'; W_agent_fail='OpenCode haikuweza kusakinishwa. Sakinisha AI baadaye, nayo itaipata Poly. Claude — kutoka claude.com/download pekee.'; W_fail='Upakuaji haukufanya kazi au haukulingana. Hakuna kilichobadilishwa. Jaribu tena baada ya dakika moja.'; W_keep='Poly tayari iko kwenye Documents: inaiacha kama ilivyo.'; W_done='Imekamilika. Ikoni ya Poly iko kwenye Desktop yako.'; W_doctor_note='Poly imesakinishwa. Ukaguzi wake ulitaja kitu cha kuangalia: AI yako itakiona na kukirekebisha.' ;;
    fil) W_start='Poly: ini-install sa computer na ito…'; W_nopy_mac='Kailangan ang Python. May lalabas na window na mag-aalok na mag-install ng mga developer tool: pindutin ang Install, hintaying matapos, pagkatapos patakbuhin ulit ang linyang ito.'; W_nopy_linux='Kailangan ang Python: i-install ang python3 (halimbawa: sudo apt install python3), pagkatapos patakbuhin ulit ang linyang ito.'; W_py_get='Ini-install ang Python…'; W_nopy_win='Hindi nakapag-install ng Python nang mag-isa. I-install ito mula sa python.org (lagyan ng tsek ang “Add python.exe to PATH”), pagkatapos patakbuhin ulit ito.'; W_agent='Wala pang AI sa computer na ito na kayang gumamit ng mga file: ini-install ang libreng OpenCode.'; W_agent_fail='Hindi na-install ang OpenCode. Mag-install ng AI sa ibang pagkakataon, at mahahanap nito ang Poly. Claude — sa claude.com/download lang.'; W_fail='Hindi gumana ang download o hindi ito tumugma. Walang binago. Subukan ulit pagkalipas ng isang minuto.'; W_keep='Nasa Documents na ang Poly: iniiwan ito kung ano ito.'; W_done='Tapos na. Nasa Desktop mo na ang icon ng Poly.'; W_doctor_note='Naka-install na ang Poly. May napansin ang sarili nitong pag-check na dapat tingnan: makikita at aayusin iyon ng AI mo.' ;;
    vi) W_start='Poly: đang cài đặt trên máy tính này…'; W_nopy_mac='Cần có Python. Một cửa sổ sẽ đề nghị cài công cụ dành cho nhà phát triển: nhấn Cài đặt, chờ đến khi xong, rồi chạy lại dòng này.'; W_nopy_linux='Cần có Python: hãy cài python3 (ví dụ: sudo apt install python3), rồi chạy lại dòng này.'; W_py_get='Đang cài đặt Python…'; W_nopy_win='Không thể tự cài Python. Hãy cài nó từ python.org (đánh dấu “Add python.exe to PATH”), rồi chạy lại dòng này.'; W_agent='Trên máy tính này chưa có AI nào làm việc được với tệp: đang cài OpenCode miễn phí.'; W_agent_fail='Không cài được OpenCode. Hãy cài một AI sau, và nó sẽ tìm thấy Poly. Claude — chỉ từ claude.com/download.'; W_fail='Tải xuống không thành công hoặc không khớp. Chưa có gì bị thay đổi. Hãy thử lại sau một phút.'; W_keep='Poly đã có trong Tài liệu: giữ nguyên như hiện có.'; W_done='Xong. Biểu tượng Poly đã có trên Màn hình nền của bạn.'; W_doctor_note='Poly đã được cài. Phần tự kiểm tra của nó nêu ra một chỗ cần xem: AI của bạn sẽ thấy và sửa.' ;;
    ha) W_start='Poly: ana shigarwa a wannan kwamfuta…'; W_nopy_mac='Ana buƙatar Python. Taga za ta ba da shawarar shigar da kayan masu shirya manhaja: ku danna Install, ku jira har ya ƙare, sannan ku sake gudanar da wannan layi.'; W_nopy_linux='Ana buƙatar Python: ku shigar da python3 (misali: sudo apt install python3), sannan ku sake gudanar da wannan layi.'; W_py_get='Ana shigar da Python…'; W_nopy_win='Ba a iya shigar da Python da kansa ba. Ku shigar da shi daga python.org (ku yi alama “Add python.exe to PATH”), sannan ku sake gudanar da wannan.'; W_agent='Babu AI a wannan kwamfuta tukuna da zai iya aiki da fayiloli: ana shigar da OpenCode kyauta.'; W_agent_fail='Ba a iya shigar da OpenCode ba. Ku shigar da AI daga baya, zai sami Poly. Claude — daga claude.com/download kawai.'; W_fail='Saukewar bai yi aiki ba ko bai dace ba. Ba a canza komai ba. Ku sake gwadawa nan da minti ɗaya.'; W_keep='Poly ya riga ya kasance a Documents: ana barin shi yadda yake.'; W_done='An gama. Alamar Poly tana kan Desktop ɗinku.'; W_doctor_note='An shigar da Poly. Binciken nasa ya ambaci abin da za a duba: AI ɗinku zai gani ya gyara.' ;;
    am) W_start='Poly፦ በዚህ ኮምፒውተር ላይ እየተጫነ ነው…'; W_nopy_mac='Python ያስፈልጋል። አንድ መስኮት የገንቢ መሣሪያዎችን ለመጫን ያቀርባል፦ ጫን ይጫኑ፣ እስኪጨርስ ይጠብቁ፣ ከዚያ ይህን መስመር እንደገና ያሂዱ።'; W_nopy_linux='Python ያስፈልጋል፦ python3ን ይጫኑ (ለምሳሌ፦ sudo apt install python3)፣ ከዚያ ይህን መስመር እንደገና ያሂዱ።'; W_py_get='Python እየተጫነ ነው…'; W_nopy_win='Python በራሱ መጫን አልቻለም። ከpython.org ይጫኑት (“Add python.exe to PATH” ላይ ምልክት ያድርጉ)፣ ከዚያ ይህን እንደገና ያሂዱ።'; W_agent='በዚህ ኮምፒውተር ላይ ከፋይሎች ጋር መሥራት የሚችል AI እስካሁን የለም፦ ነጻውን OpenCode እየጫንን ነው።'; W_agent_fail='OpenCode መጫን አልተቻለም። AIን በኋላ ይጫኑ፣ Polyንም ያገኘዋል። Claude — ከclaude.com/download ብቻ።'; W_fail='ማውረዱ አልሠራም ወይም አልተዛመደም። ምንም አልተቀየረም። ከአንድ ደቂቃ በኋላ እንደገና ይሞክሩ።'; W_keep='Poly አስቀድሞ በ Documents ውስጥ አለ፦ እንዳለ እንተወዋለን።'; W_done='ተጠናቀቀ። የPoly አዶ በዴስክቶፕዎ ላይ ነው።'; W_doctor_note='Poly ተጭኗል። የራሱ ፍተሻ የሚታይ ነገር ጠቅሷል፦ AIዎ ያየዋል እና ያስተካክለዋል።' ;;
    *) words en ;;
  esac
}
# --- /WORDS ---
words "$LANG_CODE"
say() { printf '%s\n' "$1"; }

BASES="${POLY_BASE:-https://polyhelper.ai} ${POLY_MIRROR-https://vadimchernets.github.io/poly}"
OS=$(uname -s 2>/dev/null || echo unknown)
say "$W_start"

fetch() {  # fetch <url> <file>
  if command -v curl >/dev/null 2>&1; then curl -fsSL --retry 2 -o "$2" "$1"
  elif command -v wget >/dev/null 2>&1; then wget -q -O "$2" "$1"
  else return 1; fi
}

# Z-3657: OpenCode's own installer calls `curl`, and a fresh Ubuntu desktop has only wget. Then a small stand-in on Python
# (needed here anyway) lies in the temporary folder for that one call: nothing for the person to install.
curl_path() {
  command -v curl >/dev/null 2>&1 && return 0
  mkdir -p "$TMP/bin" || return 0
  { printf '#!%s\n' "$(command -v "$PY")"; cat <<'SHIM'
import shutil, sys, urllib.error, urllib.request
a, url, out, head, form, fail, i = sys.argv[1:], "", "", "", "", False, 0
while i < len(a):
    x = a[i]
    if x in ("-o", "-D", "-w", "--connect-timeout", "--retry", "--max-time", "-H"):
        i += 1
        if x == "-o": out = a[i]
        elif x == "-D": head = a[i]
        elif x == "-w": form = a[i]
    elif x.startswith("-"): fail = fail or x == "--fail" or (not x.startswith("--") and "f" in x)
    else: url = x
    i += 1
try: r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "curl/8"}), timeout=60)
except urllib.error.HTTPError as e: r = e
except Exception: sys.stdout.write(form.replace("%{http_code}", "000")); sys.exit(6)
if head:
    with open(head, "w") as f: f.write("HTTP/1.1 %d\r\n%s\r\n" % (r.getcode(), "".join("%s: %s\r\n" % h for h in r.headers.items())))
if r.getcode() >= 400 and fail: sys.exit(22)
if out:
    with open(out, "wb") as f: shutil.copyfileobj(r, f)
else: shutil.copyfileobj(r, sys.stdout.buffer); sys.stdout.buffer.flush()
sys.stdout.write(form.replace("%{http_code}", str(r.getcode())))
SHIM
  } > "$TMP/bin/curl" && chmod +x "$TMP/bin/curl" && printf '%s:' "$TMP/bin"
}

# 1. Python 3. POLY_PY: a Python the caller already has (Install Poly.app downloads its own when the Mac has no developer
# tools — council MAC-TRANSITION 01.12.2026, follow-up 2): used as it is, Apple's developer tools are never asked for.
PY=
if [ -n "${POLY_PY:-}" ] && "$POLY_PY" -c 'import sys; sys.exit(0 if sys.version_info[0] == 3 else 1)' >/dev/null 2>&1; then PY=$POLY_PY; fi
# On a Mac `python3` without Apple's developer tools opens their window itself: ask for them first, cleanly.
if [ -z "$PY" ] && [ "$OS" = Darwin ] && ! xcode-select -p >/dev/null 2>&1; then
  xcode-select --install >/dev/null 2>&1 || true
  say "$W_nopy_mac"
  exit 6   # its own code: Install Poly.app waits for Apple's tools only on this one (council MAC-TRANSITION, check round)
fi
[ -n "$PY" ] || for p in python3 python; do
  if command -v "$p" >/dev/null 2>&1 && "$p" -c 'import sys; sys.exit(0 if sys.version_info[0] == 3 else 1)' >/dev/null 2>&1; then PY=$p; break; fi
done
if [ -z "$PY" ]; then
  if [ "$OS" = Darwin ]; then say "$W_nopy_mac"; else say "$W_nopy_linux"; fi
  exit 1
fi

# 2-3. For each address in turn: the files, checked by SHA-256 (the hash is computed by Python: the same on every Mac and
# Linux), then Documents/Poly Helper (kit-install.py downloads the zip, checks it against ZIPSUM before reading a byte, writes
# atomically). The next address is tried only when this one could not give matching files; a conflict stops (exit 3).
TMP=$(mktemp -d 2>/dev/null || mktemp -d -t poly)
trap 'rm -rf "$TMP"' EXIT INT TERM
sum_of() { "$PY" -c 'import hashlib,sys; print(hashlib.sha256(open(sys.argv[1],"rb").read()).hexdigest())' "$1"; }
want_of() { awk -v n="$1" '$2 == n { print $1; exit }' "$TMP/SHA256SUMS"; }
DOCS=${POLY_DOCS:-}
if [ -z "$DOCS" ] && [ "$OS" != Darwin ] && command -v xdg-user-dir >/dev/null 2>&1; then
  DOCS=$(xdg-user-dir DOCUMENTS 2>/dev/null || true)
  [ "$DOCS" = "$HOME" ] && DOCS=
fi
[ -n "$DOCS" ] || DOCS="$HOME/Documents"
mkdir -p "$DOCS"
# The kit's folder is "Poly Helper" (owner 26.11.2026); an older kit in Documents/Poly-A1 is brought up to date where it is
# (the person's AI project points at that folder), as long as there is no Poly Helper yet.
KIT="$DOCS/Poly Helper"
[ ! -e "$KIT" ] && [ -f "$DOCS/Poly-A1/Poly-A2/poly.py" ] && KIT="$DOCS/Poly-A1"
rc=4
for BASE in $BASES; do
  rm -f "$TMP/SHA256SUMS" "$TMP/kit-install.py"
  fetch "$BASE/SHA256SUMS" "$TMP/SHA256SUMS" && fetch "$BASE/kit-install.py" "$TMP/kit-install.py" || continue
  want=$(want_of kit-install.py)
  { [ -n "$want" ] && [ "$(sum_of "$TMP/kit-install.py")" = "$want" ]; } || continue
  ZIPSUM=$(want_of "$LANG_CODE/start.zip")
  KIT_LANG=$LANG_CODE
  # a language whose kit is not built yet (vi, ha, am: kitPending) gets the English kit; Poly itself still sets up in the person's language
  if [ -z "$ZIPSUM" ]; then KIT_LANG=en; ZIPSUM=$(want_of "en/start.zip"); fi
  [ -n "$ZIPSUM" ] || continue
  # --adopt: a Poly kit unpacked by hand earlier is taken over and brought up to date (its old copies of changed files go
  # to <kit>/.poly-before-update/); a folder that is not a Poly kit is still never touched (exit 3).
  "$PY" "$TMP/kit-install.py" --from "$BASE/$KIT_LANG/start.zip" --sha256 "$ZIPSUM" --dest "$KIT" --adopt </dev/null
  rc=$?
  case "$rc" in 0|5|3) break ;; esac
done
if [ "$rc" -eq 5 ]; then
  say "$W_doctor_note"  # installed; kit-install's own check named something (settings.json and the like): the AI sees it
elif [ "$rc" -ne 0 ]; then
  say "$W_fail"; exit 4
fi

# 4. An AI agent that works with files. The Claude and Codex desktop apps count: their Code mode is the agent.
has_agent() {
  for a in claude codex opencode agy gemini grok kimi vibe; do command -v "$a" >/dev/null 2>&1 && return 0; done
  [ -x "$HOME/.opencode/bin/opencode" ] && return 0
  if [ "$OS" = Darwin ]; then
    for app in "/Applications/Claude.app" "$HOME/Applications/Claude.app" "/Applications/Codex.app" "$HOME/Applications/Codex.app"; do
      [ -d "$app" ] && return 0
    done
    chatgpt_app && return 0
  fi
  return 1
}
# The new ChatGPT app (its Work / Codex mode works with files) counts as the person's AI (council MAC-TRANSITION 01.12.2026,
# follow-up 8): no OpenCode then, and with no AI named by the phone it leads as codex. POLY_APPS: another Applications root (tests).
chatgpt_app() {
  for root in "${POLY_APPS:-/Applications}" "$HOME/Applications"; do [ -d "$root/ChatGPT.app" ] && return 0; done
  return 1
}
only_chatgpt() {
  for a in claude codex opencode agy gemini grok kimi vibe; do command -v "$a" >/dev/null 2>&1 && return 1; done
  [ -x "$HOME/.opencode/bin/opencode" ] && return 1
  A=${POLY_APPS:-/Applications}
  for app in "$A/Claude.app" "$HOME/Applications/Claude.app" "$A/Codex.app" "$HOME/Applications/Codex.app"; do
    [ -d "$app" ] && return 1
  done
  chatgpt_app
}
# the AI the phone named (or auto) is not on this Mac and the ChatGPT app is the only one: it leads (check round, Opus 6)
if [ "$OS" = Darwin ] && [ "$AI" != codex ] && only_chatgpt; then AI=codex; fi
if [ "${POLY_NO_AGENT_INSTALL:-}" != 1 ] && ! has_agent; then
  say "$W_agent"
  # OpenCode's own installer (opencode.ai/docs, checked 24.11.2026): curl -fsSL https://opencode.ai/v2/install | bash;
  # it puts the program into ~/.opencode/bin. POLY_OPENCODE_INSTALL overrides the address (tests).
  if command -v bash >/dev/null 2>&1 && fetch "${POLY_OPENCODE_INSTALL:-https://opencode.ai/v2/install}" "$TMP/opencode-install"; then
    PATH="$(curl_path)$PATH" bash "$TMP/opencode-install" </dev/null || true
  fi
  # Only a program that is really there counts: then OpenCode leads (the AI the phone named is not on this computer).
  if command -v opencode >/dev/null 2>&1 || [ -x "$HOME/.opencode/bin/opencode" ]; then
    AI=opencode
  else
    say "$W_agent_fail"
  fi
fi

# 5. The setup: the same command the phrase, the plugin and every other way runs. A kit older than the pair
# (no --pair in its poly.py) gets the setup without it, never a pair read as a folder name.
set -- setup --lang "$LANG_CODE" --ai "$AI"
if [ -n "$PAIR" ] && grep -q -- '--pair' "$KIT/Poly-A2/poly.py" 2>/dev/null; then set -- "$@" --pair "$PAIR"; fi
cd "$DOCS" || exit 1
"$PY" "$KIT/Poly-A2/poly.py" "$@" </dev/null || { say "$W_fail"; exit 1; }
say "$W_done"

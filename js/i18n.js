(function () {
  "use strict";
  var LANGS = [
    ["en", "English"],
    ["zh", "中文"],
    ["hi", "हिन्दी"],
    ["es", "Español"],
    ["fr", "Français"],
    ["ar", "العربية"],
    ["pt", "Português"],
    ["ru", "Русский"],
    ["de", "Deutsch"],
    ["ja", "日本語"],
  ];
  var IDX = { zh: 0, hi: 1, es: 2, fr: 3, ar: 4, pt: 5, ru: 6, de: 7, ja: 8 };
  var ROWS = [
    ["Numbers", "编号", "संख्याएँ", "Números", "Numéros", "الأرقام", "Números", "Цифры", "Zahlen", "番号"],
    ["Picture", "图片", "चित्र", "Imagen", "Image", "الصورة", "Imagem", "Картинка", "Bild", "画像"],
    ["left ring", "左环", "बायाँ रिंग", "anillo izquierdo", "anneau gauche", "الحلقة اليسرى", "anel esquerdo", "левое кольцо", "linker Ring", "左のリング"],
    ["Clockwise", "顺时针", "दक्षिणावर्त", "Horario", "Horaire", "مع عقارب الساعة", "Horário", "По часовой", "Im Uhrzeigersinn", "時計回り"],
    ["Counterclockwise", "逆时针", "वामावर्त", "Antihorario", "Antihoraire", "عكس عقارب الساعة", "Anti-horário", "Против часовой", "Gegen den Uhrzeigersinn", "反時計回り"],
    ["Privacy", "隐私", "गोपनीयता", "Privacidad", "Confidentialité", "الخصوصية", "Privacidade", "Конфиденциальность", "Datenschutz", "プライバシー"],
    ["Drag the figure to turn layers", "拖动图形转动层", "परतें घुमाने के लिए आकृति को खींचें", "Arrastrar la figura para girar capas", "Faire glisser la figure pour tourner les couches", "اسحب المجسم لتدوير الطبقات", "Arrastar a figura para girar camadas", "Фигуру можно тянуть, чтобы повернуть слой", "Figur ziehen, um Ebenen zu drehen", "図形をドラッグして層を回す"],
  ["Usage statistics", "使用统计", "उपयोग के आँकड़े", "Estadísticas de uso", "Statistiques d'utilisation", "إحصاءات الاستخدام", "Estatísticas de uso", "Статистика использования", "Nutzungsstatistik", "利用統計"],
    ["right ring", "右环", "दायाँ रिंग", "anillo derecho", "anneau droit", "الحلقة اليمنى", "anel direito", "правое кольцо", "rechter Ring", "右のリング"],
    ["Solver", "求解器", "सॉल्वर", "Solucionador", "Solveur", "الحل", "Solucionador", "Решатель", "Löser", "ソルバー"],
    ["Play", "游玩", "खेलें", "Jugar", "Jouer", "لعب", "Jogar", "Игра", "Spielen", "プレイ"],
    ["Timer", "计时器", "टाइमर", "Cronómetro", "Chronomètre", "المؤقت", "Cronômetro", "Таймер", "Stoppuhr", "タイマー"],
    ["Clear", "清空", "साफ़ करें", "Borrar", "Effacer", "مسح", "Limpar", "Очистить", "Leeren", "クリア"],
    ["Reset", "重置", "रीसेट", "Restablecer", "Réinitialiser", "إعادة ضبط", "Redefinir", "Сброс", "Zurücksetzen", "リセット"],
    ["Scramble", "打乱", "मिलाएँ", "Mezclar", "Mélanger", "خلط", "Embaralhar", "Перемешать", "Mischen", "スクランブル"],
    ["Undo", "撤销", "पूर्ववत", "Deshacer", "Annuler", "تراجع", "Desfazer", "Отмена", "Rückgängig", "元に戻す"],
    ["Solve", "还原", "हल करें", "Resolver", "Résoudre", "حل", "Resolver", "Собрать", "Lösen", "解く"],
    ["Back", "返回", "वापस", "Atrás", "Retour", "رجوع", "Voltar", "Назад", "Zurück", "戻る"],
    ["Solved", "已还原", "हल किया", "Resuelto", "Résolu", "محلول", "Resolvido", "Собран", "Gelöst", "完成状態"],
    ["To solver", "到求解器", "सॉल्वर में", "Al solucionador", "Vers le solveur", "إلى الحل", "Ao solucionador", "В решатель", "Zum Löser", "ソルバーへ"],
    ["Copy", "复制", "कॉपी", "Copiar", "Copier", "نسخ", "Copiar", "Копировать", "Kopieren", "コピー"],
    ["Copied", "已复制", "कॉपी हुआ", "Copiado", "Copié", "تم النسخ", "Copiado", "Скопировано", "Kopiert", "コピー済み"],
    ["Error", "错误", "त्रुटि", "Error", "Erreur", "خطأ", "Erro", "Ошибка", "Fehler", "エラー"],
    ["Statistics", "统计", "आँकड़े", "Estadísticas", "Statistiques", "الإحصاءات", "Estatísticas", "Статистика", "Statistik", "統計"],
    ["Stop", "停止", "रोकें", "Detener", "Arrêter", "إيقاف", "Parar", "Стоп", "Stopp", "停止"],
    ["Start", "开始", "शुरू", "Iniciar", "Démarrer", "ابدأ", "Iniciar", "Старт", "Start", "スタート"],
    ["Level", "关卡", "स्तर", "Nivel", "Niveau", "المستوى", "Nível", "Уровень", "Level", "レベル"],
    ["Mistakes", "错误次数", "गलतियाँ", "Errores", "Erreurs", "الأخطاء", "Erros", "Ошибки", "Fehler", "ミス"],
    ["Time", "时间", "समय", "Tiempo", "Temps", "الوقت", "Tempo", "Время", "Zeit", "タイム"],
    ["Colors", "颜色数", "रंग", "Colores", "Couleurs", "الألوان", "Cores", "Цвета", "Farben", "色数"],
    ["Speed", "速度", "गति", "Velocidad", "Vitesse", "السرعة", "Velocidade", "Скорость", "Tempo", "速度"],
    ["Mistakes allowed", "允许的错误", "अनुमत गलतियाँ", "Errores permitidos", "Erreurs permises", "الأخطاء المسموحة", "Erros permitidos", "Допустимо ошибок", "Erlaubte Fehler", "許可するミス"],
    ["Answer time", "回答时间", "उत्तर का समय", "Tiempo de respuesta", "Temps de réponse", "وقت الإجابة", "Tempo de resposta", "Время на ответ", "Antwortzeit", "回答時間"],
    ["Sound", "声音", "ध्वनि", "Sonido", "Son", "الصوت", "Som", "Звук", "Ton", "サウンド"],
    ["Off", "关", "बंद", "No", "Non", "إيقاف", "Não", "Выкл", "Aus", "オフ"],
    ["On", "开", "चालू", "Sí", "Oui", "تشغيل", "Sim", "Вкл", "An", "オン"],
    ["Reverse", "倒放", "उल्टा", "Inverso", "Inverser", "عكس", "Inverso", "Назад ходы", "Rückwärts", "逆再生"],
    ["Delete last", "删除最后一条", "आखिरी हटाएँ", "Borrar último", "Supprimer le dernier", "حذف الأخير", "Apagar último", "Удалить последнее", "Letzte löschen", "最後を削除"],
    ["Copy times", "复制成绩", "समय कॉपी करें", "Copiar tiempos", "Copier les temps", "نسخ الأوقات", "Copiar tempos", "Копировать время", "Zeiten kopieren", "タイムをコピー"],
    ["Reset records", "重置记录", "रिकॉर्ड रीसेट", "Borrar registros", "Effacer les records", "مسح السجلات", "Apagar registros", "Сбросить рекорды", "Rekorde löschen", "記録をリセット"],
    ["Ready", "就绪", "तैयार", "Listo", "Prêt", "جاهز", "Pronto", "Готово", "Bereit", "準備完了"],
    ["Running", "进行中", "चालू है", "En marcha", "En cours", "قيد التشغيل", "Em andamento", "Идёт", "Läuft", "計測中"],
    ["Stopped", "已停止", "रुका", "Detenido", "Arrêté", "متوقف", "Parado", "Остановлено", "Gestoppt", "停止済み"],
    ["New best", "新纪录", "नया सर्वश्रेष्ठ", "Nuevo récord", "Nouveau record", "رقم جديد", "Novo recorde", "Новый рекорд", "Neue Bestzeit", "自己ベスト"],
    ["Best", "最佳", "सर्वश्रेष्ठ", "Mejor", "Meilleur", "الأفضل", "Melhor", "Лучшее", "Beste", "ベスト"],
    ["Worst", "最差", "सबसे खराब", "Peor", "Pire", "الأسوأ", "Pior", "Худшее", "Schlechteste", "ワースト"],
    ["Mean", "平均", "औसत", "Media", "Moyenne", "المتوسط", "Média", "Среднее", "Mittel", "平均"],
    ["Solves", "还原次数", "हल", "Resueltos", "Résolutions", "الحلول", "Resoluções", "Сборок", "Lösungen", "解いた数"],
    ["Current ao5", "当前 ao5", "वर्तमान ao5", "ao5 actual", "ao5 actuel", "ao5 الحالي", "ao5 atual", "Текущее ao5", "Aktuelles ao5", "現在のao5"],
    ["Best ao5", "最佳 ao5", "सर्वश्रेष्ठ ao5", "Mejor ao5", "Meilleur ao5", "أفضل ao5", "Melhor ao5", "Лучшее ao5", "Bestes ao5", "ベストao5"],
    ["Current ao12", "当前 ao12", "वर्तमान ao12", "ao12 actual", "ao12 actuel", "ao12 الحالي", "ao12 atual", "Текущее ao12", "Aktuelles ao12", "現在のao12"],
    ["Best ao12", "最佳 ao12", "सर्वश्रेष्ठ ao12", "Mejor ao12", "Meilleur ao12", "أفضل ao12", "Melhor ao12", "Лучшее ao12", "Bestes ao12", "ベストao12"],
        ["Click or press Space to stop", "点击或按空格停止", "रोकने के लिए क्लिक करें या Space दबाएँ", "Haz clic o pulsa Espacio para detener", "Cliquez ou appuyez sur Espace pour arrêter", "انقر أو اضغط المسافة للإيقاف", "Clique ou pressione Espaço para parar", "Нажмите или Пробел, чтобы остановить", "Klicken oder Leertaste zum Stoppen", "クリックかスペースで停止"],
        ["Hold Space or the timer, then release to start", "按住空格或计时器，松开后开始", "Space या टाइमर को दबाए रखें, छोड़ने पर शुरू होगा", "Mantén Espacio o el temporizador y suelta para empezar", "Maintenez Espace ou le chrono, puis relâchez pour démarrer", "اضغط مع الاستمرار على المسافة أو المؤقت ثم اترك للبدء", "Segure Espaço ou o cronômetro e solte para começar", "Удерживайте Пробел или таймер и отпустите, чтобы начать", "Leertaste oder Timer halten, loslassen zum Starten", "スペースかタイマーを押し続け、離すと開始"],
    ["Keep holding", "继续按住", "दबाए रखें", "Sigue manteniendo", "Continuez à maintenir", "استمر في الضغط", "Continue segurando", "Продолжайте удерживать", "Weiter halten", "そのまま押し続ける"],
    ["Release to start", "松开开始", "शुरू करने के लिए छोड़ें", "Suelta para empezar", "Relâchez pour démarrer", "اترك للبدء", "Solte para começar", "Отпустите, чтобы начать", "Loslassen zum Starten", "離すと開始"],
    ["Hold", "按住", "दबाए रखें", "Mantener", "Maintenir", "اضغط مع الاستمرار", "Segurar", "Удержание", "Halten", "押し続ける"],
    ["Timer hold time", "计时器按住时间", "टाइमर होल्ड समय", "Tiempo de espera del temporizador", "Durée de maintien du chrono", "مدة الضغط على المؤقت", "Tempo de espera do cronômetro", "Время удержания таймера", "Haltezeit des Timers", "タイマーの長押し時間"],
    ["No solves yet for this puzzle", "此魔方还没有成绩", "इस पज़ल के लिए अभी कोई हल नहीं", "Aún no hay resoluciones de este puzle", "Aucune résolution pour ce puzzle", "لا توجد حلول لهذا اللغز بعد", "Ainda não há resoluções deste quebra-cabeça", "Для этой головоломки пока нет сборок", "Noch keine Lösungen für dieses Puzzle", "このパズルの記録はまだありません"],
    ["Accent colour", "强调色", "एक्सेंट रंग", "Color de acento", "Couleur d'accent", "لون التمييز", "Cor de destaque", "Акцентный цвет", "Akzentfarbe", "アクセントカラー"],
    ["Light / dark theme", "浅色 / 深色主题", "लाइट / डार्क थीम", "Tema claro / oscuro", "Thème clair / sombre", "سمة فاتحة / داكنة", "Tema claro / escuro", "Светлая / тёмная тема", "Helles / dunkles Design", "ライト / ダークテーマ"],
    ["Watch", "观看", "देखें", "Mira", "Regardez", "شاهد", "Observe", "Смотрите", "Zuschauen", "見る"],
    ["Repeat", "重复", "दोहराएँ", "Repite", "Répétez", "كرر", "Repita", "Повторите", "Wiederholen", "繰り返す"],
    ["Wrong color", "颜色错误", "गलत रंग", "Color incorrecto", "Mauvaise couleur", "لون خاطئ", "Cor errada", "Неверный цвет", "Falsche Farbe", "色が違います"],
    ["Time is up", "时间到", "समय समाप्त", "Se acabó el tiempo", "Temps écoulé", "انتهى الوقت", "Tempo esgotado", "Время вышло", "Zeit abgelaufen", "時間切れ"],
    ["Time ran out", "时间用完", "समय खत्म हुआ", "Se acabó el tiempo", "Temps écoulé", "انتهى الوقت", "Tempo esgotado", "Время вышло", "Zeit abgelaufen", "時間切れ"],
    ["Play again", "再玩一次", "फिर खेलें", "Jugar otra vez", "Rejouer", "العب مجددًا", "Jogar de novo", "Играть снова", "Nochmal spielen", "もう一度"],
    ["Download", "下载", "डाउनलोड", "Descargar", "Télécharger", "تنزيل", "Baixar", "Скачать", "Herunterladen", "ダウンロード"],
    ["Ended by", "结束原因", "समाप्ति कारण", "Terminó por", "Terminé par", "سبب الانتهاء", "Encerrado por", "Причина конца", "Beendet durch", "終了理由"],
    ["Level reached", "到达关卡", "पहुँचा स्तर", "Nivel alcanzado", "Niveau atteint", "المستوى الذي وصلت", "Nível alcançado", "Достигнут уровень", "Erreichtes Level", "到達レベル"],
    ["Levels completed", "完成关卡", "पूर्ण स्तर", "Niveles completados", "Niveaux terminés", "المستويات المكتملة", "Níveis concluídos", "Пройдено уровней", "Abgeschlossene Level", "クリアレベル"],
    ["Presses", "按键次数", "दबाव", "Pulsaciones", "Appuis", "الضغطات", "Toques", "Нажатий", "Eingaben", "入力数"],
    ["Correct presses", "正确次数", "सही दबाव", "Pulsaciones correctas", "Appuis corrects", "الضغطات الصحيحة", "Toques corretos", "Верных нажатий", "Richtige Eingaben", "正解数"],
    ["Accuracy", "准确率", "सटीकता", "Precisión", "Précision", "الدقة", "Precisão", "Точность", "Genauigkeit", "正確さ"],
    ["Average answer", "平均回答", "औसत उत्तर", "Respuesta media", "Réponse moyenne", "متوسط الإجابة", "Resposta média", "Средний ответ", "Mittlere Antwort", "平均回答"],
    ["Fastest answer", "最快回答", "सबसे तेज़ उत्तर", "Respuesta más rápida", "Réponse la plus rapide", "أسرع إجابة", "Resposta mais rápida", "Самый быстрый ответ", "Schnellste Antwort", "最速回答"],
    ["Fill in every sticker first.", "请先填满所有色块。", "पहले हर स्टिकर भरें।", "Rellena primero todas las pegatinas.", "Remplissez d'abord tous les autocollants.", "املأ كل الملصقات أولاً.", "Preencha todos os adesivos primeiro.", "Сначала заполните все наклейки.", "Füllen Sie zuerst alle Felder aus.", "先にすべてのステッカーを埋めてください。"],
    ["The cube is already solved", "魔方已经还原", "क्यूब पहले से हल है", "El cubo ya está resuelto", "Le cube est déjà résolu", "المكعب محلول بالفعل", "O cubo já está resolvido", "Кубик уже собран", "Der Würfel ist bereits gelöst", "キューブはすでに揃っています"],
    ["Searching for a solution. This can take a few seconds.", "正在寻找解法，可能需要几秒钟。", "हल खोजा जा रहा है। इसमें कुछ सेकंड लग सकते हैं।", "Buscando una solución. Puede tardar unos segundos.", "Recherche d'une solution. Cela peut prendre quelques secondes.", "جارٍ البحث عن حل. قد يستغرق ذلك بضع ثوانٍ.", "Procurando uma solução. Pode levar alguns segundos.", "Поиск решения. Это может занять несколько секунд.", "Lösung wird gesucht. Das kann ein paar Sekunden dauern.", "解法を探しています。数秒かかることがあります。"],
    ["About {n} s left", "还剩约 {n} 秒", "लगभग {n} सेकंड शेष", "Quedan unos {n} s", "Environ {n} s restantes", "متبقي حوالي {n} ثانية", "Faltam cerca de {n} s", "Осталось около {n} с", "Noch etwa {n} s", "残り約 {n} 秒"],
    ["Almost done", "快好了", "लगभग हो गया", "Casi listo", "Presque fini", "اقتربنا من الانتهاء", "Quase pronto", "Почти готово", "Gleich fertig", "もうすぐ完了"],
    ["Part {n} / {m}", "第 {n} 部分 / {m}", "भाग {n} / {m}", "Parte {n} / {m}", "Partie {n} / {m}", "الجزء {n} / {m}", "Parte {n} / {m}", "Часть {n} / {m}", "Teil {n} / {m}", "パート {n} / {m}"],
    ["Searching for a solution", "正在寻找解法", "हल खोजा जा रहा है", "Buscando una solución", "Recherche d'une solution", "جارٍ البحث عن حل", "Procurando uma solução", "Поиск решения", "Lösung wird gesucht", "解法を探しています"],
    ["Already solved. Nothing to do.", "已经还原，无需操作。", "पहले से हल है। कुछ करने की ज़रूरत नहीं।", "Ya resuelto. No hay nada que hacer.", "Déjà résolu. Rien à faire.", "محلول بالفعل. لا شيء لفعله.", "Já resolvido. Nada a fazer.", "Уже собрано. Делать нечего.", "Bereits gelöst. Nichts zu tun.", "すでに揃っています。操作は不要です。"],
    ["Algorithm, e.g. F R2 U'", "公式，例如 F R2 U'", "एल्गोरिद्म, जैसे F R2 U'", "Algoritmo, p. ej. F R2 U'", "Algorithme, ex. F R2 U'", "خوارزمية، مثل F R2 U'", "Algoritmo, ex. F R2 U'", "Алгоритм, например F R2 U'", "Algorithmus, z. B. F R2 U'", "手順の例: F R2 U'"],
    ["Algorithm, e.g. F Rw2 U'", "公式，例如 F Rw2 U'", "एल्गोरिद्म, जैसे F Rw2 U'", "Algoritmo, p. ej. F Rw2 U'", "Algorithme, ex. F Rw2 U'", "خوارزمية، مثل F Rw2 U'", "Algoritmo, ex. F Rw2 U'", "Алгоритм, например F Rw2 U'", "Algorithmus, z. B. F Rw2 U'", "手順の例: F Rw2 U'"],
    ["Your scramble, e.g. F R2 U'", "你的打乱，例如 F R2 U'", "आपका मिश्रण, जैसे F R2 U'", "Tu mezcla, p. ej. F R2 U'", "Votre mélange, ex. F R2 U'", "خلطك، مثل F R2 U'", "Seu embaralhamento, ex. F R2 U'", "Своя перемешка, например F R2 U'", "Ihre Mischung, z. B. F R2 U'", "自分のスクランブル 例: F R2 U'"],
    ["Instant moves", "即时转动", "तुरंत चाल", "Movimientos instantáneos", "Mouvements instantanés", "حركات فورية", "Movimentos instantâneos", "Мгновенные ходы", "Sofortige Züge", "即時回転"],
    ["Turn speed", "转动速度", "घुमाव की गति", "Velocidad de giro", "Vitesse de rotation", "سرعة الدوران", "Velocidade de giro", "Скорость поворота", "Drehgeschwindigkeit", "回転速度"],
    ["Moves", "步数", "चालें", "Movimientos", "Mouvements", "الحركات", "Movimentos", "Ходы", "Züge", "手数"],
    ["Moves made", "已走步数", "की गई चालें", "Movimientos hechos", "Mouvements faits", "الحركات المنفذة", "Movimentos feitos", "Сделано ходов", "Gemachte Züge", "実行した手数"],
    ["Average per move", "每步平均", "प्रति चाल औसत", "Promedio por movimiento", "Moyenne par mouvement", "المتوسط لكل حركة", "Média por movimento", "В среднем на ход", "Durchschnitt pro Zug", "1手あたりの平均"],
    ["Left to do", "还需完成", "बाकी काम", "Falta por hacer", "Reste à faire", "المتبقي", "Falta fazer", "Осталось сделать", "Noch zu tun", "残りの作業"],
    ["No moves yet", "还没有步骤", "अभी कोई चाल नहीं", "Aún no hay movimientos", "Pas encore de mouvements", "لا حركات بعد", "Ainda sem movimentos", "Ходов пока нет", "Noch keine Züge", "まだ手がありません"],
    ["none", "无", "कोई नहीं", "ninguno", "aucun", "لا شيء", "nenhum", "нет", "keine", "なし"],
    ["Base colour", "底层颜色", "आधार रंग", "Color base", "Couleur de base", "لون القاعدة", "Cor da base", "Цвет первого слоя", "Grundfarbe", "底面の色"],
    ["First layer cross", "第一层十字", "पहली परत क्रॉस", "Cruz de la primera capa", "Croix de la première couche", "صليب الطبقة الأولى", "Cruz da primeira camada", "Крест первого слоя", "Kreuz der ersten Ebene", "1層目のクロス"],
    ["First layer corners", "第一层角块", "पहली परत के कोने", "Esquinas de la primera capa", "Coins de la première couche", "زوايا الطبقة الأولى", "Cantos da primeira camada", "Углы первого слоя", "Ecken der ersten Ebene", "1層目のコーナー"],
    ["Middle layer edges", "中层棱块", "बीच की परत के किनारे", "Aristas de la capa media", "Arêtes de la couche du milieu", "حواف الطبقة الوسطى", "Arestas da camada do meio", "Рёбра среднего слоя", "Kanten der mittleren Ebene", "2層目のエッジ"],
    ["Last layer cross", "顶层十字", "आखिरी परत क्रॉस", "Cruz de la última capa", "Croix de la dernière couche", "صليب الطبقة الأخيرة", "Cruz da última camada", "Крест последнего слоя", "Kreuz der letzten Ebene", "最終層のクロス"],
    ["Last layer corners placed", "顶层角块位置", "आखिरी परत के कोने सही जगह", "Esquinas de la última capa colocadas", "Coins de la dernière couche placés", "زوايا الطبقة الأخيرة في مكانها", "Cantos da última camada posicionados", "Углы последнего слоя на местах", "Ecken der letzten Ebene platziert", "最終層のコーナー位置"],
    ["Last layer corners turned", "顶层角块朝向", "आखिरी परत के कोने घुमाए", "Esquinas de la última capa orientadas", "Coins de la dernière couche orientés", "زوايا الطبقة الأخيرة مدارة", "Cantos da última camada orientados", "Углы последнего слоя довёрнуты", "Ecken der letzten Ebene gedreht", "最終層のコーナー向き"],
    ["Last layer edges placed", "顶层棱块位置", "आखिरी परत के किनारे सही जगह", "Aristas de la última capa colocadas", "Arêtes de la dernière couche placées", "حواف الطبقة الأخيرة في مكانها", "Arestas da última camada posicionadas", "Рёбра последнего слоя на местах", "Kanten der letzten Ebene platziert", "最終層のエッジ位置"],
    ["Centres done", "中心块完成", "केंद्र पूरे", "Centros hechos", "Centres terminés", "المراكز المكتملة", "Centros prontos", "Центры собраны", "Zentren fertig", "センター完成"],
    ["Edges paired", "棱块配对", "जोड़े गए किनारे", "Aristas emparejadas", "Arêtes appariées", "حواف مقترنة", "Arestas pareadas", "Рёбра спарены", "Kanten gepaart", "ペア済みエッジ"],
    ["First layer face", "第一层面", "पहली परत की सतह", "Cara de la primera capa", "Face de la première couche", "وجه الطبقة الأولى", "Face da primeira camada", "Грань первого слоя", "Fläche der ersten Ebene", "1層目の面"],
    ["Last layer face", "顶层面", "आखिरी परत की सतह", "Cara de la última capa", "Face de la dernière couche", "وجه الطبقة الأخيرة", "Face da última camada", "Грань последнего слоя", "Fläche der letzten Ebene", "最終層の面"],
    ["Solving. This can take a few seconds.", "正在求解,可能需要几秒钟。", "हल किया जा रहा है। इसमें कुछ सेकंड लग सकते हैं।", "Resolviendo. Puede tardar unos segundos.", "Résolution en cours. Cela peut prendre quelques secondes.", "جارٍ الحل. قد يستغرق ذلك بضع ثوانٍ.", "Resolvendo. Isso pode levar alguns segundos.", "Идёт сборка. Это может занять несколько секунд.", "Wird gelöst. Das kann einige Sekunden dauern.", "解いています。数秒かかる場合があります。"],
    ["Image", "图片", "चित्र", "Imagen", "Image", "صورة", "Imagem", "Картинка", "Bild", "画像"],
    ["Layer", "单层", "परत", "Capa", "Couche", "طبقة", "Camada", "Слой", "Ebene", "層"],
    ["Wide", "宽转", "चौड़ा", "Ancho", "Large", "عريض", "Largo", "Широкий", "Breit", "ワイド"],
    ["Solving. This can take up to a minute.", "正在求解,最多可能需要一分钟。", "हल किया जा रहा है। इसमें एक मिनट तक लग सकता है।", "Resolviendo. Puede tardar hasta un minuto.", "Résolution en cours. Cela peut prendre jusqu'à une minute.", "جارٍ الحل. قد يستغرق ذلك حتى دقيقة.", "Resolvendo. Isso pode levar até um minuto.", "Идёт сборка. Это может занять до минуты.", "Wird gelöst. Das kann bis zu einer Minute dauern.", "解いています。最大1分ほどかかる場合があります。"],
    ["Faces done", "已完成的面", "पूरे हुए फलक", "Caras terminadas", "Faces terminées", "الأوجه المكتملة", "Faces prontas", "Собрано граней", "Fertige Seiten", "揃った面"],
    ["Back right", "右后", "पीछे दाएँ", "Atrás derecha", "Arrière droite", "الخلف الأيمن", "Trás direita", "Задняя правая", "Hinten rechts", "右奥"],
    ["Back left", "左后", "पीछे बाएँ", "Atrás izquierda", "Arrière gauche", "الخلف الأيسر", "Trás esquerda", "Задняя левая", "Hinten links", "左奥"],
    ["Moves to finish", "剩余步数", "पूरा करने की चालें", "Movimientos restantes", "Mouvements restants", "الحركات المتبقية", "Movimentos restantes", "Ходов до сборки", "Züge bis zum Ziel", "完成までの手数"],
    ["White", "白", "सफ़ेद", "Blanco", "Blanc", "أبيض", "Branco", "Белый", "Weiß", "白"],
    ["Red", "红", "लाल", "Rojo", "Rouge", "أحمر", "Vermelho", "Красный", "Rot", "赤"],
    ["Green", "绿", "हरा", "Verde", "Vert", "أخضر", "Verde", "Зелёный", "Grün", "緑"],
    ["Yellow", "黄", "पीला", "Amarillo", "Jaune", "أصفر", "Amarelo", "Жёлтый", "Gelb", "黄"],
    ["Orange", "橙", "नारंगी", "Naranja", "Orange", "برتقالي", "Laranja", "Оранжевый", "Orange", "オレンジ"],
    ["Blue", "蓝", "नीला", "Azul", "Bleu", "أزرق", "Azul", "Синий", "Blau", "青"],
    ["Top", "上", "ऊपर", "Arriba", "Haut", "أعلى", "Topo", "Верх", "Oben", "上"],
    ["Right", "右", "दाएँ", "Derecha", "Droite", "يمين", "Direita", "Право", "Rechts", "右"],
    ["Front", "前", "सामने", "Frente", "Avant", "أمام", "Frente", "Перёд", "Vorne", "前"],
    ["Bottom", "下", "नीचे", "Abajo", "Bas", "أسفل", "Base", "Низ", "Unten", "下"],
    ["Left", "左", "बाएँ", "Izquierda", "Gauche", "يسار", "Esquerda", "Лево", "Links", "左"],
    ["Back", "后", "पीछे", "Atrás", "Arrière", "خلف", "Trás", "Зад", "Hinten", "後"],
    ["Cube faces", "魔方各面", "क्यूब की सतहें", "Caras del cubo", "Faces du cube", "أوجه المكعب", "Faces do cubo", "Грани кубика", "Würfelseiten", "キューブの面"],
    ["Pyraminx faces", "金字塔各面", "पिरामिंक्स की सतहें", "Caras del Pyraminx", "Faces du Pyraminx", "أوجه البيرامينكس", "Faces do Pyraminx", "Грани Пираминкса", "Pyraminx-Seiten", "ピラミンクスの面"],
    ["Skewb faces", "斜转各面", "स्क्यूब की सतहें", "Caras del Skewb", "Faces du Skewb", "أوجه السكيوب", "Faces do Skewb", "Грани Скьюба", "Skewb-Seiten", "スキューブの面"],
    ["Reset colours", "重置颜色", "रंग रीसेट करें", "Restablecer colores", "Réinitialiser les couleurs", "إعادة ضبط الألوان", "Redefinir cores", "Сбросить цвета", "Farben zurücksetzen", "色をリセット"],
    ["Cube colour", "魔方颜色", "क्यूब का रंग", "Color del cubo", "Couleur du cube", "لون المكعب", "Cor do cubo", "Цвет кубика", "Würfelfarbe", "キューブの色"],
    ["Custom colour", "自定义颜色", "कस्टम रंग", "Color personalizado", "Couleur personnalisée", "لون مخصص", "Cor personalizada", "Свой цвет", "Eigene Farbe", "カスタムカラー"],
    ["Settings", "设置", "सेटिंग्स", "Ajustes", "Paramètres", "الإعدادات", "Configurações", "Настройки", "Einstellungen", "設定"],
    ["Docs", "文档", "दस्तावेज़", "Documentos", "Documentation", "التوثيق", "Documentação", "Документация", "Dokumentation", "ドキュメント"],
    ["Apply", "应用", "लागू करें", "Aplicar", "Appliquer", "تطبيق", "Aplicar", "Применить", "Übernehmen", "適用"],
    ["Discard changes", "放弃更改", "बदलाव छोड़ें", "Descartar cambios", "Annuler les modifications", "تجاهل التغييرات", "Descartar alterações", "Отменить изменения", "Änderungen verwerfen", "変更を破棄"],
    ["Reset all settings", "重置所有设置", "सभी सेटिंग्स रीसेट करें", "Restablecer todos los ajustes", "Réinitialiser tous les paramètres", "إعادة ضبط كل الإعدادات", "Redefinir todas as configurações", "Сбросить все настройки", "Alle Einstellungen zurücksetzen", "すべての設定をリセット"],
    ["Save changes automatically when leaving the page", "离开页面时自动保存更改", "पेज छोड़ते समय बदलाव अपने आप सहेजें", "Guardar los cambios al salir de la página", "Enregistrer automatiquement en quittant la page", "حفظ التغييرات تلقائيًا عند مغادرة الصفحة", "Salvar as alterações ao sair da página", "Сохранять изменения при выходе со страницы", "Änderungen beim Verlassen automatisch speichern", "ページを離れるとき自動で保存"],
    ["Unsaved changes", "未保存的更改", "बिना सहेजे बदलाव", "Cambios sin guardar", "Modifications non enregistrées", "تغييرات غير محفوظة", "Alterações não salvas", "Несохранённые изменения", "Nicht gespeicherte Änderungen", "未保存の変更"],
    ["If you leave now, your changes will not be saved.", "现在离开，更改将不会保存。", "अभी छोड़ने पर आपके बदलाव सहेजे नहीं जाएँगे।", "Si sales ahora, los cambios no se guardarán.", "Si vous quittez maintenant, vos modifications ne seront pas enregistrées.", "إذا غادرت الآن فلن يتم حفظ تغييراتك.", "Se sair agora, suas alterações não serão salvas.", "Если выйти сейчас, изменения не сохранятся.", "Wenn Sie jetzt gehen, werden die Änderungen nicht gespeichert.", "今離れると変更は保存されません。"],
    ["Stay", "留下", "रुकें", "Quedarse", "Rester", "البقاء", "Ficar", "Остаться", "Bleiben", "とどまる"],
    ["Leave", "离开", "छोड़ें", "Salir", "Quitter", "مغادرة", "Sair", "Выйти", "Verlassen", "離れる"],
    ["Apply and leave", "应用并离开", "लागू करके छोड़ें", "Aplicar y salir", "Appliquer et quitter", "تطبيق ثم مغادرة", "Aplicar e sair", "Применить и выйти", "Übernehmen und gehen", "適用して離れる"],
    ["Saved", "已保存", "सहेजा गया", "Guardado", "Enregistré", "تم الحفظ", "Salvo", "Сохранено", "Gespeichert", "保存しました"],
    ["General", "常规", "सामान्य", "General", "Général", "عام", "Geral", "Основные", "Allgemein", "一般"],
    ["Appearance", "外观", "रूप", "Apariencia", "Apparence", "المظهر", "Aparência", "Внешний вид", "Aussehen", "外観"],
    ["Interface", "界面", "इंटरफ़ेस", "Interfaz", "Interface", "الواجهة", "Interface", "Интерфейс", "Oberfläche", "インターフェース"],
    ["Extra puzzles", "更多魔方", "अतिरिक्त पज़ल", "Puzles extra", "Puzzles supplémentaires", "ألغاز إضافية", "Quebra-cabeças extras", "Дополнительные головоломки", "Zusätzliche Puzzles", "追加パズル"],
    ["Puzzle colours", "魔方颜色", "पज़ल के रंग", "Colores de los puzles", "Couleurs des puzzles", "ألوان الألغاز", "Cores dos quebra-cabeças", "Цвета головоломок", "Puzzle-Farben", "パズルの色"],
    ["Rem-Level", "Rem-Level", "Rem-Level", "Rem-Level", "Rem-Level", "Rem-Level", "Rem-Level", "Rem-Level", "Rem-Level", "Rem-Level"],
    ["Data", "数据", "डेटा", "Datos", "Données", "البيانات", "Dados", "Данные", "Daten", "データ"],
    ["Language", "语言", "भाषा", "Idioma", "Langue", "اللغة", "Idioma", "Язык", "Sprache", "言語"],
    ["Theme", "主题", "थीम", "Tema", "Thème", "السمة", "Tema", "Тема", "Design", "テーマ"],
    ["Light", "浅色", "लाइट", "Claro", "Clair", "فاتح", "Claro", "Светлая", "Hell", "ライト"],
    ["Dark", "深色", "डार्क", "Oscuro", "Sombre", "داكن", "Escuro", "Тёмная", "Dunkel", "ダーク"],
    ["System", "跟随系统", "सिस्टम", "Sistema", "Système", "النظام", "Sistema", "Как в системе", "System", "システム"],
    ["Default", "默认", "डिफ़ॉल्ट", "Predeterminado", "Par défaut", "افتراضي", "Padrão", "По умолчанию", "Standard", "標準"],
    ["Theme switch", "主题开关", "थीम स्विच", "Interruptor de tema", "Bouton de thème", "مفتاح السمة", "Botão de tema", "Переключатель темы", "Design-Schalter", "テーマ切り替え"],
    ["Accent colour button", "强调色按钮", "एक्सेंट रंग बटन", "Botón de color de acento", "Bouton de couleur d'accent", "زر لون التمييز", "Botão de cor de destaque", "Кнопка акцентного цвета", "Akzentfarben-Knopf", "アクセントカラーボタン"],
    ["Timer section", "计时器区域", "टाइमर अनुभाग", "Sección del cronómetro", "Section du chronomètre", "قسم المؤقت", "Seção do cronômetro", "Раздел таймера", "Stoppuhr-Bereich", "タイマー欄"],
    ["Switch off to remove an element from the site.", "关闭后将从网站中移除该元素。", "बंद करने पर यह तत्व साइट से हट जाएगा।", "Desactiva para quitar un elemento del sitio.", "Désactivez pour retirer un élément du site.", "أوقف التشغيل لإزالة العنصر من الموقع.", "Desative para remover um elemento do site.", "Выключите, чтобы убрать элемент с сайта.", "Ausschalten, um ein Element zu entfernen.", "オフにするとサイトから表示が消えます。"],
    ["Instant moves by default", "默认即时转动", "डिफ़ॉल्ट रूप से तुरंत चाल", "Movimientos instantáneos por defecto", "Mouvements instantanés par défaut", "حركات فورية افتراضيًا", "Movimentos instantâneos por padrão", "Мгновенные ходы по умолчанию", "Sofortige Züge standardmäßig", "標準で即時回転"],
    ["Delete all timer records", "删除所有计时记录", "सभी टाइमर रिकॉर्ड हटाएँ", "Borrar todos los registros", "Supprimer tous les records", "حذف كل سجلات المؤقت", "Apagar todos os registros", "Удалить все рекорды таймера", "Alle Rekorde löschen", "すべてのタイマー記録を削除"],
    ["Delete", "删除", "हटाएँ", "Borrar", "Supprimer", "حذف", "Apagar", "Удалить", "Löschen", "削除"],
    ["Show on the site", "在网站中显示", "साइट पर दिखाएँ", "Mostrar en el sitio", "Afficher sur le site", "إظهار في الموقع", "Mostrar no site", "Показывать на сайте", "Auf der Seite zeigen", "サイトに表示"],
    ["Pick a colour", "选择颜色", "रंग चुनें", "Elige un color", "Choisissez une couleur", "اختر لونًا", "Escolha uma cor", "Выберите цвет", "Farbe wählen", "色を選ぶ"],
    ["Documentation", "文档", "दस्तावेज़ीकरण", "Documentación", "Documentation", "التوثيق", "Documentação", "Документация", "Dokumentation", "ドキュメント"],
    ["{n} moves", "{n} 步", "{n} चालें", "{n} movimientos", "{n} mouvements", "{n} حركات", "{n} movimentos", "{n} ходов", "{n} Züge", "{n}手"],
    ["Solution: {n} moves", "解法：{n} 步", "हल: {n} चालें", "Solución: {n} movimientos", "Solution : {n} mouvements", "الحل: {n} حركات", "Solução: {n} movimentos", "Решение: {n} ходов", "Lösung: {n} Züge", "解法: {n}手"],
    ["Scramble length", "打乱步数", "मिश्रण की लंबाई", "Longitud de mezcla", "Longueur du mélange", "طول الخلط", "Tamanho da mistura", "Длина перемешивания", "Länge der Mischung", "スクランブルの長さ"],
    ["Scramble: {n} moves", "打乱：{n} 步", "मिश्रण: {n} चालें", "Mezcla: {n} movimientos", "Mélange : {n} mouvements", "الخلط: {n} حركات", "Mistura: {n} movimentos", "Перемешивание: {n} ходов", "Mischung: {n} Züge", "スクランブル: {n}手"],
    ["Solution: {n} moves (your moves undone)", "解法：{n} 步（撤销你的步骤）", "हल: {n} चालें (आपकी चालें वापस)", "Solución: {n} movimientos (deshaciendo los tuyos)", "Solution : {n} mouvements (vos mouvements annulés)", "الحل: {n} حركات (عكس حركاتك)", "Solução: {n} movimentos (desfazendo os seus)", "Решение: {n} ходов (ваши ходы отменены)", "Lösung: {n} Züge (Ihre Züge rückgängig)", "解法: {n}手（あなたの手を戻す）"],
    ["Level {n}", "第 {n} 关", "स्तर {n}", "Nivel {n}", "Niveau {n}", "المستوى {n}", "Nível {n}", "Уровень {n}", "Level {n}", "レベル{n}"],
    ["Best: {n}", "最佳：{n}", "सर्वश्रेष्ठ: {n}", "Mejor: {n}", "Meilleur : {n}", "الأفضل: {n}", "Melhor: {n}", "Лучший: {n}", "Beste: {n}", "ベスト: {n}"],
    ["adj:Top", "上", "ऊपरी", "Superior", "Supérieure", "العلوية", "Superior", "Верхний", "Obere", "上"],
    ["adjp:Top", "上", "ऊपरी", "Superiores", "Supérieures", "العلويتان", "Superiores", "Верхние", "Obere", "上"],
    ["ladj:top", "上", "ऊपरी", "superior", "supérieure", "العلوية", "superior", "верхний", "obere", "上"],
    ["adj:Bottom", "下", "निचली", "Inferior", "Inférieure", "السفلية", "Inferior", "Нижний", "Untere", "下"],
    ["adjp:Bottom", "下", "निचली", "Inferiores", "Inférieures", "السفليتان", "Inferiores", "Нижние", "Untere", "下"],
    ["ladj:bottom", "下", "निचली", "inferior", "inférieure", "السفلية", "inferior", "нижний", "untere", "下"],
    ["adj:Left", "左", "बाईं", "Izquierda", "Gauche", "اليسرى", "Esquerda", "Левый", "Linke", "左"],
    ["adjp:Left", "左", "बाईं", "Izquierdas", "Gauches", "اليسريان", "Esquerdas", "Левые", "Linke", "左"],
    ["ladj:left", "左", "बाईं", "izquierda", "gauche", "اليسرى", "esquerda", "левый", "linke", "左"],
    ["adj:Right", "右", "दाईं", "Derecha", "Droite", "اليمنى", "Direita", "Правый", "Rechte", "右"],
    ["adjp:Right", "右", "दाईं", "Derechas", "Droites", "اليمنيان", "Direitas", "Правые", "Rechte", "右"],
    ["ladj:right", "右", "दाईं", "derecha", "droite", "اليمنى", "direita", "правый", "rechte", "右"],
    ["adj:Front", "前", "सामने की", "Frontal", "Avant", "الأمامية", "Frontal", "Передний", "Vordere", "手前"],
    ["adjp:Front", "前", "सामने की", "Frontales", "Avant", "الأماميتان", "Frontais", "Передние", "Vordere", "手前"],
    ["ladj:front", "前", "सामने की", "frontal", "avant", "الأمامية", "frontal", "передний", "vordere", "手前"],
    ["adj:Back", "后", "पीछे की", "Trasera", "Arrière", "الخلفية", "Traseira", "Задний", "Hintere", "奥"],
    ["adjp:Back", "后", "पीछे की", "Traseras", "Arrière", "الخلفيتان", "Traseiras", "Задние", "Hintere", "奥"],
    ["ladj:back", "后", "पीछे की", "trasera", "arrière", "الخلفية", "traseira", "задний", "hintere", "奥"],
    ["adj:Middle", "中", "बीच की", "Central", "Centrale", "الوسطى", "Central", "Средний", "Mittlere", "中央"],
    ["adjp:Middle", "中", "बीच की", "Centrales", "Centrales", "الوسطيان", "Centrais", "Средние", "Mittlere", "中央"],
    ["ladj:middle", "中", "बीच की", "central", "centrale", "الوسطى", "central", "средний", "mittlere", "中央"],
    ["{1} layer: {2}", "{1}层: {2}", "{1} परत: {2}", "Capa {1}: {2}", "Couche {1} : {2}", "الطبقة {1}: {2}", "Camada {1}: {2}", "{1} слой: {2}", "{1} Schicht: {2}", "{1}の層: {2}"],
    ["{1} two layers: {2}", "{1}两层: {2}", "{1} दो परतें: {2}", "Dos capas {1}: {2}", "Deux couches {1} : {2}", "الطبقتان {1}: {2}", "Duas camadas {1}: {2}", "{1} два слоя: {2}", "{1} zwei Schichten: {2}", "{1}の2層: {2}"],
    ["{1} {2} layers: {3}", "{1}{2}层: {3}", "{1} {2} परतें: {3}", "{2} capas {1}: {3}", "{2} couches {1} : {3}", "{2} طبقات: {3}", "{2} camadas {1}: {3}", "{1} слои ({2}): {3}", "{1} {2} Schichten: {3}", "{1}の{2}層: {3}"],
    ["{1} layer {2}: {3}", "{1}第{2}层: {3}", "{1} परत {2}: {3}", "Capa {2} {1}: {3}", "Couche {2} {1} : {3}", "الطبقة {2} {1}: {3}", "Camada {2} {1}: {3}", "{1} слой {2}: {3}", "{1} Schicht {2}: {3}", "{1}の{2}層目: {3}"],
    ["half turn", "半圈", "आधा चक्कर", "media vuelta", "demi-tour", "نصف دورة", "meia volta", "пол-оборота", "halbe Drehung", "半回転"],
    ["front edge goes left", "前边向左", "सामने का किनारा बाईं ओर जाता है", "la arista frontal va a la izquierda", "l'arête avant va à gauche", "الحافة الأمامية تتجه لليسار", "a aresta frontal vai para a esquerda", "передний край идёт влево", "die vordere Kante geht nach links", "手前の辺が左へ動く"],
    ["front edge goes right", "前边向右", "सामने का किनारा दाईं ओर जाता है", "la arista frontal va a la derecha", "l'arête avant va à droite", "الحافة الأمامية تتجه لليمين", "a aresta frontal vai para a direita", "передний край идёт вправо", "die vordere Kante geht nach rechts", "手前の辺が右へ動く"],
    ["front edge goes down", "前边向下", "सामने का किनारा नीचे जाता है", "la arista frontal baja", "l'arête avant descend", "الحافة الأمامية تنزل", "a aresta frontal desce", "передний край идёт вниз", "die vordere Kante geht nach unten", "手前の辺が下へ動く"],
    ["front edge goes up", "前边向上", "सामने का किनारा ऊपर जाता है", "la arista frontal sube", "l'arête avant monte", "الحافة الأمامية تصعد", "a aresta frontal sobe", "передний край идёт вверх", "die vordere Kante geht nach oben", "手前の辺が上へ動く"],
    ["clockwise as you look at it", "面向它时顺时针", "उसे देखने पर दक्षिणावर्त", "en sentido horario al mirarla", "dans le sens horaire en la regardant", "باتجاه عقارب الساعة عند النظر إليها", "no sentido horário olhando para ela", "по часовой стрелке, если смотреть на неё", "im Uhrzeigersinn, wenn man darauf schaut", "正面から見て時計回り"],
    ["counterclockwise as you look at it", "面向它时逆时针", "उसे देखने पर वामावर्त", "en sentido antihorario al mirarla", "dans le sens antihoraire en la regardant", "عكس عقارب الساعة عند النظر إليها", "no sentido anti-horário olhando para ela", "против часовой стрелки, если смотреть на неё", "gegen den Uhrzeigersinn, wenn man darauf schaut", "正面から見て反時計回り"],
    ["top edge goes left, counterclockwise as seen from the front", "上边向左，从前面看为逆时针", "ऊपरी किनारा बाईं ओर जाता है, सामने से देखने पर वामावर्त", "la arista superior va a la izquierda, antihorario visto de frente", "l'arête du haut va à gauche, sens antihoraire vu de face", "الحافة العلوية تتجه لليسار، عكس عقارب الساعة عند النظر من الأمام", "a aresta superior vai para a esquerda, anti-horário visto de frente", "верхний край идёт влево, против часовой стрелки, если смотреть спереди", "die obere Kante geht nach links, gegen den Uhrzeigersinn von vorn gesehen", "上の辺が左へ動く、正面から見て反時計回り"],
    ["top edge goes right, clockwise as seen from the front", "上边向右，从前面看为顺时针", "ऊपरी किनारा दाईं ओर जाता है, सामने से देखने पर दक्षिणावर्त", "la arista superior va a la derecha, horario visto de frente", "l'arête du haut va à droite, sens horaire vu de face", "الحافة العلوية تتجه لليمين، باتجاه عقارب الساعة عند النظر من الأمام", "a aresta superior vai para a direita, horário visto de frente", "верхний край идёт вправо, по часовой стрелке, если смотреть спереди", "die obere Kante geht nach rechts, im Uhrzeigersinn von vorn gesehen", "上の辺が右へ動く、正面から見て時計回り"],
    ["clockwise", "顺时针", "दक्षिणावर्त", "horario", "horaire", "مع عقارب الساعة", "horário", "по часовой", "im Uhrzeigersinn", "時計回り"],
    ["counter", "逆时针", "वामावर्त", "antihorario", "antihoraire", "عكس عقارب الساعة", "anti-horário", "против часовой", "gegen den Uhrzeigersinn", "反時計回り"],
    ["tip", "尖端", "नोक", "punta", "pointe", "الطرف", "ponta", "вершина", "Spitze", "先端"],
    ["up", "上", "ऊपर", "arriba", "haut", "أعلى", "cima", "верх", "oben", "上"],
    ["down", "下", "नीचे", "abajo", "bas", "أسفل", "baixo", "низ", "unten", "下"],
    ["left", "左", "बाएँ", "izquierda", "gauche", "يسار", "esquerda", "лево", "links", "左"],
    ["right", "右", "दाएँ", "derecha", "droite", "يمين", "direita", "право", "rechts", "右"],
    ["front", "前", "सामने", "frente", "avant", "أمام", "frente", "перёд", "vorne", "前"],
    ["back", "后", "पीछे", "atrás", "arrière", "خلف", "trás", "зад", "hinten", "後"],
    ["middle", "中", "बीच", "medio", "milieu", "وسط", "meio", "середина", "Mitte", "中央"],
    ["dir:clockwise", "顺时针转动", "दक्षिणावर्त", "en sentido horario", "dans le sens horaire", "باتجاه عقارب الساعة", "no sentido horário", "по часовой стрелке", "im Uhrzeigersinn", "時計回りに回す"],
    ["dir:counterclockwise", "逆时针转动", "वामावर्त", "en sentido antihorario", "dans le sens antihoraire", "عكس اتجاه عقارب الساعة", "no sentido anti-horário", "против часовой стрелки", "gegen den Uhrzeigersinn", "反時計回りに回す"],
    ["dir:half a turn", "转动半圈", "आधा चक्कर", "media vuelta", "d'un demi-tour", "نصف دورة", "meia volta", "на пол-оборота", "um eine halbe Drehung", "半回転させる"],
    ["mv:left", "向左", "बाएँ", "a la izquierda", "vers la gauche", "لليسار", "para a esquerda", "влево", "nach links", "左へ"],
    ["mv:right", "向右", "दाएँ", "a la derecha", "vers la droite", "لليمين", "para a direita", "вправо", "nach rechts", "右へ"],
    ["mv:up", "向上", "ऊपर", "hacia arriba", "vers le haut", "للأعلى", "para cima", "вверх", "nach oben", "上へ"],
    ["mv:down", "向下", "नीचे", "hacia abajo", "vers le bas", "للأسفل", "para baixo", "вниз", "nach unten", "下へ"],
    ["side:front", "前", "सामने की", "frontal", "avant", "الأمامي", "frontal", "передней", "vorderen", "前"],
    ["side:back", "后", "पीछे की", "trasero", "arrière", "الخلفي", "traseiro", "задней", "hinteren", "後ろ"],
    ["ring:left", "左", "बाएँ", "izquierdo", "gauche", "اليسرى", "esquerdo", "левое", "linken", "左"],
    ["ring:right", "右", "दाएँ", "derecho", "droit", "اليمنى", "direito", "правое", "rechten", "右"],
    ["Turn the {1} layer {2}, looking at that side", "从该侧看，将{1}层{2}", "उस ओर से देखते हुए {1} परत को {2} घुमाएँ", "Gira la capa {1} {2}, mirando ese lado", "Tourne la couche {1} {2}, en regardant ce côté", "أدر الطبقة {1} {2} عند النظر إلى ذلك الجانب", "Gire a camada {1} {2}, olhando para esse lado", "Поверните {1} слой {2}, глядя на эту сторону", "Drehe die {1} Schicht {2}, von dieser Seite gesehen", "その側から見て、{1}の層を{2}"],
    ["Turn the layer at corner {1} {2}, looking at that corner", "从该角看，将角{1}处的层{2}", "उस कोने की ओर से देखते हुए कोने {1} की परत को {2} घुमाएँ", "Gira la capa de la esquina {1} {2}, mirando esa esquina", "Tourne la couche du coin {1} {2}, en regardant ce coin", "أدر الطبقة عند الزاوية {1} {2} عند النظر إلى تلك الزاوية", "Gire a camada do canto {1} {2}, olhando para esse canto", "Поверните слой у угла {1} {2}, глядя на этот угол", "Drehe die Schicht an Ecke {1} {2}, auf diese Ecke gesehen", "その角から見て、角{1}の層を{2}"],
    ["Turn the top {1} layers at corner {2} {3}, looking at that corner", "从该角看，将角{2}处的上{1}层{3}", "उस कोने की ओर से देखते हुए कोने {2} की ऊपरी {1} परतों को {3} घुमाएँ", "Gira las {1} capas superiores de la esquina {2} {3}, mirando esa esquina", "Tourne les {1} couches supérieures du coin {2} {3}, en regardant ce coin", "أدر الطبقات العلوية ({1}) عند الزاوية {2} {3} عند النظر إلى تلك الزاوية", "Gire as {1} camadas superiores do canto {2} {3}, olhando para esse canto", "Поверните верхние {1} слоя у угла {2} {3}, глядя на этот угол", "Drehe die oberen {1} Schichten an Ecke {2} {3}, auf diese Ecke gesehen", "その角から見て、角{2}の上{1}層を{3}"],
    ["Turn half of the puzzle at face {1} {2}, looking at that face", "从该面看，将面{1}处的半个魔方{2}", "उस फलक की ओर से देखते हुए फलक {1} पर पहेली के आधे हिस्से को {2} घुमाएँ", "Gira la mitad del puzle en la cara {1} {2}, mirando esa cara", "Tourne la moitié du puzzle à la face {1} {2}, en regardant cette face", "أدر نصف اللغز عند الوجه {1} {2} عند النظر إلى ذلك الوجه", "Gire metade do quebra-cabeça na face {1} {2}, olhando para essa face", "Поверните половину головоломки у грани {1} {2}, глядя на эту грань", "Drehe die Hälfte des Puzzles an Fläche {1} {2}, auf diese Fläche gesehen", "その面から見て、面{1}でパズルの半分を{2}"],
    ["Turn half of the puzzle at the corner {1} {2}, looking at that corner", "从该角看，将角{1}处的半个魔方{2}", "उस कोने की ओर से देखते हुए कोने {1} पर पहेली के आधे हिस्से को {2} घुमाएँ", "Gira la mitad del puzle en la esquina {1} {2}, mirando esa esquina", "Tourne la moitié du puzzle au coin {1} {2}, en regardant ce coin", "أدر نصف اللغز عند الزاوية {1} {2} عند النظر إلى تلك الزاوية", "Gire metade do quebra-cabeça no canto {1} {2}, olhando para esse canto", "Поверните половину головоломки у угла {1} {2}, глядя на этот угол", "Drehe die Hälfte des Puzzles an Ecke {1} {2}, auf diese Ecke gesehen", "その角から見て、角{1}でパズルの半分を{2}"],
    ["Turn half of the puzzle at the edge {1} by a half turn, looking at that edge", "从该棱看，将棱{1}处的半个魔方转动半圈", "उस किनारे की ओर से देखते हुए किनारे {1} पर पहेली के आधे हिस्से को आधा चक्कर घुमाएँ", "Gira la mitad del puzle en la arista {1} media vuelta, mirando esa arista", "Tourne la moitié du puzzle à l'arête {1} d'un demi-tour, en regardant cette arête", "أدر نصف اللغز عند الحافة {1} نصف دورة عند النظر إلى تلك الحافة", "Gire metade do quebra-cabeça na aresta {1} meia volta, olhando para essa aresta", "Поверните половину головоломки у ребра {1} на пол-оборота, глядя на это ребро", "Drehe die Hälfte des Puzzles an Kante {1} um eine halbe Drehung, auf diese Kante gesehen", "その辺から見て、辺{1}でパズルの半分を半回転させる"],
    ["Turn only the tip at corner {1} {2}, looking at that corner", "从该角看，只将角{1}的尖端{2}", "उस कोने की ओर से देखते हुए कोने {1} की नोक को ही {2} घुमाएँ", "Gira solo la punta de la esquina {1} {2}, mirando esa esquina", "Tourne seulement la pointe du coin {1} {2}, en regardant ce coin", "أدر الطرف فقط عند الزاوية {1} {2} عند النظر إلى تلك الزاوية", "Gire só a ponta do canto {1} {2}, olhando para esse canto", "Поверните только вершину у угла {1} {2}, глядя на этот угол", "Drehe nur die Spitze an Ecke {1} {2}, auf diese Ecke gesehen", "その角から見て、角{1}の先端だけを{2}"],
    ["Slide tile {1} {2} into the empty space", "将方块{1}{2}滑入空位", "टाइल {1} को {2} खाली जगह में सरकाएँ", "Desliza la ficha {1} {2} al hueco vacío", "Fais glisser la tuile {1} {2} dans l'espace vide", "حرّك البلاطة {1} {2} إلى المكان الفارغ", "Deslize a peça {1} {2} para o espaço vazio", "Сдвиньте плитку {1} {2} на пустое место", "Schiebe Kachel {1} {2} auf das leere Feld", "タイル{1}を{2}空きマスへ動かす"],
    ["Turn the {1} ring one step {2}", "将{1}环{2}一格", "{1} रिंग को एक कदम {2} घुमाएँ", "Gira el anillo {1} un paso {2}", "Tourne l'anneau {1} d'un cran {2}", "أدر الحلقة {1} خطوة واحدة {2}", "Gire o anel {1} um passo {2}", "Поверните {1} кольцо на один шаг {2}", "Drehe den {1} Ring um einen Schritt {2}", "{1}のリングを1つ分{2}"],
    ["On the {1} side keep pins {2} up, turn the {3} wheel {4} by {5}", "在{1}面保持销钉{2}向上，将{3}轮{4}{5}格", "{1} तरफ़ पिन {2} को ऊपर रखें, पहिये {3} को {4} घुमाएँ, {5} से", "En el lado {1} deja los pasadores {2} arriba, gira la rueda {3} {4}, {5} posiciones", "Côté {1} : garde les broches {2} levées, tourne la molette {3} {4} de {5}", "على الجانب {1} أبقِ الدبابيس {2} مرفوعة، أدر العجلة {3} {4} بمقدار {5}", "No lado {1} mantenha os pinos {2} levantados, gire a roda {3} {4} em {5}", "На {1} стороне оставьте штифты {2} выдвинутыми, поверните колесо {3} {4} на {5}", "Auf der {1} Seite die Stifte {2} oben lassen, das Rad {3} {4} um {5} drehen", "{1}側でピン{2}を上げたまま、{3}のホイールを{5}目盛り{4}"],
    ["{1} {2}", "{1} {2}", "{1} {2}", "{1} {2}", "{1} {2}", "{1} {2}", "{1} {2}", "{1} {2}", "{1} {2}", "{1} {2}"],
    ["wide {1}", "宽 {1}", "चौड़ा {1}", "ancho {1}", "large {1}", "عريض {1}", "largo {1}", "широкий {1}", "breit {1}", "ワイド {1}"],
    ["{1} wide {2}", "{1} 层宽 {2}", "{1} चौड़ा {2}", "{1} anchos {2}", "{1} larges {2}", "{1} عريض {2}", "{1} largos {2}", "{1} широких {2}", "{1} breit {2}", "{1} ワイド {2}"],
    ["layer {1} {2}", "第 {1} 层 {2}", "परत {1} {2}", "capa {1} {2}", "couche {1} {2}", "الطبقة {1} {2}", "camada {1} {2}", "слой {1} {2}", "Schicht {1} {2}", "{1} 層目 {2}"],
    ["Image for face {1}", "{1}面的图片", "फलक {1} की छवि", "Imagen de la cara {1}", "Image de la face {1}", "صورة الوجه {1}", "Imagem da face {1}", "Картинка для грани {1}", "Bild für Fläche {1}", "{1}面の画像"],
    ["Algorithm, e.g. {1}", "公式，例如 {1}", "एल्गोरिद्म, जैसे {1}", "Algoritmo, p. ej. {1}", "Algorithme, ex. {1}", "خوارزمية، مثل {1}", "Algoritmo, ex. {1}", "Алгоритм, например {1}", "Algorithmus, z. B. {1}", "手順の例: {1}"],
    ["Your scramble, e.g. {1}", "你的打乱，例如 {1}", "आपका मिश्रण, जैसे {1}", "Tu mezcla, p. ej. {1}", "Votre mélange, ex. {1}", "خلطك، مثل {1}", "Seu embaralhamento, ex. {1}", "Своя перемешка, например {1}", "Ihre Mischung, z. B. {1}", "自分のスクランブル 例: {1}"],
    ["{n} s/move", "{n} 秒/步", "{n} से/चाल", "{n} s/mov.", "{n} s/coup", "{n} ث/حركة", "{n} s/mov.", "{n} с/ход", "{n} s/Zug", "{n} 秒/手"],
    ["Scroll left", "向左滚动", "बाएँ स्क्रोल करें", "Desplazar a la izquierda", "Défiler à gauche", "تمرير لليسار", "Rolar para a esquerda", "Прокрутить влево", "Nach links scrollen", "左へスクロール"],
    ["Scroll right", "向右滚动", "दाएँ स्क्रोल करें", "Desplazar a la derecha", "Défiler à droite", "تمرير لليمين", "Rolar para a direita", "Прокрутить вправо", "Nach rechts scrollen", "右へスクロール"],
    ["Theme: light or dark", "主题：浅色或深色", "थीम: हल्की या गहरी", "Tema: claro u oscuro", "Thème : clair ou sombre", "المظهر: فاتح أو داكن", "Tema: claro ou escuro", "Тема: светлая или тёмная", "Design: hell oder dunkel", "テーマ：ライトまたはダーク"],
    ["Start or stop the timer", "开始或停止计时", "टाइमर शुरू या बंद करें", "Iniciar o detener el cronómetro", "Démarrer ou arrêter le chrono", "تشغيل المؤقت أو إيقافه", "Iniciar ou parar o cronômetro", "Запустить или остановить таймер", "Timer starten oder stoppen", "タイマーを開始または停止"],
    ["To start", "回到开头", "शुरुआत पर", "Al inicio", "Au début", "إلى البداية", "Ao início", "В начало", "Zum Anfang", "最初へ"],
    ["Black", "黑色", "काला", "Negro", "Noir", "أسود", "Preto", "Чёрный", "Schwarz", "黒"],
    ["Gold", "金色", "सुनहरा", "Oro", "Or", "ذهبي", "Dourado", "Золотой", "Gold", "金"],
    ["Silver", "银色", "चांदी", "Plata", "Argent", "فضي", "Prata", "Серебряный", "Silber", "銀"],
    ["Rose", "玫瑰色", "गुलाबी", "Rosa", "Rose", "وردي", "Rosa", "Розовый", "Rosa", "ローズ"],
    ["Inventor", "发明者", "आविष्कारक", "Inventor", "Inventeur", "المخترع", "Inventor", "Изобретатель", "Erfinder", "考案者"],
    ["Year", "年份", "वर्ष", "Año", "Année", "السنة", "Ano", "Год", "Jahr", "年"],
    ["Positions", "状态数", "स्थितियाँ", "Posiciones", "Positions", "الأوضاع", "Posições", "Позиции", "Stellungen", "状態数"],
    ["God's number", "上帝之数", "गॉड्स नंबर", "Número de Dios", "Nombre de Dieu", "رقم الله", "Número de Deus", "Число Бога", "Gottes Zahl", "神の数"],
    ["Open Rubik solver, average", "Open Rubik 解法,平均", "Open Rubik सॉल्वर, औसत", "Solucionador de Open Rubik, media", "Solveur Open Rubik, moyenne", "حل Open Rubik، المتوسط", "Resolvedor do Open Rubik, média", "Решатель Open Rubik, среднее", "Open Rubik Löser, Durchschnitt", "Open Rubik ソルバー、平均"],
    ["Official record, single", "官方纪录,单次", "आधिकारिक रिकॉर्ड, सिंगल", "Récord oficial, single", "Record officiel, single", "الرقم القياسي الرسمي، فردي", "Recorde oficial, single", "Официальный рекорд, сингл", "Offizieller Rekord, Single", "公式記録、シングル"],
    ["Official record, average", "官方纪录,平均", "आधिकारिक रिकॉर्ड, औसत", "Récord oficial, media", "Record officiel, moyenne", "الرقم القياسي الرسمي، المتوسط", "Recorde oficial, média", "Официальный рекорд, среднее", "Offizieller Rekord, Durchschnitt", "公式記録、平均"],
    ["Unofficial record, single", "非官方纪录,单次", "अनौपचारिक रिकॉर्ड, सिंगल", "Récord no oficial, single", "Record non officiel, single", "رقم قياسي غير رسمي، فردي", "Recorde não oficial, single", "Неофициальный рекорд, сингл", "Inoffizieller Rekord, Single", "非公式記録、シングル"],
    ["Official records as of 19 December 2026", "官方纪录截至 2026 年 12 月 19 日", "आधिकारिक रिकॉर्ड 19 दिसंबर 2026 तक", "Récords oficiales a 19 de diciembre de 2026", "Records officiels au 19 décembre 2026", "الأرقام الرسمية حتى 19 ديسمبر 2026", "Recordes oficiais em 19 de dezembro de 2026", "Официальные рекорды на 19 декабря 2026", "Offizielle Rekorde, Stand 19. Dezember 2026", "公式記録は2026年12月19日時点"],
    ["Unofficial records come from the Speedsolving wiki list.", "非官方纪录来自 Speedsolving 维基的列表。", "अनौपचारिक रिकॉर्ड Speedsolving विकी की सूची से लिए गए हैं।", "Los récords no oficiales provienen de la lista de la wiki de Speedsolving.", "Les records non officiels viennent de la liste du wiki Speedsolving.", "الأرقام غير الرسمية مأخوذة من قائمة ويكي Speedsolving.", "Os recordes não oficiais vêm da lista da wiki do Speedsolving.", "Неофициальные рекорды взяты из списка вики Speedsolving.", "Inoffizielle Rekorde stammen aus der Liste des Speedsolving-Wikis.", "非公式記録は Speedsolving Wiki の一覧によります。"],
    ["Choose a puzzle to read about it.", "选择一个魔方来阅读介绍。", "किसी पज़ल को चुनकर उसके बारे में पढ़ें।", "Elige un puzle para leer sobre él.", "Choisissez un puzzle pour en savoir plus.", "اختر لغزًا لتقرأ عنه.", "Escolha um quebra-cabeça para ler sobre ele.", "Выберите головоломку, чтобы почитать о ней.", "Wähle ein Puzzle, um mehr darüber zu lesen.", "パズルを選んで詳細を読みます。"],
  ];
  var MAP = {};
  ROWS.forEach(function (r) {
    MAP[r[0]] = r.slice(1);
  });
  var PATTERNS = [
    [/^(\d+) moves?$/, "{n} moves"],
    [/^Part (\d+) \/ (\d+)$/, "Part {n} / {m}"],
    [/^About (\d+) s left$/, "About {n} s left"],
    [/^Solution: (\d+) moves?$/, "Solution: {n} moves"],
    [/^Scramble: (\d+) moves?$/, "Scramble: {n} moves"],
    [/^Solution: (\d+) moves? \(your moves undone\)$/, "Solution: {n} moves (your moves undone)"],
    [/^Level (\d+)$/, "Level {n}"],
    [/^Best: (\d+)$/, "Best: {n}"],
    [/^([\d.]+) s\/move$/, "{n} s/move"],
  ];
  var LY = "(Top|Bottom|Left|Right|Front|Back|Middle)",
    DR = "(clockwise|counterclockwise)";
  var FAMS = [
    [new RegExp("^" + LY + " layer: (.+)$"), "{1} layer: {2}", ["adj:", ""]],
    [new RegExp("^" + LY + " two layers: (.+)$"), "{1} two layers: {2}", ["adjp:", ""]],
    [new RegExp("^" + LY + " (\\d+) layers: (.+)$"), "{1} {2} layers: {3}", ["adjp:", "", ""]],
    [new RegExp("^" + LY + " layer (\\d+): (.+)$"), "{1} layer {2}: {3}", ["adj:", "", ""]],
    [/^Turn the (top|bottom|front|back|left|right|middle) layer (clockwise|counterclockwise|half a turn), looking at that side$/, "Turn the {1} layer {2}, looking at that side", ["ladj:", "dir:"]],
    [new RegExp("^Turn the layer at corner (\\S+) " + DR + ", looking at that corner$"), "Turn the layer at corner {1} {2}, looking at that corner", ["", "dir:"]],
    [new RegExp("^Turn the top (\\d+) layers at corner (\\S+) " + DR + ", looking at that corner$"), "Turn the top {1} layers at corner {2} {3}, looking at that corner", ["", "", "dir:"]],
    [new RegExp("^Turn half of the puzzle at face (\\S+) " + DR + ", looking at that face$"), "Turn half of the puzzle at face {1} {2}, looking at that face", ["", "dir:"]],
    [new RegExp("^Turn half of the puzzle at the corner (\\S+) " + DR + ", looking at that corner$"), "Turn half of the puzzle at the corner {1} {2}, looking at that corner", ["", "dir:"]],
    [/^Turn half of the puzzle at the edge (\S+) by a half turn, looking at that edge$/, "Turn half of the puzzle at the edge {1} by a half turn, looking at that edge", [""]],
    [new RegExp("^Turn only the tip at corner (\\S+) " + DR + ", looking at that corner$"), "Turn only the tip at corner {1} {2}, looking at that corner", ["", "dir:"]],
    [/^Slide tile (\d+) (left|right|up|down) into the empty space$/, "Slide tile {1} {2} into the empty space", ["", "mv:"]],
    [new RegExp("^Turn the (left|right) ring one step " + DR + "$"), "Turn the {1} ring one step {2}", ["ring:", "dir:"]],
    [new RegExp("^On the (front|back) side keep pins ([A-Z ]+) up, turn the ([A-Z]+) wheel " + DR + " by (\\d+)$"), "On the {1} side keep pins {2} up, turn the {3} wheel {4} by {5}", ["side:", "", "", "dir:", ""]],
    [/^(front|back) ([A-Z ]+)$/, "{1} {2}", ["", ""]],
    [/^wide (left|right|up|down|front|back|middle)$/, "wide {1}", [""]],
    [/^(\d+) wide (left|right|up|down|front|back|middle)$/, "{1} wide {2}", ["", ""]],
    [/^layer (\d+) (left|right|up|down|front|back|middle)$/, "layer {1} {2}", ["", ""]],
    [/^Image for face (\S+)$/, "Image for face {1}", [""]],
    [/^Algorithm, e\.g\. (.+)$/, "Algorithm, e.g. {1}", [""]],
    [/^Your scramble, e\.g\. (.+)$/, "Your scramble, e.g. {1}", [""]],
  ];
  var lang = "en";
  try {
    var s = JSON.parse(localStorage.getItem("ob-settings") || "{}");
    if (s && typeof s.lang === "string") lang = s.lang;
  } catch (e) {}
  if (!(lang in IDX)) lang = "en";
  function pick(key) {
    var v = MAP[key];
    return v ? v[IDX[lang]] : null;
  }
  function tr(text) {
    if (lang === "en" || !text) return text;
    var k = text.trim();
    if (!k) return text;
    var v = pick(k);
    if (v) return text.replace(k, v);
    for (var i = 0; i < PATTERNS.length; i++) {
      var m = PATTERNS[i][0].exec(k);
      if (m) {
        var t = pick(PATTERNS[i][1]);
        if (t) return text.replace(k, t.replace("{n}", m[1]).replace("{m}", m[2] || ""));
      }
    }
    for (var j = 0; j < FAMS.length; j++) {
      var fm = FAMS[j][0].exec(k);
      if (!fm) continue;
      var tpl = pick(FAMS[j][1]);
      if (!tpl) continue;
      var pre = FAMS[j][2];
      return text.replace(
        k,
        tpl.replace(/\{(\d)\}/g, function (_, d) {
          var g = fm[+d];
          return pick(pre[d - 1] + g) || g;
        })
      );
    }
    return text;
  }
  var ATTRS = ["placeholder", "title", "aria-label"];
  function walk(node) {
    if (node.nodeType === 3) {
      var p = node.parentNode;
      if (p && (p.nodeName === "SCRIPT" || p.nodeName === "STYLE")) return;
      var n = tr(node.nodeValue);
      if (n !== node.nodeValue) node.nodeValue = n;
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.nodeName === "SCRIPT" || node.nodeName === "STYLE") return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = node.getAttribute(ATTRS[i]);
      if (a) {
        var t = tr(a);
        if (t !== a) node.setAttribute(ATTRS[i], t);
      }
    }
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  window.OBI18N = { lang: lang, langs: LANGS, t: tr, walk: walk };
  if (lang === "en") return;
  document.documentElement.setAttribute("lang", lang);
  function start() {
    walk(document.body);
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (r.type === "childList") {
          for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
        } else if (r.type === "characterData") walk(r.target);
        else if (r.type === "attributes") {
          var a = r.target.getAttribute(r.attributeName);
          var t = a ? tr(a) : a;
          if (a && t !== a) r.target.setAttribute(r.attributeName, t);
        }
      }
    }).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });
  }
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();


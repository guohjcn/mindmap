// Lightweight i18n layer. Source strings are Simplified Chinese (zh-CN); each key carries
// translations for the other supported locales. No runtime dependencies, Node-safe.

export const DEFAULT_LOCALE = 'zh-CN';
export const LOCALE_STORAGE_KEY = 'mindmap-ui-lang';

export const LOCALES = [
  { id: 'zh-CN', nativeName: '简体中文' },
  { id: 'zh-TW', nativeName: '繁體中文' },
  { id: 'en', nativeName: 'English' },
  { id: 'ja', nativeName: '日本語' },
  { id: 'es', nativeName: 'Español' },
  { id: 'pt', nativeName: 'Português' },
  { id: 'de', nativeName: 'Deutsch' },
  { id: 'fr', nativeName: 'Français' },
];

export const LOCALE_IDS = LOCALES.map((item) => item.id);

const DICT = {
  // ---------- menus & header ----------
  '主菜单': { 'zh-TW': '主選單', en: 'Main menu', ja: 'メインメニュー', es: 'Menú principal', pt: 'Menu principal', de: 'Hauptmenü', fr: 'Menu principal' },
  '文件': { 'zh-TW': '檔案', en: 'File', ja: 'ファイル', es: 'Archivo', pt: 'Arquivo', de: 'Datei', fr: 'Fichier' },
  '编辑': { 'zh-TW': '編輯', en: 'Edit', ja: '編集', es: 'Editar', pt: 'Editar', de: 'Bearbeiten', fr: 'Édition' },
  '视图': { 'zh-TW': '檢視', en: 'View', ja: '表示', es: 'Ver', pt: 'Exibir', de: 'Ansicht', fr: 'Affichage' },
  '帮助': { 'zh-TW': '說明', en: 'Help', ja: 'ヘルプ', es: 'Ayuda', pt: 'Ajuda', de: 'Hilfe', fr: 'Aide' },
  '新建': { 'zh-TW': '新增', en: 'New', ja: '新規', es: 'Nuevo', pt: 'Novo', de: 'Neu', fr: 'Nouveau' },
  '打开…': { 'zh-TW': '開啟…', en: 'Open…', ja: '開く…', es: 'Abrir…', pt: 'Abrir…', de: 'Öffnen…', fr: 'Ouvrir…' },
  '保存': { 'zh-TW': '儲存', en: 'Save', ja: '保存', es: 'Guardar', pt: 'Salvar', de: 'Speichern', fr: 'Enregistrer' },
  '另存为': { 'zh-TW': '另存新檔', en: 'Save as', ja: '名前を付けて保存', es: 'Guardar como', pt: 'Salvar como', de: 'Speichern unter', fr: 'Enregistrer sous' },
  '另存为新文件，当前文件保持不变': { 'zh-TW': '另存為新檔案，目前檔案保持不變', en: 'Save as a new file; the current file stays unchanged', ja: '新しいファイルとして保存します。現在のファイルは変更されません', es: 'Guardar como archivo nuevo; el archivo actual no cambia', pt: 'Salvar como um novo arquivo; o arquivo atual permanece inalterado', de: 'Als neue Datei speichern; die aktuelle Datei bleibt unverändert', fr: 'Enregistrer dans un nouveau fichier ; le fichier actuel reste inchangé' },
  '另存为 .mmap…': { 'zh-TW': '另存為 .mmap…', en: 'Save as .mmap…', ja: '.mmap として保存…', es: 'Guardar como .mmap…', pt: 'Salvar como .mmap…', de: 'Als .mmap speichern…', fr: 'Enregistrer sous .mmap…' },
  '另存为 .xmind…': { 'zh-TW': '另存為 .xmind…', en: 'Save as .xmind…', ja: '.xmind として保存…', es: 'Guardar como .xmind…', pt: 'Salvar como .xmind…', de: 'Als .xmind speichern…', fr: 'Enregistrer sous .xmind…' },
  '导出 PNG…': { 'zh-TW': '匯出 PNG…', en: 'Export PNG…', ja: 'PNG を書き出す…', es: 'Exportar PNG…', pt: 'Exportar PNG…', de: 'PNG exportieren…', fr: 'Exporter en PNG…' },
  '导出 Excel…': { 'zh-TW': '匯出 Excel…', en: 'Export Excel…', ja: 'Excel を書き出す…', es: 'Exportar Excel…', pt: 'Exportar Excel…', de: 'Excel exportieren…', fr: 'Exporter en Excel…' },
  '最近打开': { 'zh-TW': '最近開啟', en: 'Recent', ja: '最近使ったファイル', es: 'Recientes', pt: 'Recentes', de: 'Zuletzt geöffnet', fr: 'Récents' },
  '文件关联设置…': { 'zh-TW': '檔案關聯設定…', en: 'File associations…', ja: 'ファイルの関連付け…', es: 'Asociación de archivos…', pt: 'Associação de arquivos…', de: 'Dateizuordnungen…', fr: 'Associations de fichiers…' },
  'AI API 设置…': { 'zh-TW': 'AI API 設定…', en: 'AI API settings…', ja: 'AI API 設定…', es: 'Configuración de API de IA…', pt: 'Configurações da API de IA…', de: 'KI-API-Einstellungen…', fr: 'Paramètres de l’API IA…' },
  '撤销': { 'zh-TW': '復原', en: 'Undo', ja: '元に戻す', es: 'Deshacer', pt: 'Desfazer', de: 'Rückgängig', fr: 'Annuler' },
  '重做': { 'zh-TW': '重做', en: 'Redo', ja: 'やり直す', es: 'Rehacer', pt: 'Refazer', de: 'Wiederholen', fr: 'Rétablir' },
  '新建子主题': { 'zh-TW': '新增子主題', en: 'Add subtopic', ja: 'サブトピックを追加', es: 'Añadir subtema', pt: 'Adicionar subtópico', de: 'Unterthema hinzufügen', fr: 'Ajouter un sous-thème' },
  '新建同级主题': { 'zh-TW': '新增同級主題', en: 'Add sibling topic', ja: '兄弟トピックを追加', es: 'Añadir tema hermano', pt: 'Adicionar tópico irmão', de: 'Parallelthema hinzufügen', fr: 'Ajouter un thème frère' },
  '编辑主题': { 'zh-TW': '編輯主題', en: 'Edit topic', ja: 'トピックを編集', es: 'Editar tema', pt: 'Editar tópico', de: 'Thema bearbeiten', fr: 'Modifier le thème' },
  '折叠 / 展开主题': { 'zh-TW': '摺疊 / 展開主題', en: 'Collapse / expand topic', ja: 'トピックを折りたたむ / 展開', es: 'Contraer / expandir tema', pt: 'Recolher / expandir tópico', de: 'Thema ein-/ausklappen', fr: 'Replier / déplier le thème' },
  '删除主题': { 'zh-TW': '刪除主題', en: 'Delete topic', ja: 'トピックを削除', es: 'Eliminar tema', pt: 'Excluir tópico', de: 'Thema löschen', fr: 'Supprimer le thème' },
  '设计面板': { 'zh-TW': '設計面板', en: 'Design panel', ja: 'デザインパネル', es: 'Panel de diseño', pt: 'Painel de design', de: 'Designbereich', fr: 'Panneau de design' },
  '画布面板': { 'zh-TW': '畫布面板', en: 'Canvas panel', ja: 'キャンバスパネル', es: 'Panel del lienzo', pt: 'Painel da tela', de: 'Arbeitsflächenbereich', fr: 'Panneau du canevas' },
  '大纲': { 'zh-TW': '大綱', en: 'Outline', ja: 'アウトライン', es: 'Esquema', pt: 'Tópicos', de: 'Gliederung', fr: 'Plan' },
  '导出': { 'zh-TW': '匯出', en: 'Export', ja: '書き出し', es: 'Exportar', pt: 'Exportar', de: 'Exportieren', fr: 'Exporter' },
  'AI 助手': { 'zh-TW': 'AI 助理', en: 'AI Assistant', ja: 'AI アシスタント', es: 'Asistente de IA', pt: 'Assistente de IA', de: 'KI-Assistent', fr: 'Assistant IA' },
  '骨架模板': { 'zh-TW': '骨架範本', en: 'Skeleton templates', ja: 'スケルトンテンプレート', es: 'Plantillas de estructura', pt: 'Modelos de estrutura', de: 'Strukturvorlagen', fr: 'Modèles de structure' },
  '逻辑图 · 向右': { 'zh-TW': '邏輯圖 · 向右', en: 'Logic chart · Right', ja: 'ロジックチャート · 右', es: 'Diagrama lógico · Derecha', pt: 'Diagrama lógico · Direita', de: 'Logikdiagramm · Rechts', fr: 'Diagramme logique · Droite' },
  '逻辑图 · 向左': { 'zh-TW': '邏輯圖 · 向左', en: 'Logic chart · Left', ja: 'ロジックチャート · 左', es: 'Diagrama lógico · Izquierda', pt: 'Diagrama lógico · Esquerda', de: 'Logikdiagramm · Links', fr: 'Diagramme logique · Gauche' },
  '组织结构图': { 'zh-TW': '組織結構圖', en: 'Org chart', ja: '組織図', es: 'Organigrama', pt: 'Organograma', de: 'Organigramm', fr: 'Organigramme' },
  '鱼骨图': { 'zh-TW': '魚骨圖', en: 'Fishbone', ja: 'フィッシュボーン', es: 'Espina de pescado', pt: 'Espinha de peixe', de: 'Fischgräte', fr: 'Arête de poisson' },
  '括号图': { 'zh-TW': '括號圖', en: 'Brace map', ja: 'ブレース図', es: 'Mapa de llaves', pt: 'Mapa de chaves', de: 'Klammerdiagramm', fr: 'Carte à accolades' },
  '浏览全部模板…': { 'zh-TW': '瀏覽全部範本…', en: 'Browse all templates…', ja: 'すべてのテンプレートを表示…', es: 'Ver todas las plantillas…', pt: 'Ver todos os modelos…', de: 'Alle Vorlagen anzeigen…', fr: 'Parcourir tous les modèles…' },
  '浏览全部模板 →': { 'zh-TW': '瀏覽全部範本 →', en: 'Browse all templates →', ja: 'すべてのテンプレート →', es: 'Ver todas las plantillas →', pt: 'Ver todos os modelos →', de: 'Alle Vorlagen anzeigen →', fr: 'Parcourir tous les modèles →' },
  '配色方案': { 'zh-TW': '配色方案', en: 'Color schemes', ja: 'カラースキーム', es: 'Esquemas de color', pt: 'Esquemas de cores', de: 'Farbschemata', fr: 'Jeux de couleurs' },
  '彩虹': { 'zh-TW': '彩虹', en: 'Rainbow', ja: 'レインボー', es: 'Arcoíris', pt: 'Arco-íris', de: 'Regenbogen', fr: 'Arc-en-ciel' },
  '柔和': { 'zh-TW': '柔和', en: 'Soft', ja: 'ソフト', es: 'Suave', pt: 'Suave', de: 'Sanft', fr: 'Doux' },
  '商务': { 'zh-TW': '商務', en: 'Business', ja: 'ビジネス', es: 'Corporativo', pt: 'Corporativo', de: 'Geschäftlich', fr: 'Professionnel' },
  '单色': { 'zh-TW': '單色', en: 'Mono', ja: 'モノクロ', es: 'Monocromo', pt: 'Monocromático', de: 'Einfarbig', fr: 'Monochrome' },
  '单色分支': { 'zh-TW': '單色分支', en: 'Monochrome branches', ja: 'モノクロ分岐', es: 'Ramas monocromáticas', pt: 'Ramos monocromáticos', de: 'Einfarbige Zweige', fr: 'Branches monochromes' },
  '画布背景': { 'zh-TW': '畫布背景', en: 'Canvas background', ja: 'キャンバスの背景', es: 'Fondo del lienzo', pt: 'Fundo da tela', de: 'Arbeitsflächenhintergrund', fr: 'Fond du canevas' },
  '纯白': { 'zh-TW': '純白', en: 'Pure white', ja: '純白', es: 'Blanco puro', pt: 'Branco puro', de: 'Reinweiß', fr: 'Blanc pur' },
  '点阵': { 'zh-TW': '點陣', en: 'Dots', ja: 'ドット', es: 'Puntos', pt: 'Pontos', de: 'Punktraster', fr: 'Points' },
  '透明': { 'zh-TW': '透明', en: 'Transparent', ja: '透明', es: 'Transparente', pt: 'Transparente', de: 'Transparent', fr: 'Transparent' },
  '连线样式': { 'zh-TW': '連線樣式', en: 'Line style', ja: '接続線のスタイル', es: 'Estilo de línea', pt: 'Estilo da linha', de: 'Linienstil', fr: 'Style de liaison' },
  '折线连接（默认）': { 'zh-TW': '折線連接（預設）', en: 'Elbow (default)', ja: '折れ線（既定）', es: 'Línea ortogonal (predeterminada)', pt: 'Linha ortogonal (padrão)', de: 'Rechtwinklig (Standard)', fr: 'Ligne coudée (par défaut)' },
  '曲线连接': { 'zh-TW': '曲線連接', en: 'Curved', ja: '曲線', es: 'Curva', pt: 'Curva', de: 'Kurvig', fr: 'Courbe' },
  '直线连接': { 'zh-TW': '直線連接', en: 'Straight', ja: '直線', es: 'Recta', pt: 'Reta', de: 'Gerade', fr: 'Droite' },
  '折线连接': { 'zh-TW': '折線連接', en: 'Elbow', ja: '折れ線', es: 'Línea ortogonal', pt: 'Linha ortogonal', de: 'Rechtwinklig', fr: 'Ligne coudée' },
  '标记与标签…': { 'zh-TW': '標記與標籤…', en: 'Markers & labels…', ja: 'マーカーとラベル…', es: 'Marcadores y etiquetas…', pt: 'Marcadores e rótulos…', de: 'Marker & Beschriftungen…', fr: 'Marqueurs et étiquettes…' },
  '标记与标签': { 'zh-TW': '標記與標籤', en: 'Markers & labels', ja: 'マーカーとラベル', es: 'Marcadores y etiquetas', pt: 'Marcadores e rótulos', de: 'Marker & Beschriftungen', fr: 'Marqueurs et étiquettes' },
  '显示标记': { 'zh-TW': '顯示標記', en: 'Show markers', ja: 'マーカーを表示', es: 'Mostrar marcadores', pt: 'Mostrar marcadores', de: 'Marker anzeigen', fr: 'Afficher les marqueurs' },
  '显示标签': { 'zh-TW': '顯示標籤', en: 'Show labels', ja: 'ラベルを表示', es: 'Mostrar etiquetas', pt: 'Mostrar rótulos', de: 'Beschriftungen anzeigen', fr: 'Afficher les étiquettes' },
  '亮色主题': { 'zh-TW': '淺色主題', en: 'Light theme', ja: 'ライトテーマ', es: 'Tema claro', pt: 'Tema claro', de: 'Helles Design', fr: 'Thème clair' },
  '暗色主题': { 'zh-TW': '深色主題', en: 'Dark theme', ja: 'ダークテーマ', es: 'Tema oscuro', pt: 'Tema escuro', de: 'Dunkles Design', fr: 'Thème sombre' },
  '切换为暗色主题': { 'zh-TW': '切換為深色主題', en: 'Switch to dark theme', ja: 'ダークテーマに切り替える', es: 'Cambiar a tema oscuro', pt: 'Mudar para tema escuro', de: 'Zum dunklen Design wechseln', fr: 'Passer au thème sombre' },
  '切换为亮色主题': { 'zh-TW': '切換為淺色主題', en: 'Switch to light theme', ja: 'ライトテーマに切り替える', es: 'Cambiar a tema claro', pt: 'Mudar para tema claro', de: 'Zum hellen Design wechseln', fr: 'Passer au thème clair' },
  '放大': { 'zh-TW': '放大', en: 'Zoom in', ja: '拡大', es: 'Acercar', pt: 'Ampliar', de: 'Vergrößern', fr: 'Zoom avant' },
  '缩小': { 'zh-TW': '縮小', en: 'Zoom out', ja: '縮小', es: 'Alejar', pt: 'Reduzir', de: 'Verkleinern', fr: 'Zoom arrière' },
  '重置缩放 100%': { 'zh-TW': '重設縮放 100%', en: 'Reset zoom to 100%', ja: 'ズームを 100% にリセット', es: 'Restablecer zoom al 100 %', pt: 'Redefinir zoom para 100%', de: 'Zoom auf 100 % zurücksetzen', fr: 'Réinitialiser le zoom à 100 %' },
  '重置 100%': { 'zh-TW': '重設 100%', en: 'Reset 100%', ja: '100% にリセット', es: 'Restablecer 100 %', pt: 'Redefinir 100%', de: '100 % zurücksetzen', fr: 'Réinitialiser 100 %' },
  '适应画布': { 'zh-TW': '符合畫布', en: 'Fit to canvas', ja: 'キャンバスに合わせる', es: 'Ajustar al lienzo', pt: 'Ajustar à tela', de: 'An Arbeitsfläche anpassen', fr: 'Ajuster au canevas' },
  '显示 / 隐藏右侧面板': { 'zh-TW': '顯示 / 隱藏右側面板', en: 'Show / hide side panel', ja: '右側パネルの表示 / 非表示', es: 'Mostrar / ocultar panel lateral', pt: 'Mostrar / ocultar painel lateral', de: 'Seitenleiste ein-/ausblenden', fr: 'Afficher / masquer le panneau latéral' },
  '功能说明与快捷键': { 'zh-TW': '功能說明與快速鍵', en: 'Feature guide & shortcuts', ja: '機能説明とショートカット', es: 'Guía de funciones y atajos', pt: 'Guia de recursos e atalhos', de: 'Funktionen & Tastenkürzel', fr: 'Guide des fonctions et raccourcis' },
  '功能说明与快捷键 (F1)': { 'zh-TW': '功能說明與快速鍵 (F1)', en: 'Feature guide & shortcuts (F1)', ja: '機能説明とショートカット (F1)', es: 'Guía de funciones y atajos (F1)', pt: 'Guia de recursos e atalhos (F1)', de: 'Funktionen & Tastenkürzel (F1)', fr: 'Guide des fonctions et raccourcis (F1)' },
  '关于 MindMap': { 'zh-TW': '關於 MindMap', en: 'About MindMap', ja: 'MindMap について', es: 'Acerca de MindMap', pt: 'Sobre o MindMap', de: 'Über MindMap', fr: 'À propos de MindMap' },
  '界面语言': { 'zh-TW': '介面語言', en: 'Interface language', ja: '表示言語', es: 'Idioma de la interfaz', pt: 'Idioma da interface', de: 'Oberflächensprache', fr: 'Langue de l’interface' },
  '点击打开 XMind / .mmap 文件': { 'zh-TW': '點擊開啟 XMind / .mmap 檔案', en: 'Click to open an XMind / .mmap file', ja: 'クリックして XMind / .mmap ファイルを開く', es: 'Haz clic para abrir un archivo XMind / .mmap', pt: 'Clique para abrir um arquivo XMind / .mmap', de: 'Klicken, um eine XMind-/.mmap-Datei zu öffnen', fr: 'Cliquer pour ouvrir un fichier XMind / .mmap' },
  '未命名脑图.mmap': { 'zh-TW': '未命名腦圖.mmap', en: 'Untitled mind map.mmap', ja: '無題.mmap', es: 'Mapa sin título.mmap', pt: 'Mapa sem título.mmap', de: 'Unbenannte Mindmap.mmap', fr: 'Carte sans titre.mmap' },
  '未命名脑图': { 'zh-TW': '未命名腦圖', en: 'Untitled mind map', ja: '無題のマインドマップ', es: 'Mapa sin título', pt: 'Mapa sem título', de: 'Unbenannte Mindmap', fr: 'Carte sans titre' },
  '本地脑图': { 'zh-TW': '本機腦圖', en: 'Local mind map', ja: 'ローカルのマインドマップ', es: 'Mapa local', pt: 'Mapa local', de: 'Lokale Mindmap', fr: 'Carte locale' },
  '骨架': { 'zh-TW': '骨架', en: 'Skeleton', ja: 'スケルトン', es: 'Estructura', pt: 'Estrutura', de: 'Struktur', fr: 'Structure' },
  '配色': { 'zh-TW': '配色', en: 'Colors', ja: '配色', es: 'Colores', pt: 'Cores', de: 'Farben', fr: 'Couleurs' },
  '1 个主题': { 'zh-TW': '1 個主題', en: '1 topic', ja: '1 件のトピック', es: '1 tema', pt: '1 tópico', de: '1 Thema', fr: '1 thème' },
  '页': { 'zh-TW': '頁', en: 'Page', ja: 'ページ', es: 'Página', pt: 'Página', de: 'Seite', fr: 'Page' },
  '切换画布': { 'zh-TW': '切換畫布', en: 'Switch canvas', ja: 'キャンバスを切り替え', es: 'Cambiar lienzo', pt: 'Trocar tela', de: 'Arbeitsfläche wechseln', fr: 'Changer de canevas' },
  '隐藏属性面板': { 'zh-TW': '隱藏屬性面板', en: 'Hide properties panel', ja: 'プロパティパネルを隠す', es: 'Ocultar panel de propiedades', pt: 'Ocultar painel de propriedades', de: 'Eigenschaftenbereich ausblenden', fr: 'Masquer le panneau de propriétés' },
  '显示属性面板': { 'zh-TW': '顯示屬性面板', en: 'Show properties panel', ja: 'プロパティパネルを表示', es: 'Mostrar panel de propiedades', pt: 'Mostrar painel de propriedades', de: 'Eigenschaftenbereich einblenden', fr: 'Afficher le panneau de propriétés' },
  '面板': { 'zh-TW': '面板', en: 'Panel', ja: 'パネル', es: 'Panel', pt: 'Painel', de: 'Bereich', fr: 'Panneau' },
  '脑图工具': { 'zh-TW': '腦圖工具', en: 'Mind map tools', ja: 'マインドマップツール', es: 'Herramientas del mapa', pt: 'Ferramentas do mapa', de: 'Mindmap-Werkzeuge', fr: 'Outils de carte' },
  '撤销 (Ctrl+Z)': { 'zh-TW': '復原 (Ctrl+Z)', en: 'Undo (Ctrl+Z)', ja: '元に戻す (Ctrl+Z)', es: 'Deshacer (Ctrl+Z)', pt: 'Desfazer (Ctrl+Z)', de: 'Rückgängig (Ctrl+Z)', fr: 'Annuler (Ctrl+Z)' },
  '重做 (Ctrl+Y)': { 'zh-TW': '重做 (Ctrl+Y)', en: 'Redo (Ctrl+Y)', ja: 'やり直す (Ctrl+Y)', es: 'Rehacer (Ctrl+Y)', pt: 'Refazer (Ctrl+Y)', de: 'Wiederholen (Ctrl+Y)', fr: 'Rétablir (Ctrl+Y)' },
  '新建子主题 (Tab)': { 'zh-TW': '新增子主題 (Tab)', en: 'Add subtopic (Tab)', ja: 'サブトピックを追加 (Tab)', es: 'Añadir subtema (Tab)', pt: 'Adicionar subtópico (Tab)', de: 'Unterthema hinzufügen (Tab)', fr: 'Ajouter un sous-thème (Tab)' },
  '新建同级主题 (Enter)': { 'zh-TW': '新增同級主題 (Enter)', en: 'Add sibling topic (Enter)', ja: '兄弟トピックを追加 (Enter)', es: 'Añadir tema hermano (Enter)', pt: 'Adicionar tópico irmão (Enter)', de: 'Parallelthema hinzufügen (Enter)', fr: 'Ajouter un thème frère (Entrée)' },
  '缩放': { 'zh-TW': '縮放', en: 'Zoom', ja: 'ズーム', es: 'Zoom', pt: 'Zoom', de: 'Zoom', fr: 'Zoom' },
  '双击 / F2 编辑 · Tab 子主题 · Enter 同级 · 拖拽空白平移 · Ctrl+滚轮缩放': { 'zh-TW': '雙擊 / F2 編輯 · Tab 子主題 · Enter 同級 · 拖曳空白平移 · Ctrl+滾輪縮放', en: 'Double-click / F2 to edit · Tab subtopic · Enter sibling · Drag blank area to pan · Ctrl+wheel to zoom', ja: 'ダブルクリック / F2 で編集 · Tab 子トピック · Enter 兄弟 · 空白をドラッグで移動 · Ctrl+ホイールでズーム', es: 'Doble clic / F2 para editar · Tab subtema · Enter hermano · Arrastra el fondo para desplazar · Ctrl+rueda para zoom', pt: 'Duplo clique / F2 para editar · Tab subtópico · Enter irmão · Arraste o fundo para mover · Ctrl+roda para zoom', de: 'Doppelklick / F2 zum Bearbeiten · Tab Unterthema · Enter Parallelthema · Leere Fläche ziehen zum Verschieben · Strg+Mausrad zum Zoomen', fr: 'Double-clic / F2 pour modifier · Tab sous-thème · Entrée frère · Glisser le fond pour déplacer · Ctrl+molette pour zoomer' },

  // ---------- inspector tabs ----------
  '设计': { 'zh-TW': '設計', en: 'Design', ja: 'デザイン', es: 'Diseño', pt: 'Design', de: 'Design', fr: 'Design' },
  '画布': { 'zh-TW': '畫布', en: 'Canvas', ja: 'キャンバス', es: 'Lienzo', pt: 'Tela', de: 'Arbeitsfläche', fr: 'Canevas' },
  '收起面板': { 'zh-TW': '收起面板', en: 'Collapse panel', ja: 'パネルを閉じる', es: 'Contraer panel', pt: 'Recolher painel', de: 'Bereich einklappen', fr: 'Réduire le panneau' },
  '当前主题': { 'zh-TW': '目前主題', en: 'Current topic', ja: '現在のトピック', es: 'Tema actual', pt: 'Tópico atual', de: 'Aktuelles Thema', fr: 'Thème actuel' },
  '中心主题 · 根节点': { 'zh-TW': '中心主題 · 根節點', en: 'Central topic · Root', ja: '中心トピック · ルート', es: 'Tema central · Raíz', pt: 'Tópico central · Raiz', de: 'Zentrales Thema · Wurzel', fr: 'Thème central · Racine' },
  '层级': { 'zh-TW': '層級', en: 'Level', ja: 'レベル', es: 'Nivel', pt: 'Nível', de: 'Ebene', fr: 'Niveau' },
  '根节点': { 'zh-TW': '根節點', en: 'Root', ja: 'ルート', es: 'Raíz', pt: 'Raiz', de: 'Wurzel', fr: 'Racine' },
  '子主题': { 'zh-TW': '子主題', en: 'Subtopics', ja: 'サブトピック', es: 'Subtemas', pt: 'Subtópicos', de: 'Unterthemen', fr: 'Sous-thèmes' },
  '无': { 'zh-TW': '無', en: 'None', ja: 'なし', es: 'Ninguno', pt: 'Nenhum', de: 'Keine', fr: 'Aucun' },
  '折叠子主题': { 'zh-TW': '摺疊子主題', en: 'Collapse subtopics', ja: 'サブトピックを折りたたむ', es: 'Contraer subtemas', pt: 'Recolher subtópicos', de: 'Unterthemen einklappen', fr: 'Replier les sous-thèmes' },
  '展开子主题': { 'zh-TW': '展開子主題', en: 'Expand subtopics', ja: 'サブトピックを展開', es: 'Expandir subtemas', pt: 'Expandir subtópicos', de: 'Unterthemen ausklappen', fr: 'Déplier les sous-thèmes' },
  '展开 {n} 个子主题': { 'zh-TW': '展開 {n} 個子主題', en: 'Expand {n} subtopics', ja: 'サブトピック {n} 件を展開', es: 'Expandir {n} subtemas', pt: 'Expandir {n} subtópicos', de: '{n} Unterthemen ausklappen', fr: 'Déplier {n} sous-thèmes' },
  '外观': { 'zh-TW': '外觀', en: 'Appearance', ja: '外観', es: 'Apariencia', pt: 'Aparência', de: 'Darstellung', fr: 'Apparence' },
  '形状': { 'zh-TW': '形狀', en: 'Shape', ja: '形状', es: 'Forma', pt: 'Forma', de: 'Form', fr: 'Forme' },
  '跟随主题': { 'zh-TW': '跟隨主題', en: 'Follow theme', ja: 'テーマに従う', es: 'Seguir tema', pt: 'Seguir tema', de: 'Thema folgen', fr: 'Suivre le thème' },
  '圆角矩形': { 'zh-TW': '圓角矩形', en: 'Rounded rectangle', ja: '角丸四角形', es: 'Rectángulo redondeado', pt: 'Retângulo arredondado', de: 'Abgerundetes Rechteck', fr: 'Rectangle arrondi' },
  '矩形': { 'zh-TW': '矩形', en: 'Rectangle', ja: '四角形', es: 'Rectángulo', pt: 'Retângulo', de: 'Rechteck', fr: 'Rectangle' },
  '椭圆': { 'zh-TW': '橢圓', en: 'Ellipse', ja: '楕円', es: 'Elipse', pt: 'Elipse', de: 'Ellipse', fr: 'Ellipse' },
  '节点填充': { 'zh-TW': '節點填色', en: 'Node fill', ja: 'ノードの塗り', es: 'Relleno del nodo', pt: 'Preenchimento do nó', de: 'Knotenfüllung', fr: 'Remplissage du nœud' },
  '节点填充色': { 'zh-TW': '節點填色', en: 'Node fill color', ja: 'ノードの塗り色', es: 'Color de relleno del nodo', pt: 'Cor de preenchimento do nó', de: 'Knotenfüllfarbe', fr: 'Couleur de remplissage du nœud' },
  '跟随分支': { 'zh-TW': '跟隨分支', en: 'Follow branch', ja: '分岐に従う', es: 'Seguir rama', pt: 'Seguir ramo', de: 'Zweig folgen', fr: 'Suivre la branche' },
  '文字颜色': { 'zh-TW': '文字顏色', en: 'Text color', ja: '文字色', es: 'Color del texto', pt: 'Cor do texto', de: 'Textfarbe', fr: 'Couleur du texte' },
  '节点圆角': { 'zh-TW': '節點圓角', en: 'Node radius', ja: 'ノードの角丸', es: 'Redondeo del nodo', pt: 'Arredondamento do nó', de: 'Knoteneckenradius', fr: 'Arrondi du nœud' },
  '字号': { 'zh-TW': '字級', en: 'Font size', ja: '文字サイズ', es: 'Tamaño de fuente', pt: 'Tamanho da fonte', de: 'Schriftgröße', fr: 'Taille de police' },
  '分支': { 'zh-TW': '分支', en: 'Branches', ja: '分岐', es: 'Ramas', pt: 'Ramos', de: 'Zweige', fr: 'Branches' },
  '连线粗细': { 'zh-TW': '連線粗細', en: 'Line width', ja: '線の太さ', es: 'Grosor de línea', pt: 'Espessura da linha', de: 'Linienstärke', fr: 'Épaisseur de ligne' },
  '备注': { 'zh-TW': '備註', en: 'Notes', ja: 'メモ', es: 'Notas', pt: 'Notas', de: 'Notizen', fr: 'Notes' },
  '为当前主题添加备注…': { 'zh-TW': '為目前主題新增備註…', en: 'Add notes for the current topic…', ja: '現在のトピックにメモを追加…', es: 'Añadir notas al tema actual…', pt: 'Adicionar notas ao tópico atual…', de: 'Notiz zum aktuellen Thema hinzufügen…', fr: 'Ajouter des notes au thème actuel…' },
  '单击选中，双击或 F2 编辑文本。未单独设置的样式跟随所属分支与全局主题。': { 'zh-TW': '單擊選取，雙擊或 F2 編輯文字。未個別設定的樣式跟隨所屬分支與全域主題。', en: 'Click to select; double-click or press F2 to edit. Styles not overridden follow the branch and global theme.', ja: 'クリックで選択、ダブルクリックまたは F2 でテキストを編集。個別設定していないスタイルは分岐と全体テーマに従います。', es: 'Haz clic para seleccionar; doble clic o F2 para editar el texto. Los estilos no personalizados siguen la rama y el tema global.', pt: 'Clique para selecionar; duplo clique ou F2 para editar o texto. Estilos não personalizados seguem o ramo e o tema global.', de: 'Klicken zum Auswählen, Doppelklick oder F2 zum Bearbeiten. Nicht überschriebene Stile folgen dem Zweig und dem globalen Design.', fr: 'Cliquer pour sélectionner, double-cliquer ou appuyer sur F2 pour modifier. Les styles non personnalisés suivent la branche et le thème global.' },
  '骨架结构': { 'zh-TW': '骨架結構', en: 'Skeleton', ja: 'スケルトン構造', es: 'Estructura', pt: 'Estrutura', de: 'Struktur', fr: 'Structure' },
  '决定整体排布': { 'zh-TW': '決定整體排佈', en: 'Determines the overall layout', ja: '全体のレイアウトを決定', es: 'Determina la disposición general', pt: 'Define o layout geral', de: 'Bestimmt die Gesamtanordnung', fr: 'Détermine la disposition générale' },
  '当前骨架': { 'zh-TW': '目前骨架', en: 'Current skeleton', ja: '現在のスケルトン', es: 'Estructura actual', pt: 'Estrutura atual', de: 'Aktuelle Struktur', fr: 'Structure actuelle' },
  '连线': { 'zh-TW': '連線', en: 'Connector', ja: '接続線', es: 'Conector', pt: 'Conector', de: 'Verbindung', fr: 'Liaison' },
  '折线': { 'zh-TW': '折線', en: 'Elbow', ja: '折れ線', es: 'Ortogonal', pt: 'Ortogonal', de: 'Rechtwinklig', fr: 'Coudée' },
  '曲线': { 'zh-TW': '曲線', en: 'Curved', ja: '曲線', es: 'Curva', pt: 'Curva', de: 'Kurvig', fr: 'Courbe' },
  '直线': { 'zh-TW': '直線', en: 'Straight', ja: '直線', es: 'Recta', pt: 'Reta', de: 'Gerade', fr: 'Droite' },
  '折线（正交）为默认连线，更正式，适合汇报与规范文档；曲线更接近经典脑图。': { 'zh-TW': '折線（正交）為預設連線，更正式，適合簡報與規範文件；曲線更接近經典腦圖。', en: 'Elbow (orthogonal) is the default connector: more formal, suited to reports and specifications. Curved lines feel more like a classic mind map.', ja: '折れ線（直交）が既定の接続線で、よりフォーマルな印象のため報告や仕様書に適しています。曲線はクラシックなマインドマップに近づきます。', es: 'La línea ortogonal es la conexión predeterminada: más formal y adecuada para informes y especificaciones. La curva se acerca más al mapa mental clásico.', pt: 'A linha ortogonal é o conector padrão: mais formal, adequada para relatórios e especificações. A curva lembra mais um mapa mental clássico.', de: 'Rechtwinklige Verbindungen sind der Standard: formeller und passend für Berichte und Spezifikationen. Kurvige Linien wirken klassischer.', fr: 'La liaison coudée (orthogonale) est le style par défaut : plus formel, adapté aux rapports et spécifications. La courbe se rapproche de la carte mentale classique.' },
  '点击色板即可切换整张脑图的配色；子节点跟随分支色，越深层背景越浅，连线使用同色系。': { 'zh-TW': '點擊色板即可切換整張腦圖的配色；子節點跟隨分支色，越深層背景越淺，連線使用同色系。', en: 'Click a palette to recolor the whole mind map. Child topics inherit their branch color, deeper levels get lighter fills, and connectors use the same hue.', ja: 'パレットをクリックするとマインドマップ全体の配色を切り替えます。子トピックは分岐の色を継承し、深い階層ほど背景が薄くなり、接続線も同系色になります。', es: 'Haz clic en una paleta para cambiar los colores de todo el mapa. Los subtemas heredan el color de su rama, los niveles más profundos tienen fondos más claros y los conectores usan la misma gama.', pt: 'Clique em uma paleta para mudar as cores de todo o mapa. Os subtópicos herdam a cor do ramo, níveis mais profundos ficam mais claros e os conectores usam a mesma família de cores.', de: 'Klicke auf eine Palette, um die gesamte Mindmap umzufärben. Unterthemen erben die Zweigfarbe, tiefere Ebenen werden heller und Verbindungen nutzen denselben Farbton.', fr: 'Cliquez sur une palette pour recolorer toute la carte. Les sous-thèmes héritent de la couleur de leur branche, les niveaux plus profonds s’éclaircissent et les liaisons restent dans la même gamme.' },
  '按层级显示全部主题（含折叠分支）。点击条目可展开并定位到对应主题。': { 'zh-TW': '依層級顯示全部主題（含摺疊分支）。點擊項目可展開並定位到對應主題。', en: 'Lists every topic by hierarchy (including collapsed branches). Click an entry to expand its path and jump to it.', ja: '折りたたまれた分岐も含め、すべてのトピックを階層順に表示します。項目をクリックすると展開して該当トピックへ移動します。', es: 'Muestra todos los temas por jerarquía (incluidas las ramas contraídas). Haz clic en una entrada para expandirla y ir al tema correspondiente.', pt: 'Lista todos os tópicos por hierarquia (incluindo ramos recolhidos). Clique em um item para expandir e ir até o tópico correspondente.', de: 'Zeigt alle Themen hierarchisch an (auch eingeklappte Zweige). Ein Klick auf einen Eintrag klappt den Pfad aus und springt zum Thema.', fr: 'Affiche tous les thèmes par hiérarchie (branches repliées incluses). Cliquez sur une entrée pour la déplier et aller au thème correspondant.' },

  // ---------- export tab ----------
  'PNG 图片': { 'zh-TW': 'PNG 圖片', en: 'PNG image', ja: 'PNG 画像', es: 'Imagen PNG', pt: 'Imagem PNG', de: 'PNG-Bild', fr: 'Image PNG' },
  '整图高清导出': { 'zh-TW': '整圖高畫質匯出', en: 'High-resolution full-map export', ja: '全体を高解像度で書き出し', es: 'Exportación completa en alta resolución', pt: 'Exportação completa em alta resolução', de: 'Gesamte Karte in hoher Auflösung exportieren', fr: 'Export complet en haute résolution' },
  'Excel 表格': { 'zh-TW': 'Excel 表格', en: 'Excel sheet', ja: 'Excel シート', es: 'Hoja de Excel', pt: 'Planilha Excel', de: 'Excel-Tabelle', fr: 'Feuille Excel' },
  '层次列式数据': { 'zh-TW': '階層欄式資料', en: 'Hierarchy as columns', ja: '階層を列で表現したデータ', es: 'Jerarquía en columnas', pt: 'Hierarquia em colunas', de: 'Hierarchie als Spalten', fr: 'Hiérarchie en colonnes' },
  'PNG 设置': { 'zh-TW': 'PNG 設定', en: 'PNG settings', ja: 'PNG 設定', es: 'Ajustes de PNG', pt: 'Configurações de PNG', de: 'PNG-Einstellungen', fr: 'Paramètres PNG' },
  '范围': { 'zh-TW': '範圍', en: 'Scope', ja: '範囲', es: 'Alcance', pt: 'Escopo', de: 'Bereich', fr: 'Portée' },
  '当前画布整图': { 'zh-TW': '目前畫布整圖', en: 'Full current canvas', ja: '現在のキャンバス全体', es: 'Lienzo actual completo', pt: 'Tela atual completa', de: 'Gesamte aktuelle Arbeitsfläche', fr: 'Canevas actuel complet' },
  '倍率': { 'zh-TW': '倍率', en: 'Scale', ja: '倍率', es: 'Escala', pt: 'Escala', de: 'Skalierung', fr: 'Échelle' },
  '背景': { 'zh-TW': '背景', en: 'Background', ja: '背景', es: 'Fondo', pt: 'Fundo', de: 'Hintergrund', fr: 'Fond' },
  '白色': { 'zh-TW': '白色', en: 'White', ja: '白', es: 'Blanco', pt: 'Branco', de: 'Weiß', fr: 'Blanc' },
  '自动裁剪空白': { 'zh-TW': '自動裁切空白', en: 'Auto-crop whitespace', ja: '余白を自動トリミング', es: 'Recortar espacios en blanco', pt: 'Cortar espaços em branco', de: 'Leerraum automatisch zuschneiden', fr: 'Rogner les marges vides' },
  '使用离屏 Canvas 重绘整张脑图，不截取屏幕；折叠的分支不会出现在图片中。': { 'zh-TW': '使用離屏 Canvas 重繪整張腦圖，不截取螢幕；摺疊的分支不會出現在圖片中。', en: 'Redraws the whole map on an offscreen canvas instead of taking a screenshot; collapsed branches are omitted.', ja: 'スクリーンショットではなくオフスクリーン Canvas に全体を描画します。折りたたまれた分岐は含まれません。', es: 'Redibuja todo el mapa en un lienzo fuera de pantalla en lugar de capturar la pantalla; las ramas contraídas no aparecen.', pt: 'Redesenha todo o mapa em um canvas off-screen em vez de capturar a tela; ramos recolhidos não aparecem.', de: 'Zeichnet die gesamte Karte auf einem Offscreen-Canvas neu, statt einen Screenshot zu machen; eingeklappte Zweige fehlen.', fr: 'Redessine toute la carte sur un canevas hors écran au lieu de faire une capture ; les branches repliées sont omises.' },
  '导出 PNG': { 'zh-TW': '匯出 PNG', en: 'Export PNG', ja: 'PNG を書き出す', es: 'Exportar PNG', pt: 'Exportar PNG', de: 'PNG exportieren', fr: 'Exporter en PNG' },
  'Excel 设置': { 'zh-TW': 'Excel 設定', en: 'Excel settings', ja: 'Excel 設定', es: 'Ajustes de Excel', pt: 'Configurações do Excel', de: 'Excel-Einstellungen', fr: 'Paramètres Excel' },
  '布局': { 'zh-TW': '佈局', en: 'Layout', ja: 'レイアウト', es: 'Diseño', pt: 'Layout', de: 'Anordnung', fr: 'Disposition' },
  '每个层次一列': { 'zh-TW': '每個層級一欄', en: 'One column per level', ja: '1 階層につき 1 列', es: 'Una columna por nivel', pt: 'Uma coluna por nível', de: 'Eine Spalte pro Ebene', fr: 'Une colonne par niveau' },
  '首列保留分支色条': { 'zh-TW': '首欄保留分支色條', en: 'Branch color stripe in first column', ja: '1 列目に分岐カラーバーを表示', es: 'Franja de color de rama en la primera columna', pt: 'Faixa de cor do ramo na primeira coluna', de: 'Zweigfarbstreifen in der ersten Spalte', fr: 'Bande de couleur de branche dans la première colonne' },
  '标记追加到主题文本': { 'zh-TW': '標記附加到主題文字', en: 'Append markers to topic text', ja: 'トピックの文字列にマーカーを追加', es: 'Añadir marcadores al texto del tema', pt: 'Anexar marcadores ao texto do tópico', de: 'Marker an den Thementext anhängen', fr: 'Ajouter les marqueurs au texte du thème' },
  '同层级纵向合并单元格（树状结构）': { 'zh-TW': '同層級縱向合併儲存格（樹狀結構）', en: 'Merge cells vertically within a level (tree layout)', ja: '同一階層のセルを縦方向に結合（ツリー構造）', es: 'Combinar celdas verticalmente por nivel (estructura de árbol)', pt: 'Mesclar células verticalmente no mesmo nível (estrutura de árvore)', de: 'Zellen je Ebene vertikal verbinden (Baumstruktur)', fr: 'Fusionner verticalement les cellules d’un même niveau (arborescence)' },
  '预览': { 'zh-TW': '預覽', en: 'Preview', ja: 'プレビュー', es: 'Vista previa', pt: 'Pré-visualização', de: 'Vorschau', fr: 'Aperçu' },
  '一级 → 三级主题': { 'zh-TW': '一級 → 三級主題', en: 'Level 1 → Level 3 topics', ja: '第 1 階層 → 第 3 階層', es: 'Nivel 1 → Nivel 3', pt: 'Nível 1 → Nível 3', de: 'Ebene 1 → Ebene 3', fr: 'Niveau 1 → Niveau 3' },
  '每个叶子主题占一行，忽略折叠状态以导出完整层级数据；默认把相同分支的上级主题纵向合并成树状结构。': { 'zh-TW': '每個葉節點主題佔一列，忽略摺疊狀態以匯出完整層級資料；預設把相同分支的上級主題縱向合併成樹狀結構。', en: 'One row per leaf topic; collapse state is ignored so all levels are exported. Parent topics in the same branch are merged vertically into a tree by default.', ja: '末端のトピックごとに 1 行を作成し、折りたたみ状態を無視して全階層を書き出します。既定では同じ分岐の上位トピックを縦方向に結合してツリー状にします。', es: 'Una fila por tema hoja; se ignora el estado contraído para exportar toda la jerarquía. Por defecto, los temas superiores de la misma rama se combinan verticalmente formando un árbol.', pt: 'Uma linha por tópico folha; o estado recolhido é ignorado para exportar toda a hierarquia. Por padrão, tópicos superiores do mesmo ramo são mesclados verticalmente formando uma árvore.', de: 'Eine Zeile pro Blatt-Thema; der Einklappzustand wird ignoriert, um alle Ebenen zu exportieren. Übergeordnete Themen desselben Zweigs werden standardmäßig vertikal zu einer Baumstruktur verbunden.', fr: 'Une ligne par thème feuille ; l’état replié est ignoré afin d’exporter toute la hiérarchie. Par défaut, les thèmes parents d’une même branche sont fusionnés verticalement en arborescence.' },
  '导出 Excel': { 'zh-TW': '匯出 Excel', en: 'Export Excel', ja: 'Excel を書き出す', es: 'Exportar Excel', pt: 'Exportar Excel', de: 'Excel exportieren', fr: 'Exporter en Excel' },

  // ---------- AI tab ----------
  'API 配置（接口地址 / 模型 / API Key）请在顶部菜单“文件 → AI API 设置…”中设置；下方为文本与脑图互转。': { 'zh-TW': 'API 設定（介面網址 / 模型 / API Key）請在頂部選單「檔案 → AI API 設定…」中設定；下方為文字與腦圖互轉。', en: 'Configure the endpoint / model / API Key in “File → AI API Settings…”. Below you can convert between text and mind maps.', ja: 'API 設定（エンドポイント / モデル / API キー）は上部メニューの「ファイル → AI API 設定…」で行います。以下でテキストとマインドマップを相互変換できます。', es: 'Configura la URL / modelo / API Key en «Archivo → Configuración de API de IA…». Abajo puedes convertir entre texto y mapas mentales.', pt: 'Configure a URL / modelo / API Key em “Arquivo → Configurações da API de IA…”. Abaixo você converte entre texto e mapas mentais.', de: 'Endpunkt / Modell / API-Key unter „Datei → KI-API-Einstellungen…“ festlegen. Unten können Text und Mindmap ineinander umgewandelt werden.', fr: 'Configurez l’adresse / le modèle / la clé API dans « Fichier → Paramètres de l’API IA… ». Ci-dessous, convertissez texte et cartes mentales.' },
  '文本 → 脑图': { 'zh-TW': '文字 → 腦圖', en: 'Text → mind map', ja: 'テキスト → マインドマップ', es: 'Texto → mapa mental', pt: 'Texto → mapa mental', de: 'Text → Mindmap', fr: 'Texte → carte mentale' },
  '粘贴会议纪要、文章或大纲文本…': { 'zh-TW': '貼上會議紀錄、文章或大綱文字…', en: 'Paste meeting notes, an article, or an outline…', ja: '議事録、記事、アウトラインのテキストを貼り付け…', es: 'Pega actas de reunión, un artículo o un esquema…', pt: 'Cole atas de reunião, um artigo ou um roteiro…', de: 'Besprechungsnotizen, einen Artikel oder eine Gliederung einfügen…', fr: 'Collez un compte rendu, un article ou un plan…' },
  '正在生成…': { 'zh-TW': '正在產生…', en: 'Generating…', ja: '生成中…', es: 'Generando…', pt: 'Gerando…', de: 'Wird generiert…', fr: 'Génération…' },
  '生成并替换当前脑图': { 'zh-TW': '產生並取代目前腦圖', en: 'Generate and replace current map', ja: '生成して現在のマップを置き換える', es: 'Generar y reemplazar el mapa actual', pt: 'Gerar e substituir o mapa atual', de: 'Generieren und aktuelle Karte ersetzen', fr: 'Générer et remplacer la carte actuelle' },
  '调用一次接口，成功后替换当前画布；建议先保存已有修改。': { 'zh-TW': '呼叫一次介面，成功後取代目前畫布；建議先儲存已有修改。', en: 'Calls the API once and replaces the current canvas on success; save existing changes first.', ja: 'API を 1 回呼び出し、成功すると現在のキャンバスを置き換えます。既存の変更は先に保存してください。', es: 'Llama a la API una vez y, si tiene éxito, reemplaza el lienzo actual; guarda antes los cambios existentes.', pt: 'Chama a API uma vez e substitui a tela atual em caso de sucesso; salve antes as alterações existentes.', de: 'Ruft die API einmal auf und ersetzt bei Erfolg die aktuelle Arbeitsfläche; vorhandene Änderungen vorher speichern.', fr: 'Appelle l’API une fois et remplace le canevas actuel en cas de succès ; enregistrez d’abord les modifications existantes.' },
  '脑图 → 文本': { 'zh-TW': '腦圖 → 文字', en: 'Mind map → text', ja: 'マインドマップ → テキスト', es: 'Mapa mental → texto', pt: 'Mapa mental → texto', de: 'Mindmap → Text', fr: 'Carte mentale → texte' },
  '输出方式': { 'zh-TW': '輸出方式', en: 'Output', ja: '出力形式', es: 'Salida', pt: 'Saída', de: 'Ausgabe', fr: 'Sortie' },
  '本地大纲': { 'zh-TW': '本機大綱', en: 'Local outline', ja: 'ローカルアウトライン', es: 'Esquema local', pt: 'Tópicos local', de: 'Lokale Gliederung', fr: 'Plan local' },
  'AI 文章': { 'zh-TW': 'AI 文章', en: 'AI article', ja: 'AI 記事', es: 'Artículo con IA', pt: 'Artigo com IA', de: 'KI-Artikel', fr: 'Article IA' },
  '生成文本': { 'zh-TW': '產生文字', en: 'Generate text', ja: 'テキストを生成', es: 'Generar texto', pt: 'Gerar texto', de: 'Text generieren', fr: 'Générer le texte' },
  '结果会显示在这里…': { 'zh-TW': '結果會顯示在這裡…', en: 'The result appears here…', ja: '結果はここに表示されます…', es: 'El resultado aparecerá aquí…', pt: 'O resultado aparece aqui…', de: 'Das Ergebnis erscheint hier…', fr: 'Le résultat s’affiche ici…' },
  '按层级缩进，标记以符号显示': { 'zh-TW': '依層級縮排，標記以符號顯示', en: 'Indented by level; markers shown as symbols', ja: '階層に従って字下げし、マーカーは記号で表示', es: 'Sangría por nivel; marcadores como símbolos', pt: 'Recuo por nível; marcadores como símbolos', de: 'Nach Ebene eingerückt; Marker als Symbole', fr: 'Indenté par niveau ; marqueurs affichés en symboles' },
  '根据脑图大纲调用接口生成连贯文章': { 'zh-TW': '依腦圖大綱呼叫介面產生連貫文章', en: 'Uses the outline to generate a coherent article via the API', ja: 'マップのアウトラインから API で一貫した記事を生成', es: 'Usa el esquema para generar un artículo coherente mediante la API', pt: 'Usa o roteiro para gerar um artigo coerente via API', de: 'Erzeugt aus der Gliederung per API einen zusammenhängenden Artikel', fr: 'Utilise le plan pour générer un article cohérent via l’API' },
  '复制': { 'zh-TW': '複製', en: 'Copy', ja: 'コピー', es: 'Copiar', pt: 'Copiar', de: 'Kopieren', fr: 'Copier' },

  // ---------- footer & status ----------
  '● 未命名脑图': { 'zh-TW': '● 未命名腦圖', en: '● Untitled mind map', ja: '● 無題のマインドマップ', es: '● Mapa sin título', pt: '● Mapa sem título', de: '● Unbenannte Mindmap', fr: '● Carte sans titre' },
  '骨架：逻辑图 · 向右 · 连接：折线连接': { 'zh-TW': '骨架：邏輯圖 · 向右 · 連接：折線連接', en: 'Skeleton: Logic chart · Right · Connector: Elbow', ja: 'スケルトン：ロジックチャート · 右 · 接続線：折れ線', es: 'Estructura: Diagrama lógico · Derecha · Conector: Ortogonal', pt: 'Estrutura: Diagrama lógico · Direita · Conector: Ortogonal', de: 'Struktur: Logikdiagramm · Rechts · Verbindung: Rechtwinklig', fr: 'Structure : Diagramme logique · Droite · Liaison : Coudée' },
  '主题 1': { 'zh-TW': '主題 1', en: 'Topics: 1', ja: 'トピック 1', es: 'Temas: 1', pt: 'Tópicos: 1', de: 'Themen: 1', fr: 'Thèmes : 1' },
  '· 本地文件': { 'zh-TW': '· 本機檔案', en: '· Local file', ja: '· ローカルファイル', es: '· Archivo local', pt: '· Arquivo local', de: '· Lokale Datei', fr: '· Fichier local' },
  '已修改': { 'zh-TW': '已修改', en: 'Modified', ja: '変更あり', es: 'Modificado', pt: 'Modificado', de: 'Geändert', fr: 'Modifié' },
  '已打开': { 'zh-TW': '已開啟', en: 'Opened', ja: '開いています', es: 'Abierto', pt: 'Aberto', de: 'Geöffnet', fr: 'Ouvert' },
  '已保存': { 'zh-TW': '已儲存', en: 'Saved', ja: '保存済み', es: 'Guardado', pt: 'Salvo', de: 'Gespeichert', fr: 'Enregistré' },
  'AI 生成': { 'zh-TW': 'AI 產生', en: 'AI generated', ja: 'AI 生成', es: 'Generado por IA', pt: 'Gerado por IA', de: 'KI-generiert', fr: 'Généré par IA' },

  // ---------- popovers ----------
  '关闭': { 'zh-TW': '關閉', en: 'Close', ja: '閉じる', es: 'Cerrar', pt: 'Fechar', de: 'Schließen', fr: 'Fermer' },
  '逻辑结构': { 'zh-TW': '邏輯結構', en: 'Logic structures', ja: 'ロジック構造', es: 'Estructuras lógicas', pt: 'Estruturas lógicas', de: 'Logikstrukturen', fr: 'Structures logiques' },
  '其他结构': { 'zh-TW': '其他結構', en: 'Other structures', ja: 'その他の構造', es: 'Otras estructuras', pt: 'Outras estruturas', de: 'Weitere Strukturen', fr: 'Autres structures' },
  '当前主题：': { 'zh-TW': '目前主題：', en: 'Current topic: ', ja: '現在のトピック：', es: 'Tema actual: ', pt: 'Tópico atual: ', de: 'Aktuelles Thema: ', fr: 'Thème actuel : ' },
  '标签': { 'zh-TW': '標籤', en: 'Labels', ja: 'ラベル', es: 'Etiquetas', pt: 'Rótulos', de: 'Beschriftungen', fr: 'Étiquettes' },
  '输入标签后回车': { 'zh-TW': '輸入標籤後按 Enter', en: 'Type a label and press Enter', ja: 'ラベルを入力して Enter', es: 'Escribe una etiqueta y pulsa Enter', pt: 'Digite um rótulo e pressione Enter', de: 'Beschriftung eingeben und Enter', fr: 'Saisissez une étiquette puis Entrée' },
  '添加': { 'zh-TW': '新增', en: 'Add', ja: '追加', es: 'Añadir', pt: 'Adicionar', de: 'Hinzufügen', fr: 'Ajouter' },
  '移除标签': { 'zh-TW': '移除標籤', en: 'Remove label', ja: 'ラベルを削除', es: 'Quitar etiqueta', pt: 'Remover rótulo', de: 'Beschriftung entfernen', fr: 'Supprimer l’étiquette' },
  '移除标签 {label}': { 'zh-TW': '移除標籤 {label}', en: 'Remove label {label}', ja: 'ラベル {label} を削除', es: 'Quitar etiqueta {label}', pt: 'Remover rótulo {label}', de: 'Beschriftung {label} entfernen', fr: 'Supprimer l’étiquette {label}' },
  '来自 XMind 的其他标记': { 'zh-TW': '來自 XMind 的其他標記', en: 'Other markers from XMind', ja: 'XMind からのその他のマーカー', es: 'Otros marcadores de XMind', pt: 'Outros marcadores do XMind', de: 'Weitere Marker aus XMind', fr: 'Autres marqueurs de XMind' },
  '还没有标记。点击上方图标即可添加或移除。': { 'zh-TW': '還沒有標記。點擊上方圖示即可新增或移除。', en: 'No markers yet. Click an icon above to add or remove one.', ja: 'マーカーはまだありません。上のアイコンをクリックして追加・削除できます。', es: 'Aún no hay marcadores. Haz clic en un icono de arriba para añadir o quitar.', pt: 'Ainda não há marcadores. Clique em um ícone acima para adicionar ou remover.', de: 'Noch keine Marker. Klicke oben auf ein Symbol, um einen hinzuzufügen oder zu entfernen.', fr: 'Aucun marqueur pour l’instant. Cliquez sur une icône ci-dessus pour en ajouter ou retirer.' },
  '箭头键': { 'zh-TW': '方向鍵', en: 'Arrow keys', ja: '矢印キー', es: 'Teclas de flecha', pt: 'Setas', de: 'Pfeiltasten', fr: 'Flèches' },
  '方向键': { 'zh-TW': '方向鍵', en: 'Arrow keys', ja: '矢印キー', es: 'Teclas de flecha', pt: 'Setas', de: 'Pfeiltasten', fr: 'Flèches' },
  '切换选中主题': { 'zh-TW': '切換選取的主題', en: 'Move selection between topics', ja: '選択トピックを移動', es: 'Cambiar el tema seleccionado', pt: 'Mover a seleção entre tópicos', de: 'Auswahl zwischen Themen wechseln', fr: 'Changer le thème sélectionné' },
  '折叠 / 展开': { 'zh-TW': '摺疊 / 展開', en: 'Collapse / expand', ja: '折りたたむ / 展開', es: 'Contraer / expandir', pt: 'Recolher / expandir', de: 'Ein-/ausklappen', fr: 'Replier / déplier' },
  '撤销 / 重做': { 'zh-TW': '復原 / 重做', en: 'Undo / redo', ja: '元に戻す / やり直す', es: 'Deshacer / rehacer', pt: 'Desfazer / refazer', de: 'Rückgängig / wiederholen', fr: 'Annuler / rétablir' },
  '保存 / 打开': { 'zh-TW': '儲存 / 開啟', en: 'Save / open', ja: '保存 / 開く', es: 'Guardar / abrir', pt: 'Salvar / abrir', de: 'Speichern / öffnen', fr: 'Enregistrer / ouvrir' },
  '新建脑图': { 'zh-TW': '新增腦圖', en: 'New mind map', ja: '新しいマインドマップ', es: 'Nuevo mapa mental', pt: 'Novo mapa mental', de: 'Neue Mindmap', fr: 'Nouvelle carte mentale' },
  '缩放画布': { 'zh-TW': '縮放畫布', en: 'Zoom canvas', ja: 'キャンバスをズーム', es: 'Zoom del lienzo', pt: 'Zoom da tela', de: 'Arbeitsfläche zoomen', fr: 'Zoomer le canevas' },
  '打开本帮助': { 'zh-TW': '開啟本說明', en: 'Open this help', ja: 'このヘルプを開く', es: 'Abrir esta ayuda', pt: 'Abrir esta ajuda', de: 'Diese Hilfe öffnen', fr: 'Ouvrir cette aide' },
  '/ 双击': { 'zh-TW': '/ 雙擊', en: '/ Double-click', ja: '/ ダブルクリック', es: '/ Doble clic', pt: '/ Duplo clique', de: '/ Doppelklick', fr: '/ Double-clic' },
  'Ctrl+滚轮': { 'zh-TW': 'Ctrl+滾輪', en: 'Ctrl+Wheel', ja: 'Ctrl+ホイール', es: 'Ctrl+rueda', pt: 'Ctrl+roda', de: 'Strg+Mausrad', fr: 'Ctrl+molette' },
  'Space': { 'zh-TW': 'Space', en: 'Space', ja: 'Space', es: 'Espacio', pt: 'Espaço', de: 'Leertaste', fr: 'Espace' },
  'Delete': { 'zh-TW': 'Delete', en: 'Delete', ja: 'Delete', es: 'Supr', pt: 'Delete', de: 'Entf', fr: 'Suppr' },

  // ---------- help modal ----------
  'MindMap · 功能说明与快捷键': { 'zh-TW': 'MindMap · 功能說明與快速鍵', en: 'MindMap · Feature Guide & Shortcuts', ja: 'MindMap · 機能説明とショートカット', es: 'MindMap · Guía de funciones y atajos', pt: 'MindMap · Guia de recursos e atalhos', de: 'MindMap · Funktionen & Tastenkürzel', fr: 'MindMap · Guide des fonctions et raccourcis' },
  '版本 v1.0.0.0 · byguo': { 'zh-TW': '版本 v1.0.0.0 · byguo', en: 'Version v1.0.0.0 · byguo', ja: 'バージョン v1.0.0.0 · byguo', es: 'Versión v1.0.0.0 · byguo', pt: 'Versão v1.0.0.0 · byguo', de: 'Version v1.0.0.0 · byguo', fr: 'Version v1.0.0.0 · byguo' },
  '功能说明': { 'zh-TW': '功能說明', en: 'Features', ja: '機能説明', es: 'Funciones', pt: 'Recursos', de: 'Funktionen', fr: 'Fonctionnalités' },
  '打开与保存': { 'zh-TW': '開啟與儲存', en: 'Open & save', ja: '開く・保存', es: 'Abrir y guardar', pt: 'Abrir e salvar', de: 'Öffnen & Speichern', fr: 'Ouvrir et enregistrer' },
  '打开 .xmind / .mmap 文件；保存时按原文件格式回存（.xmind → .xmind，.mmap → .mmap）；另存为可在菜单中选 .mmap 或 .xmind 转换格式，支持最近打开与关闭前未保存提醒。': { 'zh-TW': '開啟 .xmind / .mmap 檔案；儲存時依原檔案格式回存（.xmind → .xmind，.mmap → .mmap）；另存為可在選單中選 .mmap 或 .xmind 轉換格式，支援最近開啟與關閉前未儲存提醒。', en: 'Open .xmind / .mmap files; saving keeps the original format (.xmind → .xmind, .mmap → .mmap); Save As lets you convert between .mmap and .xmind, with recent files and an unsaved-changes reminder on close.', ja: '.xmind / .mmap ファイルを開き、保存時は元の形式のまま書き戻します（.xmind → .xmind、.mmap → .mmap）。名前を付けて保存では .mmap と .xmind を相互変換でき、最近使ったファイルと終了前の未保存リマインダーにも対応します。', es: 'Abre archivos .xmind / .mmap; guardar mantiene el formato original (.xmind → .xmind, .mmap → .mmap); «Guardar como» permite convertir entre .mmap y .xmind, con recientes y aviso de cambios sin guardar al cerrar.', pt: 'Abra arquivos .xmind / .mmap; salvar mantém o formato original (.xmind → .xmind, .mmap → .mmap); “Salvar como” converte entre .mmap e .xmind, com recentes e aviso de alterações não salvas ao fechar.', de: 'Öffnet .xmind-/.mmap-Dateien; Speichern behält das Originalformat bei (.xmind → .xmind, .mmap → .mmap); „Speichern unter“ konvertiert zwischen .mmap und .xmind – inklusive zuletzt geöffneter Dateien und Warnung vor dem Schließen.', fr: 'Ouvre les fichiers .xmind / .mmap ; l’enregistrement conserve le format d’origine (.xmind → .xmind, .mmap → .mmap) ; « Enregistrer sous » permet de convertir entre .mmap et .xmind, avec fichiers récents et rappel des modifications non enregistrées à la fermeture.' },
  '骨架与连线': { 'zh-TW': '骨架與連線', en: 'Skeletons & connectors', ja: 'スケルトンと接続線', es: 'Estructuras y conectores', pt: 'Estruturas e conectores', de: 'Strukturen & Verbindungen', fr: 'Structures et liaisons' },
  '5 种骨架模板（逻辑图左右、组织结构图、鱼骨图、括号图）；连线可选折线（默认）、曲线、直线。': { 'zh-TW': '5 種骨架範本（邏輯圖左右、組織結構圖、魚骨圖、括號圖）；連線可選折線（預設）、曲線、直線。', en: '5 skeleton templates (logic chart left/right, org chart, fishbone, brace map); connectors can be elbow (default), curved, or straight.', ja: '5 種類のスケルトンテンプレート（ロジック左右、組織図、フィッシュボーン、ブレース図）。接続線は折れ線（既定）・曲線・直線から選べます。', es: '5 plantillas de estructura (diagrama lógico izquierda/derecha, organigrama, espina de pescado, mapa de llaves); conectores ortogonales (predeterminado), curvos o rectos.', pt: '5 modelos de estrutura (diagrama lógico esquerda/direita, organograma, espinha de peixe, mapa de chaves); conectores ortogonais (padrão), curvos ou retos.', de: '5 Strukturvorlagen (Logikdiagramm links/rechts, Organigramm, Fischgräte, Klammerdiagramm); Verbindungen wahlweise rechtwinklig (Standard), kurvig oder gerade.', fr: '5 modèles de structure (diagramme logique gauche/droite, organigramme, arête de poisson, carte à accolades) ; liaisons coudées (par défaut), courbes ou droites.' },
  '主题与样式': { 'zh-TW': '主題與樣式', en: 'Topics & styling', ja: 'トピックとスタイル', es: 'Temas y estilos', pt: 'Tópicos e estilos', de: 'Themen & Gestaltung', fr: 'Thèmes et styles' },
  '双击或 F2 编辑标题，Tab / Enter 快速新建主题；支持节点形状、填充、文字颜色、备注与 4 套配色，界面可切换亮色 / 暗色主题。': { 'zh-TW': '雙擊或 F2 編輯標題，Tab / Enter 快速新增主題；支援節點形狀、填色、文字顏色、備註與 4 套配色，介面可切換淺色 / 深色主題。', en: 'Double-click or press F2 to edit titles; Tab / Enter create topics quickly. Node shapes, fills, text colors, notes, and 4 color schemes are supported, and the UI switches between light and dark themes.', ja: 'ダブルクリックまたは F2 でタイトルを編集し、Tab / Enter でトピックを素早く作成できます。ノードの形状、塗り、文字色、メモ、4 種類のカラースキームに対応し、UI はライト / ダークテーマを切り替えられます。', es: 'Doble clic o F2 para editar títulos; Tab / Enter crean temas rápidamente. Admite formas de nodo, rellenos, colores de texto, notas y 4 esquemas de color; la interfaz cambia entre tema claro y oscuro.', pt: 'Duplo clique ou F2 para editar títulos; Tab / Enter criam tópicos rapidamente. Suporta formas de nó, preenchimentos, cores de texto, notas e 4 esquemas de cores; a interface alterna entre tema claro e escuro.', de: 'Doppelklick oder F2 zum Bearbeiten von Titeln; Tab / Enter legen schnell Themen an. Knotenformen, Füllungen, Textfarben, Notizen und 4 Farbschemata werden unterstützt; die Oberfläche wechselt zwischen hellem und dunklem Design.', fr: 'Double-clic ou F2 pour modifier les titres ; Tab / Entrée créent rapidement des thèmes. Formes de nœud, remplissages, couleurs de texte, notes et 4 jeux de couleurs sont pris en charge ; l’interface bascule entre thème clair et sombre.' },
  '标记、标签与大纲': { 'zh-TW': '標記、標籤與大綱', en: 'Markers, labels & outline', ja: 'マーカー、ラベル、アウトライン', es: 'Marcadores, etiquetas y esquema', pt: 'Marcadores, rótulos e tópicos', de: 'Marker, Beschriftungen & Gliederung', fr: 'Marqueurs, étiquettes et plan' },
  '6 类共 54 个标记与自定义标签；右侧“大纲”页按层级列出全部主题，点击即可定位。': { 'zh-TW': '6 類共 54 個標記與自訂標籤；右側「大綱」頁依層級列出全部主題，點擊即可定位。', en: '54 built-in markers across 6 groups plus custom labels; the Outline tab lists every topic hierarchically and jumps to it on click.', ja: '6 カテゴリ計 54 個のマーカーとカスタムラベル。右側の「アウトライン」タブが全トピックを階層順に表示し、クリックで移動できます。', es: '54 marcadores en 6 grupos y etiquetas personalizadas; la pestaña «Esquema» lista todos los temas por jerarquía y salta a ellos al hacer clic.', pt: '54 marcadores em 6 grupos e rótulos personalizados; a aba “Tópicos” lista todos os tópicos por hierarquia e vai até eles com um clique.', de: '54 Marker in 6 Gruppen sowie eigene Beschriftungen; die Registerkarte „Gliederung“ listet alle Themen hierarchisch und springt per Klick dorthin.', fr: '54 marqueurs répartis en 6 groupes et étiquettes personnalisées ; l’onglet « Plan » liste tous les thèmes par hiérarchie et y accède au clic.' },
  '整图导出 PNG（1x / 2x / 3x，白底或透明）或 Excel（每层一列、每叶子一行，默认纵向合并为树状结构）。': { 'zh-TW': '整圖匯出 PNG（1x / 2x / 3x，白底或透明）或 Excel（每層一欄、每葉子一列，預設縱向合併為樹狀結構）。', en: 'Export the whole map to PNG (1x / 2x / 3x, white or transparent) or Excel (one column per level, one row per leaf, merged vertically into a tree by default).', ja: '全体を PNG（1x / 2x / 3x、白背景または透明）または Excel（1 階層 1 列、末端 1 行、既定で縦方向に結合してツリー状）へ書き出します。', es: 'Exporta todo el mapa a PNG (1x / 2x / 3x, fondo blanco o transparente) o Excel (una columna por nivel, una fila por hoja, combinado verticalmente en árbol por defecto).', pt: 'Exporta o mapa completo para PNG (1x / 2x / 3x, fundo branco ou transparente) ou Excel (uma coluna por nível, uma linha por folha, mesclado verticalmente em árvore por padrão).', de: 'Exportiert die gesamte Karte als PNG (1x / 2x / 3x, weiß oder transparent) oder Excel (eine Spalte pro Ebene, eine Zeile pro Blatt, standardmäßig vertikal zu einer Baumstruktur verbunden).', fr: 'Exporte toute la carte en PNG (1x / 2x / 3x, fond blanc ou transparent) ou Excel (une colonne par niveau, une ligne par feuille, fusion verticale en arborescence par défaut).' },
  'AI 助手（可选）': { 'zh-TW': 'AI 助理（選用）', en: 'AI assistant (optional)', ja: 'AI アシスタント（任意）', es: 'Asistente de IA (opcional)', pt: 'Assistente de IA (opcional)', de: 'KI-Assistent (optional)', fr: 'Assistant IA (facultatif)' },
  '在“文件 → AI API 设置”填写兼容接口；可将文本整理为脑图、把大纲写成文章，或本地生成大纲。': { 'zh-TW': '在「檔案 → AI API 設定」填寫相容介面；可將文字整理為腦圖、把大綱寫成文章，或本機產生大綱。', en: 'Configure a compatible endpoint under “File → AI API Settings”; turn text into a mind map, expand an outline into an article, or generate an outline locally.', ja: '「ファイル → AI API 設定」で互換 API を設定します。テキストをマインドマップに整理したり、アウトラインから記事を生成したり、ローカルでアウトラインを作成できます。', es: 'Configura una API compatible en «Archivo → Configuración de API de IA»; convierte texto en un mapa mental, redacta un artículo a partir del esquema o genera un esquema local.', pt: 'Configure uma API compatível em “Arquivo → Configurações da API de IA”; transforme texto em mapa mental, escreva um artigo a partir do roteiro ou gere um roteiro localmente.', de: 'Kompatible Schnittstelle unter „Datei → KI-API-Einstellungen“ einrichten; Text in eine Mindmap umwandeln, eine Gliederung zu einem Artikel ausbauen oder lokal eine Gliederung erzeugen.', fr: 'Configurez une API compatible dans « Fichier → Paramètres de l’API IA » ; transformez du texte en carte mentale, rédigez un article à partir d’un plan ou générez un plan localement.' },
  '常用快捷键': { 'zh-TW': '常用快速鍵', en: 'Common shortcuts', ja: 'よく使うショートカット', es: 'Atajos frecuentes', pt: 'Atalhos comuns', de: 'Häufige Tastenkürzel', fr: 'Raccourcis courants' },

  // ---------- modals ----------
  '文件关联设置': { 'zh-TW': '檔案關聯設定', en: 'File associations', ja: 'ファイルの関連付け', es: 'Asociación de archivos', pt: 'Associação de arquivos', de: 'Dateizuordnungen', fr: 'Associations de fichiers' },
  '将 MindMap 注册为双击打开以下文件的程序（写入当前用户注册表，无需管理员权限）。': { 'zh-TW': '將 MindMap 註冊為雙擊開啟以下檔案的程式（寫入目前使用者登錄檔，無需管理員權限）。', en: 'Register MindMap to open the following file types on double-click (written to the current user registry; no administrator rights required).', ja: '以下のファイルをダブルクリックで開くプログラムとして MindMap を登録します（現在のユーザーのレジストリに書き込み、管理者権限は不要）。', es: 'Registra MindMap para abrir estos tipos de archivo con doble clic (se escribe en el registro del usuario actual; no requiere permisos de administrador).', pt: 'Registra o MindMap para abrir estes tipos de arquivo com duplo clique (grava no registro do usuário atual; não requer administrador).', de: 'Registriert MindMap zum Öffnen der folgenden Dateitypen per Doppelklick (Schreibzugriff auf die Benutzerregistrierung, keine Administratorrechte nötig).', fr: 'Enregistre MindMap pour ouvrir les types de fichiers suivants par double-clic (écrit dans le registre de l’utilisateur actuel, sans droits administrateur).' },
  '注册打开 .mmap 文件（默认开启）': { 'zh-TW': '註冊開啟 .mmap 檔案（預設開啟）', en: 'Register to open .mmap files (on by default)', ja: '.mmap ファイルを開くよう登録（既定でオン）', es: 'Registrar para abrir archivos .mmap (activado por defecto)', pt: 'Registrar para abrir arquivos .mmap (ativado por padrão)', de: 'Für .mmap-Dateien registrieren (standardmäßig aktiv)', fr: 'Enregistrer pour ouvrir les fichiers .mmap (activé par défaut)' },
  '注册打开 .xmind 文件': { 'zh-TW': '註冊開啟 .xmind 檔案', en: 'Register to open .xmind files', ja: '.xmind ファイルを開くよう登録', es: 'Registrar para abrir archivos .xmind', pt: 'Registrar para abrir arquivos .xmind', de: 'Für .xmind-Dateien registrieren', fr: 'Enregistrer pour ouvrir les fichiers .xmind' },
  '仅桌面版支持文件关联设置。': { 'zh-TW': '僅桌面版支援檔案關聯設定。', en: 'File associations are only available in the desktop app.', ja: 'ファイルの関連付けはデスクトップ版でのみ利用できます。', es: 'La asociación de archivos solo está disponible en la versión de escritorio.', pt: 'A associação de arquivos só está disponível no aplicativo para desktop.', de: 'Dateizuordnungen sind nur in der Desktop-App verfügbar.', fr: 'Les associations de fichiers ne sont disponibles que dans la version bureau.' },
  '仅桌面版支持文件关联设置': { 'zh-TW': '僅桌面版支援檔案關聯設定', en: 'File associations are only available in the desktop app', ja: 'ファイルの関連付けはデスクトップ版でのみ利用できます', es: 'La asociación de archivos solo está disponible en la versión de escritorio', pt: 'A associação de arquivos só está disponível no aplicativo para desktop', de: 'Dateizuordnungen sind nur in der Desktop-App verfügbar', fr: 'Les associations de fichiers ne sont disponibles que dans la version bureau' },
  '取消': { 'zh-TW': '取消', en: 'Cancel', ja: 'キャンセル', es: 'Cancelar', pt: 'Cancelar', de: 'Abbrechen', fr: 'Annuler' },
  '应用': { 'zh-TW': '套用', en: 'Apply', ja: '適用', es: 'Aplicar', pt: 'Aplicar', de: 'Anwenden', fr: 'Appliquer' },
  'AI API 设置': { 'zh-TW': 'AI API 設定', en: 'AI API settings', ja: 'AI API 設定', es: 'Configuración de API de IA', pt: 'Configurações da API de IA', de: 'KI-API-Einstellungen', fr: 'Paramètres de l’API IA' },
  '兼容 OpenAI Chat Completions 接口（含本地 Ollama 等）。设置仅保存在本机，不会写入脑图文件。': { 'zh-TW': '相容 OpenAI Chat Completions 介面（含本機 Ollama 等）。設定僅儲存在本機，不會寫入腦圖檔案。', en: 'Works with OpenAI Chat Completions–compatible endpoints (including local Ollama). Settings are stored only on this device and never written into map files.', ja: 'OpenAI Chat Completions 互換 API（ローカルの Ollama など）に対応。設定はこの端末にのみ保存され、マップファイルには書き込まれません。', es: 'Compatible con API OpenAI Chat Completions (incluido Ollama local). La configuración solo se guarda en este equipo y nunca se escribe en los archivos del mapa.', pt: 'Compatível com APIs OpenAI Chat Completions (incluindo Ollama local). As configurações ficam salvas apenas neste dispositivo e nunca são gravadas nos arquivos do mapa.', de: 'Kompatibel mit OpenAI-Chat-Completions-Schnittstellen (inkl. lokalem Ollama). Einstellungen werden nur lokal gespeichert und nie in Kartendateien geschrieben.', fr: 'Compatible avec les API OpenAI Chat Completions (y compris Ollama en local). Les paramètres restent sur cet appareil et ne sont jamais écrits dans les fichiers de carte.' },
  '接口地址': { 'zh-TW': '介面網址', en: 'Endpoint URL', ja: 'エンドポイント URL', es: 'URL del endpoint', pt: 'URL do endpoint', de: 'Endpunkt-URL', fr: 'URL de l’API' },
  '模型': { 'zh-TW': '模型', en: 'Model', ja: 'モデル', es: 'Modelo', pt: 'Modelo', de: 'Modell', fr: 'Modèle' },
  '显示': { 'zh-TW': '顯示', en: 'Show', ja: '表示', es: 'Mostrar', pt: 'Mostrar', de: 'Anzeigen', fr: 'Afficher' },
  '隐藏': { 'zh-TW': '隱藏', en: 'Hide', ja: '隠す', es: 'Ocultar', pt: 'Ocultar', de: 'Ausblenden', fr: 'Masquer' },
  '测试连接': { 'zh-TW': '測試連線', en: 'Test connection', ja: '接続テスト', es: 'Probar conexión', pt: 'Testar conexão', de: 'Verbindung testen', fr: 'Tester la connexion' },
  '未保存的修改': { 'zh-TW': '未儲存的修改', en: 'Unsaved changes', ja: '保存されていない変更', es: 'Cambios sin guardar', pt: 'Alterações não salvas', de: 'Ungespeicherte Änderungen', fr: 'Modifications non enregistrées' },
  '当前脑图有未保存的修改，关闭前是否保存？': { 'zh-TW': '目前腦圖有未儲存的修改，關閉前是否儲存？', en: 'The current mind map has unsaved changes. Save before closing?', ja: '現在のマインドマップに保存されていない変更があります。閉じる前に保存しますか？', es: 'El mapa actual tiene cambios sin guardar. ¿Guardar antes de cerrar?', pt: 'O mapa atual tem alterações não salvas. Salvar antes de fechar?', de: 'Die aktuelle Mindmap enthält ungespeicherte Änderungen. Vor dem Schließen speichern?', fr: 'La carte actuelle contient des modifications non enregistrées. Enregistrer avant de fermer ?' },
  '不保存': { 'zh-TW': '不儲存', en: 'Don’t save', ja: '保存しない', es: 'No guardar', pt: 'Não salvar', de: 'Nicht speichern', fr: 'Ne pas enregistrer' },

  // ---------- dynamic UI & status ----------
  '新主题': { 'zh-TW': '新主題', en: 'New topic', ja: '新しいトピック', es: 'Nuevo tema', pt: 'Novo tópico', de: 'Neues Thema', fr: 'Nouveau thème' },
  '未命名主题': { 'zh-TW': '未命名主題', en: 'Untitled topic', ja: '無題のトピック', es: 'Tema sin título', pt: 'Tópico sem título', de: 'Unbenanntes Thema', fr: 'Thème sans titre' },
  '未命名': { 'zh-TW': '未命名', en: 'Untitled', ja: '無題', es: 'Sin título', pt: 'Sem título', de: 'Unbenannt', fr: 'Sans titre' },
  '未命名文件': { 'zh-TW': '未命名檔案', en: 'Untitled file', ja: '無題のファイル', es: 'Archivo sin título', pt: 'Arquivo sem título', de: 'Unbenannte Datei', fr: 'Fichier sans titre' },
  '未命名.xmind': { 'zh-TW': '未命名.xmind', en: 'Untitled.xmind', ja: '無題.xmind', es: 'Sin título.xmind', pt: 'Sem título.xmind', de: 'Unbenannt.xmind', fr: 'Sans titre.xmind' },
  '中心主题': { 'zh-TW': '中心主題', en: 'Central topic', ja: '中心トピック', es: 'Tema central', pt: 'Tópico central', de: 'Zentrales Thema', fr: 'Thème central' },
  '画布 {n}': { 'zh-TW': '畫布 {n}', en: 'Canvas {n}', ja: 'キャンバス {n}', es: 'Lienzo {n}', pt: 'Tela {n}', de: 'Arbeitsfläche {n}', fr: 'Canevas {n}' },
  '脑图': { 'zh-TW': '腦圖', en: 'Mind map', ja: 'マインドマップ', es: 'Mapa mental', pt: 'Mapa mental', de: 'Mindmap', fr: 'Carte mentale' },
  '一级分支': { 'zh-TW': '一級分支', en: 'Level 1 branch', ja: '第 1 階層の分岐', es: 'Rama de nivel 1', pt: 'Ramo de nível 1', de: 'Zweig der Ebene 1', fr: 'Branche de niveau 1' },
  '二级主题': { 'zh-TW': '二級主題', en: 'Level 2 topic', ja: '第 2 階層のトピック', es: 'Tema de nivel 2', pt: 'Tópico de nível 2', de: 'Thema der Ebene 2', fr: 'Thème de niveau 2' },
  '三级主题': { 'zh-TW': '三級主題', en: 'Level 3 topic', ja: '第 3 階層のトピック', es: 'Tema de nivel 3', pt: 'Tópico de nível 3', de: 'Thema der Ebene 3', fr: 'Thème de niveau 3' },
  '四级主题': { 'zh-TW': '四級主題', en: 'Level 4 topic', ja: '第 4 階層のトピック', es: 'Tema de nivel 4', pt: 'Tópico de nível 4', de: 'Thema der Ebene 4', fr: 'Thème de niveau 4' },
  '五级主题': { 'zh-TW': '五級主題', en: 'Level 5 topic', ja: '第 5 階層のトピック', es: 'Tema de nivel 5', pt: 'Tópico de nível 5', de: 'Thema der Ebene 5', fr: 'Thème de niveau 5' },
  '六级主题': { 'zh-TW': '六級主題', en: 'Level 6 topic', ja: '第 6 階層のトピック', es: 'Tema de nivel 6', pt: 'Tópico de nível 6', de: 'Thema der Ebene 6', fr: 'Thème de niveau 6' },
  '七级主题': { 'zh-TW': '七級主題', en: 'Level 7 topic', ja: '第 7 階層のトピック', es: 'Tema de nivel 7', pt: 'Tópico de nível 7', de: 'Thema der Ebene 7', fr: 'Thème de niveau 7' },
  '八级主题': { 'zh-TW': '八級主題', en: 'Level 8 topic', ja: '第 8 階層のトピック', es: 'Tema de nivel 8', pt: 'Tópico de nível 8', de: 'Thema der Ebene 8', fr: 'Thème de niveau 8' },
  '九级主题': { 'zh-TW': '九級主題', en: 'Level 9 topic', ja: '第 9 階層のトピック', es: 'Tema de nivel 9', pt: 'Tópico de nível 9', de: 'Thema der Ebene 9', fr: 'Thème de niveau 9' },
  '十级主题': { 'zh-TW': '十級主題', en: 'Level 10 topic', ja: '第 10 階層のトピック', es: 'Tema de nivel 10', pt: 'Tópico de nível 10', de: 'Thema der Ebene 10', fr: 'Thème de niveau 10' },
  '一级主题': { 'zh-TW': '一級主題', en: 'Level 1 topic', ja: '第 1 階層のトピック', es: 'Tema de nivel 1', pt: 'Tópico de nível 1', de: 'Thema der Ebene 1', fr: 'Thème de niveau 1' },
  '{n} 级主题': { 'zh-TW': '{n} 級主題', en: 'Level {n} topic', ja: '第 {n} 階層のトピック', es: 'Tema de nivel {n}', pt: 'Tópico de nível {n}', de: 'Thema der Ebene {n}', fr: 'Thème de niveau {n}' },
  '{n} 个主题': { 'zh-TW': '{n} 個主題', en: '{n} topics', ja: '{n} 件のトピック', es: '{n} temas', pt: '{n} tópicos', de: '{n} Themen', fr: '{n} thèmes' },
  '（可见 {n}）': { 'zh-TW': '（可見 {n}）', en: ' ({n} visible)', ja: '（表示 {n} 件）', es: ' ({n} visibles)', pt: ' ({n} visíveis)', de: ' ({n} sichtbar)', fr: ' ({n} visibles)' },
  '主题 {n}': { 'zh-TW': '主題 {n}', en: 'Topics: {n}', ja: 'トピック {n}', es: 'Temas: {n}', pt: 'Tópicos: {n}', de: 'Themen: {n}', fr: 'Thèmes : {n}' },
  ' · 可见 {n}': { 'zh-TW': ' · 可見 {n}', en: ' · {n} visible', ja: ' · 表示 {n} 件', es: ' · {n} visibles', pt: ' · {n} visíveis', de: ' · {n} sichtbar', fr: ' · {n} visibles' },
  '骨架：{skeleton} · 连接：{line}': { 'zh-TW': '骨架：{skeleton} · 連接：{line}', en: 'Skeleton: {skeleton} · Connector: {line}', ja: 'スケルトン：{skeleton} · 接続線：{line}', es: 'Estructura: {skeleton} · Conector: {line}', pt: 'Estrutura: {skeleton} · Conector: {line}', de: 'Struktur: {skeleton} · Verbindung: {line}', fr: 'Structure : {skeleton} · Liaison : {line}' },
  '{n} 个': { 'zh-TW': '{n} 個', en: '{n}', ja: '{n} 件', es: '{n}', pt: '{n}', de: '{n}', fr: '{n}' },
  '{n} 个（已折叠）': { 'zh-TW': '{n} 個（已摺疊）', en: '{n} (collapsed)', ja: '{n} 件（折りたたみ）', es: '{n} (contraídos)', pt: '{n} (recolhidos)', de: '{n} (eingeklappt)', fr: '{n} (repliés)' },
  '{first} → {last} · {rows} 行': { 'zh-TW': '{first} → {last} · {rows} 列', en: '{first} → {last} · {rows} rows', ja: '{first} → {last} · {rows} 行', es: '{first} → {last} · {rows} filas', pt: '{first} → {last} · {rows} linhas', de: '{first} → {last} · {rows} Zeilen', fr: '{first} → {last} · {rows} lignes' },
  '空': { 'zh-TW': '空', en: 'Empty', ja: '空', es: 'Vacío', pt: 'Vazio', de: 'Leer', fr: 'Vide' },
  '当前画布没有可导出的主题': { 'zh-TW': '目前畫布沒有可匯出的主題', en: 'No topics to export on the current canvas', ja: '現在のキャンバスに書き出せるトピックがありません', es: 'No hay temas que exportar en el lienzo actual', pt: 'Não há tópicos para exportar na tela atual', de: 'Auf der aktuellen Arbeitsfläche gibt es keine exportierbaren Themen', fr: 'Aucun thème à exporter sur le canevas actuel' },
  '没有可撤销的操作': { 'zh-TW': '沒有可復原的操作', en: 'Nothing to undo', ja: '元に戻せる操作はありません', es: 'No hay nada que deshacer', pt: 'Nada para desfazer', de: 'Nichts rückgängig zu machen', fr: 'Rien à annuler' },
  '已撤销': { 'zh-TW': '已復原', en: 'Undone', ja: '元に戻しました', es: 'Deshecho', pt: 'Desfeito', de: 'Rückgängig gemacht', fr: 'Annulé' },
  '没有可重做的操作': { 'zh-TW': '沒有可重做的操作', en: 'Nothing to redo', ja: 'やり直せる操作はありません', es: 'No hay nada que rehacer', pt: 'Nada para refazer', de: 'Nichts wiederherzustellen', fr: 'Rien à rétablir' },
  '已重做': { 'zh-TW': '已重做', en: 'Redone', ja: 'やり直しました', es: 'Rehecho', pt: 'Refeito', de: 'Wiederholt', fr: 'Rétabli' },
  '主题已更新': { 'zh-TW': '主題已更新', en: 'Topic updated', ja: 'トピックを更新しました', es: 'Tema actualizado', pt: 'Tópico atualizado', de: 'Thema aktualisiert', fr: 'Thème mis à jour' },
  '根主题不能删除': { 'zh-TW': '根主題不能刪除', en: 'The root topic cannot be deleted', ja: 'ルートトピックは削除できません', es: 'No se puede eliminar el tema raíz', pt: 'O tópico raiz não pode ser excluído', de: 'Das Wurzelthema kann nicht gelöscht werden', fr: 'Le thème racine ne peut pas être supprimé' },
  '已删除主题': { 'zh-TW': '已刪除主題', en: 'Topic deleted', ja: 'トピックを削除しました', es: 'Tema eliminado', pt: 'Tópico excluído', de: 'Thema gelöscht', fr: 'Thème supprimé' },
  '标签已存在': { 'zh-TW': '標籤已存在', en: 'Label already exists', ja: 'ラベルは既に存在します', es: 'La etiqueta ya existe', pt: 'O rótulo já existe', de: 'Beschriftung existiert bereits', fr: 'L’étiquette existe déjà' },
  '发生错误': { 'zh-TW': '發生錯誤', en: 'An error occurred', ja: 'エラーが発生しました', es: 'Se produjo un error', pt: 'Ocorreu um erro', de: 'Ein Fehler ist aufgetreten', fr: 'Une erreur s’est produite' },
  '已切换为暗色主题': { 'zh-TW': '已切換為深色主題', en: 'Switched to dark theme', ja: 'ダークテーマに切り替えました', es: 'Tema oscuro activado', pt: 'Tema escuro ativado', de: 'Dunkles Design aktiviert', fr: 'Thème sombre activé' },
  '已切换为亮色主题': { 'zh-TW': '已切換為淺色主題', en: 'Switched to light theme', ja: 'ライトテーマに切り替えました', es: 'Tema claro activado', pt: 'Tema claro ativado', de: 'Helles Design aktiviert', fr: 'Thème clair activé' },
  '画布背景：{name}': { 'zh-TW': '畫布背景：{name}', en: 'Canvas background: {name}', ja: 'キャンバスの背景：{name}', es: 'Fondo del lienzo: {name}', pt: 'Fundo da tela: {name}', de: 'Arbeitsflächenhintergrund: {name}', fr: 'Fond du canevas : {name}' },
  '骨架：{name}': { 'zh-TW': '骨架：{name}', en: 'Skeleton: {name}', ja: 'スケルトン：{name}', es: 'Estructura: {name}', pt: 'Estrutura: {name}', de: 'Struktur: {name}', fr: 'Structure : {name}' },
  '连线样式：{line}': { 'zh-TW': '連線樣式：{line}', en: 'Line style: {line}', ja: '接続線のスタイル：{line}', es: 'Estilo de línea: {line}', pt: 'Estilo da linha: {line}', de: 'Linienstil: {line}', fr: 'Style de liaison : {line}' },
  '配色方案：{theme}': { 'zh-TW': '配色方案：{theme}', en: 'Color scheme: {theme}', ja: 'カラースキーム：{theme}', es: 'Esquema de color: {theme}', pt: 'Esquema de cores: {theme}', de: 'Farbschema: {theme}', fr: 'Jeu de couleurs : {theme}' },
  '暂无最近打开': { 'zh-TW': '暫無最近開啟', en: 'No recent files', ja: '最近使ったファイルはありません', es: 'No hay archivos recientes', pt: 'Nenhum arquivo recente', de: 'Keine zuletzt geöffneten Dateien', fr: 'Aucun fichier récent' },
  '该记录缺少文件路径': { 'zh-TW': '該記錄缺少檔案路徑', en: 'This entry has no file path', ja: 'この項目にはファイルパスがありません', es: 'Esta entrada no tiene ruta de archivo', pt: 'Este item não tem caminho de arquivo', de: 'Dieser Eintrag hat keinen Dateipfad', fr: 'Cette entrée n’a pas de chemin de fichier' },
  '浏览器预览模式无法直接读取本地路径，请使用“文件 → 打开”选择文件': { 'zh-TW': '瀏覽器預覽模式無法直接讀取本機路徑，請使用「檔案 → 開啟」選擇檔案', en: 'Browser preview cannot read local paths directly; use “File → Open” to pick a file.', ja: 'ブラウザプレビューではローカルパスを直接読み込めません。「ファイル → 開く」からファイルを選択してください。', es: 'La vista previa del navegador no puede leer rutas locales directamente; usa «Archivo → Abrir» para elegir un archivo.', pt: 'A visualização no navegador não lê caminhos locais diretamente; use “Arquivo → Abrir” para escolher um arquivo.', de: 'Die Browser-Vorschau kann lokale Pfade nicht direkt lesen; bitte „Datei → Öffnen“ verwenden.', fr: 'L’aperçu navigateur ne peut pas lire directement les chemins locaux ; utilisez « Fichier → Ouvrir » pour choisir un fichier.' },
  'XMind 已打开：{name}': { 'zh-TW': '已開啟 XMind：{name}', en: 'XMind opened: {name}', ja: 'XMind を開きました：{name}', es: 'XMind abierto: {name}', pt: 'XMind aberto: {name}', de: 'XMind geöffnet: {name}', fr: 'XMind ouvert : {name}' },
  '已打开：{name}': { 'zh-TW': '已開啟：{name}', en: 'Opened: {name}', ja: '開きました：{name}', es: 'Abierto: {name}', pt: 'Aberto: {name}', de: 'Geöffnet: {name}', fr: 'Ouvert : {name}' },
  'XMind 已打开：{topics} 个主题、{sheets} 个画布{warn}': { 'zh-TW': '已開啟 XMind：{topics} 個主題、{sheets} 個畫布{warn}', en: 'XMind opened: {topics} topics, {sheets} canvases{warn}', ja: 'XMind を開きました：トピック {topics} 件、キャンバス {sheets} 件{warn}', es: 'XMind abierto: {topics} temas, {sheets} lienzos{warn}', pt: 'XMind aberto: {topics} tópicos, {sheets} telas{warn}', de: 'XMind geöffnet: {topics} Themen, {sheets} Arbeitsflächen{warn}', fr: 'XMind ouvert : {topics} thèmes, {sheets} canevas{warn}' },
  '旧版 XMind 已打开：{topics} 个主题、{sheets} 个画布{warn}': { 'zh-TW': '已開啟舊版 XMind：{topics} 個主題、{sheets} 個畫布{warn}', en: 'Legacy XMind opened: {topics} topics, {sheets} canvases{warn}', ja: '旧版 XMind を開きました：トピック {topics} 件、キャンバス {sheets} 件{warn}', es: 'XMind antiguo abierto: {topics} temas, {sheets} lienzos{warn}', pt: 'XMind antigo aberto: {topics} tópicos, {sheets} telas{warn}', de: 'Älteres XMind geöffnet: {topics} Themen, {sheets} Arbeitsflächen{warn}', fr: 'XMind ancien ouvert : {topics} thèmes, {sheets} canevas{warn}' },
  '（{warnings}）': { 'zh-TW': '（{warnings}）', en: ' ({warnings})', ja: '（{warnings}）', es: ' ({warnings})', pt: ' ({warnings})', de: ' ({warnings})', fr: ' ({warnings})' },
  '；': { 'zh-TW': '；', en: '; ', ja: '；', es: '; ', pt: '; ', de: '; ', fr: ' ; ' },
  '、': { 'zh-TW': '、', en: ', ', ja: '、', es: ', ', pt: ', ', de: ', ', fr: ', ' },
  '已新建脑图，直接输入中心主题': { 'zh-TW': '已新增腦圖，直接輸入中心主題', en: 'New mind map created; type the central topic', ja: '新しいマインドマップを作成しました。中心トピックを入力してください', es: 'Mapa mental nuevo creado; escribe el tema central', pt: 'Novo mapa mental criado; digite o tópico central', de: 'Neue Mindmap erstellt; zentrales Thema eingeben', fr: 'Nouvelle carte mentale créée ; saisissez le thème central' },
  'XMind 文件': { 'zh-TW': 'XMind 檔案', en: 'XMind file', ja: 'XMind ファイル', es: 'Archivo XMind', pt: 'Arquivo XMind', de: 'XMind-Datei', fr: 'Fichier XMind' },
  'MindMap 文件': { 'zh-TW': 'MindMap 檔案', en: 'MindMap file', ja: 'MindMap ファイル', es: 'Archivo MindMap', pt: 'Arquivo MindMap', de: 'MindMap-Datei', fr: 'Fichier MindMap' },
  '已保存：{name}': { 'zh-TW': '已儲存：{name}', en: 'Saved: {name}', ja: '保存しました：{name}', es: 'Guardado: {name}', pt: 'Salvo: {name}', de: 'Gespeichert: {name}', fr: 'Enregistré : {name}' },
  'XMind 已保存：{name}': { 'zh-TW': '已儲存 XMind：{name}', en: 'XMind saved: {name}', ja: 'XMind を保存しました：{name}', es: 'XMind guardado: {name}', pt: 'XMind salvo: {name}', de: 'XMind gespeichert: {name}', fr: 'XMind enregistré : {name}' },
  '已保存为 {name}': { 'zh-TW': '已儲存為 {name}', en: 'Saved as {name}', ja: '{name} として保存しました', es: 'Guardado como {name}', pt: 'Salvo como {name}', de: 'Gespeichert als {name}', fr: 'Enregistré sous {name}' },
  '已取消另存': { 'zh-TW': '已取消另存', en: 'Save As cancelled', ja: '名前を付けて保存をキャンセルしました', es: 'Guardar como cancelado', pt: 'Salvar como cancelado', de: 'Speichern unter abgebrochen', fr: 'Enregistrer sous annulé' },
  '已另存为 {name}（当前文件保持不变）': { 'zh-TW': '已另存為 {name}（目前檔案保持不變）', en: 'Saved as {name} (current file unchanged)', ja: '{name} として保存しました（現在のファイルは変更されません）', es: 'Guardado como {name} (el archivo actual no cambia)', pt: 'Salvo como {name} (o arquivo atual permanece inalterado)', de: 'Gespeichert als {name} (aktuelle Datei bleibt unverändert)', fr: 'Enregistré sous {name} (le fichier actuel reste inchangé)' },
  '已切换到画布：{title}': { 'zh-TW': '已切換到畫布：{title}', en: 'Switched to canvas: {title}', ja: 'キャンバスを切り替えました：{title}', es: 'Lienzo cambiado a: {title}', pt: 'Tela alterada para: {title}', de: 'Zu Arbeitsfläche gewechselt: {title}', fr: 'Canevas changé : {title}' },
  '正在生成 PNG…': { 'zh-TW': '正在產生 PNG…', en: 'Generating PNG…', ja: 'PNG を生成中…', es: 'Generando PNG…', pt: 'Gerando PNG…', de: 'PNG wird erstellt…', fr: 'Génération du PNG…' },
  '已取消导出': { 'zh-TW': '已取消匯出', en: 'Export cancelled', ja: '書き出しをキャンセルしました', es: 'Exportación cancelada', pt: 'Exportação cancelada', de: 'Export abgebrochen', fr: 'Exportation annulée' },
  '已导出 {filename}（{width}×{height}，{size} KB）': { 'zh-TW': '已匯出 {filename}（{width}×{height}，{size} KB）', en: 'Exported {filename} ({width}×{height}, {size} KB)', ja: '{filename} を書き出しました（{width}×{height}、{size} KB）', es: 'Exportado {filename} ({width}×{height}, {size} KB)', pt: 'Exportado {filename} ({width}×{height}, {size} KB)', de: '{filename} exportiert ({width}×{height}, {size} KB)', fr: '{filename} exporté ({width}×{height}, {size} Ko)' },
  'Excel 工作簿': { 'zh-TW': 'Excel 活頁簿', en: 'Excel workbook', ja: 'Excel ブック', es: 'Libro de Excel', pt: 'Pasta de trabalho do Excel', de: 'Excel-Arbeitsmappe', fr: 'Classeur Excel' },
  '已导出 {filename}（{rows} 行、{cols} 列）': { 'zh-TW': '已匯出 {filename}（{rows} 列、{cols} 欄）', en: 'Exported {filename} ({rows} rows, {cols} columns)', ja: '{filename} を書き出しました（{rows} 行、{cols} 列）', es: 'Exportado {filename} ({rows} filas, {cols} columnas)', pt: 'Exportado {filename} ({rows} linhas, {cols} colunas)', de: '{filename} exportiert ({rows} Zeilen, {cols} Spalten)', fr: '{filename} exporté ({rows} lignes, {cols} colonnes)' },
  '请先粘贴要整理的文本': { 'zh-TW': '請先貼上要整理的文字', en: 'Paste the text to organize first', ja: 'まず整理するテキストを貼り付けてください', es: 'Primero pega el texto que quieres organizar', pt: 'Cole primeiro o texto a organizar', de: 'Bitte zuerst den zu ordnenden Text einfügen', fr: 'Collez d’abord le texte à organiser' },
  '正在把文本整理为脑图…': { 'zh-TW': '正在把文字整理為腦圖…', en: 'Turning text into a mind map…', ja: 'テキストをマインドマップに整理中…', es: 'Convirtiendo el texto en mapa mental…', pt: 'Transformando o texto em mapa mental…', de: 'Text wird in eine Mindmap umgewandelt…', fr: 'Transformation du texte en carte mentale…' },
  'AI 生成脑图': { 'zh-TW': 'AI 產生腦圖', en: 'AI generated mind map', ja: 'AI 生成マインドマップ', es: 'Mapa mental generado por IA', pt: 'Mapa mental gerado por IA', de: 'KI-generierte Mindmap', fr: 'Carte mentale générée par IA' },
  'AI 生成脑图：{name}': { 'zh-TW': 'AI 產生腦圖：{name}', en: 'AI generated mind map: {name}', ja: 'AI 生成マインドマップ：{name}', es: 'Mapa mental generado por IA: {name}', pt: 'Mapa mental gerado por IA: {name}', de: 'KI-generierte Mindmap: {name}', fr: 'Carte mentale générée par IA : {name}' },
  '已生成 {count} 个主题：“{title}”': { 'zh-TW': '已產生 {count} 個主題：「{title}」', en: 'Generated {count} topics: “{title}”', ja: '{count} 件のトピックを生成しました：「{title}」', es: 'Generados {count} temas: «{title}»', pt: 'Gerados {count} tópicos: “{title}”', de: '{count} Themen erstellt: „{title}“', fr: '{count} thèmes générés : « {title} »' },
  '已按层级生成大纲（本地，{lines} 行）': { 'zh-TW': '已依層級產生大綱（本機，{lines} 列）', en: 'Outline generated locally ({lines} lines)', ja: '階層順のアウトラインを生成しました（ローカル、{lines} 行）', es: 'Esquema generado localmente ({lines} líneas)', pt: 'Tópicos gerados localmente ({lines} linhas)', de: 'Gliederung lokal erstellt ({lines} Zeilen)', fr: 'Plan généré localement ({lines} lignes)' },
  '正在根据大纲生成文章…': { 'zh-TW': '正在依大綱產生文章…', en: 'Writing an article from the outline…', ja: 'アウトラインから記事を生成中…', es: 'Redactando un artículo a partir del esquema…', pt: 'Escrevendo um artigo a partir do roteiro…', de: 'Artikel wird aus der Gliederung erstellt…', fr: 'Rédaction d’un article à partir du plan…' },
  'AI 文章已生成': { 'zh-TW': 'AI 文章已產生', en: 'AI article generated', ja: 'AI 記事を生成しました', es: 'Artículo con IA generado', pt: 'Artigo com IA gerado', de: 'KI-Artikel erstellt', fr: 'Article IA généré' },
  '请先生成文本': { 'zh-TW': '請先產生文字', en: 'Generate text first', ja: 'まずテキストを生成してください', es: 'Primero genera el texto', pt: 'Gere o texto primeiro', de: 'Bitte zuerst Text generieren', fr: 'Générez d’abord le texte' },
  '已复制到剪贴板': { 'zh-TW': '已複製到剪貼簿', en: 'Copied to clipboard', ja: 'クリップボードにコピーしました', es: 'Copiado al portapapeles', pt: 'Copiado para a área de transferência', de: 'In die Zwischenablage kopiert', fr: 'Copié dans le presse-papiers' },
  '请手动复制': { 'zh-TW': '請手動複製', en: 'Please copy manually', ja: '手動でコピーしてください', es: 'Copia manualmente', pt: 'Copie manualmente', de: 'Bitte manuell kopieren', fr: 'Veuillez copier manuellement' },
  '已显示标记': { 'zh-TW': '已顯示標記', en: 'Markers shown', ja: 'マーカーを表示しました', es: 'Marcadores visibles', pt: 'Marcadores visíveis', de: 'Marker eingeblendet', fr: 'Marqueurs affichés' },
  '已隐藏标记': { 'zh-TW': '已隱藏標記', en: 'Markers hidden', ja: 'マーカーを非表示にしました', es: 'Marcadores ocultos', pt: 'Marcadores ocultos', de: 'Marker ausgeblendet', fr: 'Marqueurs masqués' },
  '已显示标签': { 'zh-TW': '已顯示標籤', en: 'Labels shown', ja: 'ラベルを表示しました', es: 'Etiquetas visibles', pt: 'Rótulos visíveis', de: 'Beschriftungen eingeblendet', fr: 'Étiquettes affichées' },
  '已隐藏标签': { 'zh-TW': '已隱藏標籤', en: 'Labels hidden', ja: 'ラベルを非表示にしました', es: 'Etiquetas ocultas', pt: 'Rótulos ocultos', de: 'Beschriftungen ausgeblendet', fr: 'Étiquettes masquées' },
  'MindMap v1.0.0.0 · byguo · 本地离线思维导图工具': { 'zh-TW': 'MindMap v1.0.0.0 · byguo · 本機離線思維導圖工具', en: 'MindMap v1.0.0.0 · byguo · Local offline mind mapping tool', ja: 'MindMap v1.0.0.0 · byguo · ローカルオフラインのマインドマップツール', es: 'MindMap v1.0.0.0 · byguo · Herramienta local de mapas mentales sin conexión', pt: 'MindMap v1.0.0.0 · byguo · Ferramenta local de mapas mentais offline', de: 'MindMap v1.0.0.0 · byguo · Lokales Offline-Mindmapping-Tool', fr: 'MindMap v1.0.0.0 · byguo · Outil local de cartes mentales hors ligne' },
  'AI API 设置已保存': { 'zh-TW': 'AI API 設定已儲存', en: 'AI API settings saved', ja: 'AI API 設定を保存しました', es: 'Configuración de API de IA guardada', pt: 'Configurações da API de IA salvas', de: 'KI-API-Einstellungen gespeichert', fr: 'Paramètres de l’API IA enregistrés' },
  '正在测试接口连接…': { 'zh-TW': '正在測試介面連線…', en: 'Testing the API connection…', ja: 'API 接続をテスト中…', es: 'Probando la conexión con la API…', pt: 'Testando a conexão com a API…', de: 'API-Verbindung wird getestet…', fr: 'Test de la connexion à l’API…' },
  '连接成功': { 'zh-TW': '連線成功', en: 'Connection succeeded', ja: '接続に成功しました', es: 'Conexión correcta', pt: 'Conexão bem-sucedida', de: 'Verbindung erfolgreich', fr: 'Connexion réussie' },
  '连接成功：{reply}': { 'zh-TW': '連線成功：{reply}', en: 'Connection succeeded: {reply}', ja: '接続に成功しました：{reply}', es: 'Conexión correcta: {reply}', pt: 'Conexão bem-sucedida: {reply}', de: 'Verbindung erfolgreich: {reply}', fr: 'Connexion réussie : {reply}' },
  '正在读取当前关联状态…': { 'zh-TW': '正在讀取目前關聯狀態…', en: 'Reading current associations…', ja: '現在の関連付け状態を読み込み中…', es: 'Leyendo las asociaciones actuales…', pt: 'Lendo as associações atuais…', de: 'Aktuelle Zuordnungen werden gelesen…', fr: 'Lecture des associations actuelles…' },
  '浏览器预览模式下不可用，请在桌面版 MindMap 中配置。': { 'zh-TW': '瀏覽器預覽模式下不可用，請在桌面版 MindMap 中設定。', en: 'Unavailable in browser preview; configure in the desktop MindMap app.', ja: 'ブラウザプレビューでは利用できません。デスクトップ版 MindMap で設定してください。', es: 'No disponible en la vista previa del navegador; configúralo en la aplicación de escritorio MindMap.', pt: 'Indisponível na visualização do navegador; configure no aplicativo MindMap para desktop.', de: 'In der Browser-Vorschau nicht verfügbar; bitte in der Desktop-App MindMap konfigurieren.', fr: 'Indisponible dans l’aperçu navigateur ; configurez-le dans l’application bureau MindMap.' },
  '当前状态：.mmap {mmap} · .xmind {xmind}': { 'zh-TW': '目前狀態：.mmap {mmap} · .xmind {xmind}', en: 'Current status: .mmap {mmap} · .xmind {xmind}', ja: '現在の状態：.mmap {mmap} · .xmind {xmind}', es: 'Estado actual: .mmap {mmap} · .xmind {xmind}', pt: 'Status atual: .mmap {mmap} · .xmind {xmind}', de: 'Aktueller Status: .mmap {mmap} · .xmind {xmind}', fr: 'État actuel : .mmap {mmap} · .xmind {xmind}' },
  '已关联': { 'zh-TW': '已關聯', en: 'associated', ja: '関連付け済み', es: 'asociado', pt: 'associado', de: 'zugeordnet', fr: 'associé' },
  '未关联': { 'zh-TW': '未關聯', en: 'not associated', ja: '未関連付け', es: 'sin asociar', pt: 'não associado', de: 'nicht zugeordnet', fr: 'non associé' },
  '读取当前关联状态失败：{msg}': { 'zh-TW': '讀取目前關聯狀態失敗：{msg}', en: 'Failed to read current associations: {msg}', ja: '現在の関連付け状態の読み取りに失敗しました：{msg}', es: 'Error al leer las asociaciones actuales: {msg}', pt: 'Falha ao ler as associações atuais: {msg}', de: 'Aktuelle Zuordnungen konnten nicht gelesen werden: {msg}', fr: 'Échec de lecture des associations actuelles : {msg}' },
  '文件关联已更新：.mmap {mmap} · .xmind {xmind}': { 'zh-TW': '檔案關聯已更新：.mmap {mmap} · .xmind {xmind}', en: 'File associations updated: .mmap {mmap} · .xmind {xmind}', ja: 'ファイルの関連付けを更新しました：.mmap {mmap} · .xmind {xmind}', es: 'Asociaciones actualizadas: .mmap {mmap} · .xmind {xmind}', pt: 'Associações atualizadas: .mmap {mmap} · .xmind {xmind}', de: 'Dateizuordnungen aktualisiert: .mmap {mmap} · .xmind {xmind}', fr: 'Associations mises à jour : .mmap {mmap} · .xmind {xmind}' },
  '应用失败：{msg}': { 'zh-TW': '套用失敗：{msg}', en: 'Failed to apply: {msg}', ja: '適用に失敗しました：{msg}', es: 'Error al aplicar: {msg}', pt: 'Falha ao aplicar: {msg}', de: 'Anwenden fehlgeschlagen: {msg}', fr: 'Échec de l’application : {msg}' },
  '属性面板已展开': { 'zh-TW': '屬性面板已展開', en: 'Properties panel opened', ja: 'プロパティパネルを展開しました', es: 'Panel de propiedades abierto', pt: 'Painel de propriedades aberto', de: 'Eigenschaftenbereich geöffnet', fr: 'Panneau de propriétés ouvert' },
  '属性面板已收起，画布更宽敞': { 'zh-TW': '屬性面板已收起，畫布更寬敞', en: 'Properties panel closed; more room for the canvas', ja: 'プロパティパネルを閉じました。キャンバスが広くなります', es: 'Panel de propiedades cerrado; más espacio para el lienzo', pt: 'Painel de propriedades recolhido; mais espaço para a tela', de: 'Eigenschaftenbereich eingeklappt; mehr Platz für die Arbeitsfläche', fr: 'Panneau de propriétés réduit ; plus de place pour le canevas' },
  '属性面板已收起，点击画布右上角「面板」恢复': { 'zh-TW': '屬性面板已收起，點擊畫布右上角「面板」恢復', en: 'Properties panel closed; click “Panel” at the top right of the canvas to reopen it', ja: 'プロパティパネルを閉じました。キャンバス右上の「パネル」をクリックすると再表示できます', es: 'Panel de propiedades cerrado; haz clic en «Panel» en la parte superior derecha del lienzo para reabrirlo', pt: 'Painel de propriedades recolhido; clique em “Painel” no canto superior direito da tela para reabrir', de: 'Eigenschaftenbereich eingeklappt; klicke oben rechts auf der Arbeitsfläche auf „Bereich“, um ihn wieder zu öffnen', fr: 'Panneau de propriétés réduit ; cliquez sur « Panneau » en haut à droite du canevas pour le rouvrir' },
  '备注已保存': { 'zh-TW': '備註已儲存', en: 'Notes saved', ja: 'メモを保存しました', es: 'Notas guardadas', pt: 'Notas salvas', de: 'Notizen gespeichert', fr: 'Notes enregistrées' },
  '备注已清除': { 'zh-TW': '備註已清除', en: 'Notes cleared', ja: 'メモを消去しました', es: 'Notas eliminadas', pt: 'Notas removidas', de: 'Notizen gelöscht', fr: 'Notes effacées' },
  '颜色': { 'zh-TW': '顏色', en: 'Color', ja: '色', es: 'Color', pt: 'Cor', de: 'Farbe', fr: 'Couleur' },

  // ---------- markers ----------
  '优先级': { 'zh-TW': '優先順序', en: 'Priority', ja: '優先度', es: 'Prioridad', pt: 'Prioridade', de: 'Priorität', fr: 'Priorité' },
  '任务': { 'zh-TW': '任務', en: 'Task', ja: 'タスク', es: 'Tarea', pt: 'Tarefa', de: 'Aufgabe', fr: 'Tâche' },
  '旗帜': { 'zh-TW': '旗幟', en: 'Flag', ja: 'フラグ', es: 'Bandera', pt: 'Bandeira', de: 'Flagge', fr: 'Drapeau' },
  '星星': { 'zh-TW': '星星', en: 'Star', ja: 'スター', es: 'Estrella', pt: 'Estrela', de: 'Stern', fr: 'Étoile' },
  '人像': { 'zh-TW': '人像', en: 'People', ja: '人物', es: 'Persona', pt: 'Pessoa', de: 'Person', fr: 'Personne' },
  '符号': { 'zh-TW': '符號', en: 'Symbol', ja: '記号', es: 'Símbolo', pt: 'Símbolo', de: 'Symbol', fr: 'Symbole' },
  '优先级 {n}': { 'zh-TW': '優先順序 {n}', en: 'Priority {n}', ja: '優先度 {n}', es: 'Prioridad {n}', pt: 'Prioridade {n}', de: 'Priorität {n}', fr: 'Priorité {n}' },
  '开始': { 'zh-TW': '開始', en: 'Start', ja: '開始', es: 'Inicio', pt: 'Início', de: 'Start', fr: 'Début' },
  '1/8 进度': { 'zh-TW': '1/8 進度', en: '1/8 progress', ja: '進捗 1/8', es: 'Progreso 1/8', pt: 'Progresso 1/8', de: 'Fortschritt 1/8', fr: 'Avancement 1/8' },
  '1/4 进度': { 'zh-TW': '1/4 進度', en: '1/4 progress', ja: '進捗 1/4', es: 'Progreso 1/4', pt: 'Progresso 1/4', de: 'Fortschritt 1/4', fr: 'Avancement 1/4' },
  '3/8 进度': { 'zh-TW': '3/8 進度', en: '3/8 progress', ja: '進捗 3/8', es: 'Progreso 3/8', pt: 'Progresso 3/8', de: 'Fortschritt 3/8', fr: 'Avancement 3/8' },
  '1/2 进度': { 'zh-TW': '1/2 進度', en: '1/2 progress', ja: '進捗 1/2', es: 'Progreso 1/2', pt: 'Progresso 1/2', de: 'Fortschritt 1/2', fr: 'Avancement 1/2' },
  '3/4 进度': { 'zh-TW': '3/4 進度', en: '3/4 progress', ja: '進捗 3/4', es: 'Progreso 3/4', pt: 'Progresso 3/4', de: 'Fortschritt 3/4', fr: 'Avancement 3/4' },
  '已完成': { 'zh-TW': '已完成', en: 'Done', ja: '完了', es: 'Completado', pt: 'Concluído', de: 'Erledigt', fr: 'Terminé' },
  '暂停': { 'zh-TW': '暫停', en: 'Paused', ja: '一時停止', es: 'Pausado', pt: 'Pausado', de: 'Pausiert', fr: 'En pause' },
  '红': { 'zh-TW': '紅', en: 'Red', ja: '赤', es: 'Rojo', pt: 'Vermelho', de: 'Rot', fr: 'Rouge' },
  '橙': { 'zh-TW': '橙', en: 'Orange', ja: 'オレンジ', es: 'Naranja', pt: 'Laranja', de: 'Orange', fr: 'Orange' },
  '黄': { 'zh-TW': '黃', en: 'Yellow', ja: '黄', es: 'Amarillo', pt: 'Amarelo', de: 'Gelb', fr: 'Jaune' },
  '绿': { 'zh-TW': '綠', en: 'Green', ja: '緑', es: 'Verde', pt: 'Verde', de: 'Grün', fr: 'Vert' },
  '蓝': { 'zh-TW': '藍', en: 'Blue', ja: '青', es: 'Azul', pt: 'Azul', de: 'Blau', fr: 'Bleu' },
  '紫': { 'zh-TW': '紫', en: 'Purple', ja: '紫', es: 'Morado', pt: 'Roxo', de: 'Lila', fr: 'Violet' },
  '灰': { 'zh-TW': '灰', en: 'Gray', ja: 'グレー', es: 'Gris', pt: 'Cinza', de: 'Grau', fr: 'Gris' },
  '{color}旗': { 'zh-TW': '{color}旗', en: '{color} flag', ja: '{color}の旗', es: 'Bandera {color}', pt: 'Bandeira {color}', de: '{color}e Flagge', fr: 'Drapeau {color}' },
  '{color}星': { 'zh-TW': '{color}星', en: '{color} star', ja: '{color}の星', es: 'Estrella {color}', pt: 'Estrela {color}', de: '{color}er Stern', fr: 'Étoile {color}' },
  '{color}色人像': { 'zh-TW': '{color}色人像', en: '{color} person', ja: '{color}の人物', es: 'Persona {color}', pt: 'Pessoa {color}', de: '{color}e Person', fr: 'Personne {color}' },
  '红旗': { 'zh-TW': '紅旗', en: 'Red flag', ja: '赤い旗', es: 'Bandera roja', pt: 'Bandeira vermelha', de: 'Rote Flagge', fr: 'Drapeau rouge' },
  '橙旗': { 'zh-TW': '橙旗', en: 'Orange flag', ja: 'オレンジの旗', es: 'Bandera naranja', pt: 'Bandeira laranja', de: 'Orange Flagge', fr: 'Drapeau orange' },
  '黄旗': { 'zh-TW': '黃旗', en: 'Yellow flag', ja: '黄色い旗', es: 'Bandera amarilla', pt: 'Bandeira amarela', de: 'Gelbe Flagge', fr: 'Drapeau jaune' },
  '绿旗': { 'zh-TW': '綠旗', en: 'Green flag', ja: '緑の旗', es: 'Bandera verde', pt: 'Bandeira verde', de: 'Grüne Flagge', fr: 'Drapeau vert' },
  '蓝旗': { 'zh-TW': '藍旗', en: 'Blue flag', ja: '青い旗', es: 'Bandera azul', pt: 'Bandeira azul', de: 'Blaue Flagge', fr: 'Drapeau bleu' },
  '紫旗': { 'zh-TW': '紫旗', en: 'Purple flag', ja: '紫の旗', es: 'Bandera morada', pt: 'Bandeira roxa', de: 'Violette Flagge', fr: 'Drapeau violet' },
  '灰旗': { 'zh-TW': '灰旗', en: 'Gray flag', ja: '灰色の旗', es: 'Bandera gris', pt: 'Bandeira cinza', de: 'Graue Flagge', fr: 'Drapeau gris' },
  '红星': { 'zh-TW': '紅星', en: 'Red star', ja: '赤い星', es: 'Estrella roja', pt: 'Estrela vermelha', de: 'Roter Stern', fr: 'Étoile rouge' },
  '橙星': { 'zh-TW': '橙星', en: 'Orange star', ja: 'オレンジの星', es: 'Estrella naranja', pt: 'Estrela laranja', de: 'Oranger Stern', fr: 'Étoile orange' },
  '黄星': { 'zh-TW': '黃星', en: 'Yellow star', ja: '黄色い星', es: 'Estrella amarilla', pt: 'Estrela amarela', de: 'Gelber Stern', fr: 'Étoile jaune' },
  '绿星': { 'zh-TW': '綠星', en: 'Green star', ja: '緑の星', es: 'Estrella verde', pt: 'Estrela verde', de: 'Grüner Stern', fr: 'Étoile verte' },
  '蓝星': { 'zh-TW': '藍星', en: 'Blue star', ja: '青い星', es: 'Estrella azul', pt: 'Estrela azul', de: 'Blauer Stern', fr: 'Étoile bleue' },
  '紫星': { 'zh-TW': '紫星', en: 'Purple star', ja: '紫の星', es: 'Estrella morada', pt: 'Estrela roxa', de: 'Violetter Stern', fr: 'Étoile violette' },
  '灰星': { 'zh-TW': '灰星', en: 'Gray star', ja: '灰色の星', es: 'Estrella gris', pt: 'Estrela cinza', de: 'Grauer Stern', fr: 'Étoile grise' },
  '红色人像': { 'zh-TW': '紅色人像', en: 'Red person', ja: '赤い人物', es: 'Persona roja', pt: 'Pessoa vermelha', de: 'Rote Person', fr: 'Personne rouge' },
  '橙色人像': { 'zh-TW': '橙色人像', en: 'Orange person', ja: 'オレンジの人物', es: 'Persona naranja', pt: 'Pessoa laranja', de: 'Orange Person', fr: 'Personne orange' },
  '黄色人像': { 'zh-TW': '黃色人像', en: 'Yellow person', ja: '黄色い人物', es: 'Persona amarilla', pt: 'Pessoa amarela', de: 'Gelbe Person', fr: 'Personne jaune' },
  '绿色人像': { 'zh-TW': '綠色人像', en: 'Green person', ja: '緑の人物', es: 'Persona verde', pt: 'Pessoa verde', de: 'Grüne Person', fr: 'Personne verte' },
  '蓝色人像': { 'zh-TW': '藍色人像', en: 'Blue person', ja: '青い人物', es: 'Persona azul', pt: 'Pessoa azul', de: 'Blaue Person', fr: 'Personne bleue' },
  '紫色人像': { 'zh-TW': '紫色人像', en: 'Purple person', ja: '紫の人物', es: 'Persona morada', pt: 'Pessoa roxa', de: 'Violette Person', fr: 'Personne violette' },
  '灰色人像': { 'zh-TW': '灰色人像', en: 'Gray person', ja: '灰色の人物', es: 'Persona gris', pt: 'Pessoa cinza', de: 'Graue Person', fr: 'Personne grise' },
  '加号': { 'zh-TW': '加號', en: 'Plus', ja: 'プラス', es: 'Más', pt: 'Mais', de: 'Plus', fr: 'Plus' },
  '减号': { 'zh-TW': '減號', en: 'Minus', ja: 'マイナス', es: 'Menos', pt: 'Menos', de: 'Minus', fr: 'Moins' },
  '问号': { 'zh-TW': '問號', en: 'Question mark', ja: '疑問符', es: 'Signo de interrogación', pt: 'Ponto de interrogação', de: 'Fragezeichen', fr: 'Point d’interrogation' },
  '感叹号': { 'zh-TW': '驚嘆號', en: 'Exclamation mark', ja: '感嘆符', es: 'Signo de exclamación', pt: 'Ponto de exclamação', de: 'Ausrufezeichen', fr: 'Point d’exclamation' },
  '信息': { 'zh-TW': '資訊', en: 'Info', ja: '情報', es: 'Información', pt: 'Informação', de: 'Info', fr: 'Info' },
  '向右': { 'zh-TW': '向右', en: 'Right', ja: '右', es: 'Derecha', pt: 'Direita', de: 'Rechts', fr: 'Droite' },
  '向左': { 'zh-TW': '向左', en: 'Left', ja: '左', es: 'Izquierda', pt: 'Esquerda', de: 'Links', fr: 'Gauche' },
  '向上': { 'zh-TW': '向上', en: 'Up', ja: '上', es: 'Arriba', pt: 'Cima', de: 'Oben', fr: 'Haut' },
  '向下': { 'zh-TW': '向下', en: 'Down', ja: '下', es: 'Abajo', pt: 'Baixo', de: 'Unten', fr: 'Bas' },
  '注意': { 'zh-TW': '注意', en: 'Warning', ja: '注意', es: 'Atención', pt: 'Atenção', de: 'Achtung', fr: 'Attention' },
  '错误': { 'zh-TW': '錯誤', en: 'Wrong', ja: '誤り', es: 'Error', pt: 'Erro', de: 'Falsch', fr: 'Erreur' },
  '正确': { 'zh-TW': '正確', en: 'Correct', ja: '正しい', es: 'Correcto', pt: 'Correto', de: 'Richtig', fr: 'Correct' },
  '电话': { 'zh-TW': '電話', en: 'Phone', ja: '電話', es: 'Teléfono', pt: 'Telefone', de: 'Telefon', fr: 'Téléphone' },
  '邮件': { 'zh-TW': '郵件', en: 'Mail', ja: 'メール', es: 'Correo', pt: 'E-mail', de: 'E-Mail', fr: 'E-mail' },
  '日历': { 'zh-TW': '日曆', en: 'Calendar', ja: 'カレンダー', es: 'Calendario', pt: 'Calendário', de: 'Kalender', fr: 'Calendrier' },
  '时间': { 'zh-TW': '時間', en: 'Time', ja: '時間', es: 'Hora', pt: 'Hora', de: 'Zeit', fr: 'Heure' },
  '锁定': { 'zh-TW': '鎖定', en: 'Locked', ja: 'ロック', es: 'Bloqueado', pt: 'Bloqueado', de: 'Gesperrt', fr: 'Verrouillé' },
  '钥匙': { 'zh-TW': '鑰匙', en: 'Key', ja: '鍵', es: 'Llave', pt: 'Chave', de: 'Schlüssel', fr: 'Clé' },
  '标记': { 'zh-TW': '標記', en: 'Marker', ja: 'マーカー', es: 'Marcador', pt: 'Marcador', de: 'Marker', fr: 'Marqueur' },

  // ---------- module errors / desktop / AI ----------
  '无法读取桌面端返回的文件内容': { 'zh-TW': '無法讀取桌面端傳回的檔案內容', en: 'Unable to read the file content returned by the desktop app', ja: 'デスクトップ版から返されたファイル内容を読み取れません', es: 'No se pudo leer el contenido devuelto por la versión de escritorio', pt: 'Não foi possível ler o conteúdo retornado pelo aplicativo desktop', de: 'Der von der Desktop-App zurückgegebene Dateiinhalt konnte nicht gelesen werden', fr: 'Impossible de lire le contenu renvoyé par l’application bureau' },
  '打开脑图': { 'zh-TW': '開啟腦圖', en: 'Open mind map', ja: 'マインドマップを開く', es: 'Abrir mapa mental', pt: 'Abrir mapa mental', de: 'Mindmap öffnen', fr: 'Ouvrir une carte mentale' },
  '仅桌面版支持按路径直接打开文件': { 'zh-TW': '僅桌面版支援依路徑直接開啟檔案', en: 'Opening files by path is only available in the desktop app', ja: 'パスでファイルを直接開く機能はデスクトップ版でのみ利用できます', es: 'Abrir archivos por ruta solo está disponible en la versión de escritorio', pt: 'Abrir arquivos por caminho só está disponível no aplicativo para desktop', de: 'Dateien direkt per Pfad zu öffnen ist nur in der Desktop-App möglich', fr: 'L’ouverture directe par chemin n’est disponible que dans la version bureau' },
  '文件路径无效': { 'zh-TW': '檔案路徑無效', en: 'Invalid file path', ja: 'ファイルパスが無効です', es: 'Ruta de archivo no válida', pt: 'Caminho de arquivo inválido', de: 'Ungültiger Dateipfad', fr: 'Chemin de fichier non valide' },
  '保存文件': { 'zh-TW': '儲存檔案', en: 'Save file', ja: 'ファイルを保存', es: 'Guardar archivo', pt: 'Salvar arquivo', de: 'Datei speichern', fr: 'Enregistrer le fichier' },
  // model
  '脑图数据包含循环引用': { 'zh-TW': '腦圖資料包含循環參照', en: 'Mind map data contains circular references', ja: 'マインドマップデータに循環参照が含まれています', es: 'Los datos del mapa contienen referencias circulares', pt: 'Os dados do mapa contêm referências circulares', de: 'Die Mindmap-Daten enthalten Zirkelbezüge', fr: 'Les données de la carte contiennent des références circulaires' },
  '脑图层级过深': { 'zh-TW': '腦圖層級過深', en: 'Mind map hierarchy is too deep', ja: 'マインドマップの階層が深すぎます', es: 'La jerarquía del mapa es demasiado profunda', pt: 'A hierarquia do mapa é muito profunda', de: 'Die Mindmap-Hierarchie ist zu tief', fr: 'La hiérarchie de la carte est trop profonde' },
  '脑图画布数据无效': { 'zh-TW': '腦圖畫布資料無效', en: 'Invalid mind map canvas data', ja: 'マインドマップのキャンバスデータが無効です', es: 'Datos de lienzo no válidos', pt: 'Dados de tela inválidos', de: 'Ungültige Arbeitsflächendaten', fr: 'Données de canevas non valides' },
  '文件内容不是有效的脑图数据': { 'zh-TW': '檔案內容不是有效的腦圖資料', en: 'The file does not contain valid mind map data', ja: 'ファイルの内容が有効なマインドマップデータではありません', es: 'El archivo no contiene datos de mapa válidos', pt: 'O arquivo não contém dados de mapa válidos', de: 'Die Datei enthält keine gültigen Mindmap-Daten', fr: 'Le fichier ne contient pas de données de carte valides' },
  '不支持的脑图文件格式': { 'zh-TW': '不支援的腦圖檔案格式', en: 'Unsupported mind map file format', ja: 'サポートされていないマインドマップ形式です', es: 'Formato de archivo de mapa no compatible', pt: 'Formato de arquivo de mapa não suportado', de: 'Nicht unterstütztes Mindmap-Dateiformat', fr: 'Format de fichier de carte non pris en charge' },
  '脑图文件缺少画布数据': { 'zh-TW': '腦圖檔案缺少畫布資料', en: 'Mind map file is missing canvas data', ja: 'マインドマップファイルにキャンバスデータがありません', es: 'Al archivo le faltan datos de lienzo', pt: 'O arquivo não contém dados de tela', de: 'Der Mindmap-Datei fehlen Arbeitsflächendaten', fr: 'Le fichier de carte ne contient pas de données de canevas' },
  '无法解析 .mmap 文件（不是有效的 JSON）': { 'zh-TW': '無法解析 .mmap 檔案（不是有效的 JSON）', en: 'Cannot parse the .mmap file (invalid JSON)', ja: '.mmap ファイルを解析できません（有効な JSON ではありません）', es: 'No se puede analizar el archivo .mmap (JSON no válido)', pt: 'Não é possível analisar o arquivo .mmap (JSON inválido)', de: 'Die .mmap-Datei kann nicht gelesen werden (kein gültiges JSON)', fr: 'Impossible d’analyser le fichier .mmap (JSON non valide)' },
  '找不到父主题': { 'zh-TW': '找不到父主題', en: 'Parent topic not found', ja: '親トピックが見つかりません', es: 'No se encontró el tema padre', pt: 'Tópico pai não encontrado', de: 'Übergeordnetes Thema nicht gefunden', fr: 'Thème parent introuvable' },
  '找不到当前主题': { 'zh-TW': '找不到目前主題', en: 'Current topic not found', ja: '現在のトピックが見つかりません', es: 'No se encontró el tema actual', pt: 'Tópico atual não encontrado', de: 'Aktuelles Thema nicht gefunden', fr: 'Thème actuel introuvable' },
  // zip
  '无效的二进制数据': { 'zh-TW': '無效的二進位資料', en: 'Invalid binary data', ja: '無効なバイナリデータです', es: 'Datos binarios no válidos', pt: 'Dados binários inválidos', de: 'Ungültige Binärdaten', fr: 'Données binaires non valides' },
  '当前环境无法解压该 ZIP 条目': { 'zh-TW': '目前環境無法解壓縮該 ZIP 項目', en: 'This environment cannot decompress the ZIP entry', ja: 'この環境では ZIP エントリを展開できません', es: 'Este entorno no puede descomprimir la entrada ZIP', pt: 'Este ambiente não consegue descompactar o item ZIP', de: 'Diese Umgebung kann den ZIP-Eintrag nicht entpacken', fr: 'Cet environnement ne peut pas décompresser cette entrée ZIP' },
  '不是有效的 ZIP/XMind 文件': { 'zh-TW': '不是有效的 ZIP/XMind 檔案', en: 'Not a valid ZIP/XMind file', ja: '有効な ZIP/XMind ファイルではありません', es: 'No es un archivo ZIP/XMind válido', pt: 'Não é um arquivo ZIP/XMind válido', de: 'Keine gültige ZIP-/XMind-Datei', fr: 'Fichier ZIP/XMind non valide' },
  '不是有效的 ZIP/XMind 文件（找不到目录）': { 'zh-TW': '不是有效的 ZIP/XMind 檔案（找不到目錄）', en: 'Not a valid ZIP/XMind file (directory not found)', ja: '有効な ZIP/XMind ファイルではありません（ディレクトリが見つかりません）', es: 'No es un archivo ZIP/XMind válido (no se encontró el directorio)', pt: 'Não é um arquivo ZIP/XMind válido (diretório não encontrado)', de: 'Keine gültige ZIP-/XMind-Datei (Verzeichnis nicht gefunden)', fr: 'Fichier ZIP/XMind non valide (répertoire introuvable)' },
  '暂不支持分卷 ZIP': { 'zh-TW': '暫不支援分卷 ZIP', en: 'Multi-volume ZIP files are not supported', ja: '分割 ZIP は未対応です', es: 'Los ZIP divididos en volúmenes no son compatibles', pt: 'ZIPs divididos em volumes não são suportados', de: 'Mehrteilige ZIP-Dateien werden nicht unterstützt', fr: 'Les fichiers ZIP multi-volumes ne sont pas pris en charge' },
  '暂不支持 ZIP64 文件': { 'zh-TW': '暫不支援 ZIP64 檔案', en: 'ZIP64 files are not supported', ja: 'ZIP64 ファイルは未対応です', es: 'Los archivos ZIP64 no son compatibles', pt: 'Arquivos ZIP64 não são suportados', de: 'ZIP64-Dateien werden nicht unterstützt', fr: 'Les fichiers ZIP64 ne sont pas pris en charge' },
  'ZIP 条目数量过多': { 'zh-TW': 'ZIP 項目數量過多', en: 'Too many ZIP entries', ja: 'ZIP エントリが多すぎます', es: 'Demasiadas entradas ZIP', pt: 'Muitos itens ZIP', de: 'Zu viele ZIP-Einträge', fr: 'Trop d’entrées ZIP' },
  'ZIP 目录损坏': { 'zh-TW': 'ZIP 目錄損毀', en: 'Corrupt ZIP directory', ja: 'ZIP ディレクトリが破損しています', es: 'Directorio ZIP dañado', pt: 'Diretório ZIP corrompido', de: 'Beschädigtes ZIP-Verzeichnis', fr: 'Répertoire ZIP corrompu' },
  'ZIP 文件不完整': { 'zh-TW': 'ZIP 檔案不完整', en: 'Incomplete ZIP file', ja: 'ZIP ファイルが不完全です', es: 'Archivo ZIP incompleto', pt: 'Arquivo ZIP incompleto', de: 'Unvollständige ZIP-Datei', fr: 'Fichier ZIP incomplet' },
  'ZIP 中央目录损坏': { 'zh-TW': 'ZIP 中央目錄損毀', en: 'Corrupt ZIP central directory', ja: 'ZIP セントラルディレクトリが破損しています', es: 'Directorio central ZIP dañado', pt: 'Diretório central ZIP corrompido', de: 'Beschädigtes zentrales ZIP-Verzeichnis', fr: 'Répertoire central ZIP corrompu' },
  'ZIP 条目名称过长': { 'zh-TW': 'ZIP 項目名稱過長', en: 'ZIP entry name is too long', ja: 'ZIP エントリ名が長すぎます', es: 'Nombre de entrada ZIP demasiado largo', pt: 'Nome do item ZIP muito longo', de: 'ZIP-Eintragsname ist zu lang', fr: 'Nom d’entrée ZIP trop long' },
  'ZIP 已加密，无法读取': { 'zh-TW': 'ZIP 已加密，無法讀取', en: 'ZIP is encrypted and cannot be read', ja: 'ZIP は暗号化されているため読み取れません', es: 'El ZIP está cifrado y no se puede leer', pt: 'O ZIP está criptografado e não pode ser lido', de: 'ZIP ist verschlüsselt und kann nicht gelesen werden', fr: 'Le ZIP est chiffré et ne peut pas être lu' },
  'ZIP 包含不安全的文件路径': { 'zh-TW': 'ZIP 包含不安全的檔案路徑', en: 'ZIP contains an unsafe file path', ja: 'ZIP に安全でないファイルパスが含まれています', es: 'El ZIP contiene una ruta de archivo no segura', pt: 'O ZIP contém um caminho de arquivo inseguro', de: 'ZIP enthält einen unsicheren Dateipfad', fr: 'Le ZIP contient un chemin de fichier non sûr' },
  'ZIP 条目过大': { 'zh-TW': 'ZIP 項目過大', en: 'ZIP entry is too large', ja: 'ZIP エントリが大きすぎます', es: 'Entrada ZIP demasiado grande', pt: 'Item ZIP muito grande', de: 'ZIP-Eintrag ist zu groß', fr: 'Entrée ZIP trop volumineuse' },
  'ZIP 本地文件头损坏': { 'zh-TW': 'ZIP 本機檔案標頭損毀', en: 'Corrupt ZIP local file header', ja: 'ZIP ローカルファイルヘッダが破損しています', es: 'Cabecera local ZIP dañada', pt: 'Cabeçalho local ZIP corrompido', de: 'Beschädigter lokaler ZIP-Dateikopf', fr: 'En-tête local ZIP corrompu' },
  'ZIP 数据不完整': { 'zh-TW': 'ZIP 資料不完整', en: 'Incomplete ZIP data', ja: 'ZIP データが不完全です', es: 'Datos ZIP incompletos', pt: 'Dados ZIP incompletos', de: 'Unvollständige ZIP-Daten', fr: 'Données ZIP incomplètes' },
  '不支持的 ZIP 压缩方式：{method}': { 'zh-TW': '不支援的 ZIP 壓縮方式：{method}', en: 'Unsupported ZIP compression method: {method}', ja: 'サポートされていない ZIP 圧縮方式：{method}', es: 'Método de compresión ZIP no compatible: {method}', pt: 'Método de compressão ZIP não suportado: {method}', de: 'Nicht unterstützte ZIP-Komprimierung: {method}', fr: 'Méthode de compression ZIP non prise en charge : {method}' },
  'ZIP 条目大小校验失败': { 'zh-TW': 'ZIP 項目大小驗證失敗', en: 'ZIP entry size check failed', ja: 'ZIP エントリのサイズ検証に失敗しました', es: 'Falló la verificación de tamaño de la entrada ZIP', pt: 'Falha na verificação de tamanho do item ZIP', de: 'Größenprüfung des ZIP-Eintrags fehlgeschlagen', fr: 'Échec de la vérification de taille de l’entrée ZIP' },
  'ZIP 解压后体积过大': { 'zh-TW': 'ZIP 解壓縮後體積過大', en: 'ZIP expands to an excessively large size', ja: 'ZIP を展開したサイズが大きすぎます', es: 'El ZIP se expande a un tamaño demasiado grande', pt: 'O ZIP expandido fica grande demais', de: 'ZIP entpackt sich auf eine zu große Größe', fr: 'Le ZIP décompressé devient trop volumineux' },
  '无效的 ZIP 条目名称': { 'zh-TW': '無效的 ZIP 項目名稱', en: 'Invalid ZIP entry name', ja: '無効な ZIP エントリ名', es: 'Nombre de entrada ZIP no válido', pt: 'Nome de item ZIP inválido', de: 'Ungültiger ZIP-Eintragsname', fr: 'Nom d’entrée ZIP non valide' },
  // xmind
  '已忽略浮动/分离主题：{types}': { 'zh-TW': '已忽略浮動/分離主題：{types}', en: 'Ignored floating/detached topics: {types}', ja: 'フローティング/分離トピックを無視しました：{types}', es: 'Se ignoraron temas flotantes/separados: {types}', pt: 'Tópicos flutuantes/separados ignorados: {types}', de: 'Schwebende/getrennte Themen ignoriert: {types}', fr: 'Thèmes flottants/détachés ignorés : {types}' },
  'content.json 缺少画布列表': { 'zh-TW': 'content.json 缺少畫布清單', en: 'content.json is missing the sheet list', ja: 'content.json にシート一覧がありません', es: 'A content.json le falta la lista de lienzos', pt: 'O content.json não tem a lista de telas', de: 'content.json enthält keine Blattliste', fr: 'content.json ne contient pas de liste de canevas' },
  'content.json 中没有可显示的主题': { 'zh-TW': 'content.json 中沒有可顯示的主題', en: 'No displayable topics found in content.json', ja: 'content.json に表示できるトピックがありません', es: 'No hay temas mostrables en content.json', pt: 'Não há tópicos exibíveis no content.json', de: 'In content.json wurden keine darstellbaren Themen gefunden', fr: 'Aucun thème affichable dans content.json' },
  'content.xml 内容为空': { 'zh-TW': 'content.xml 內容為空', en: 'content.xml is empty', ja: 'content.xml の内容が空です', es: 'content.xml está vacío', pt: 'O content.xml está vazio', de: 'content.xml ist leer', fr: 'content.xml est vide' },
  'content.xml 中没有可显示的主题': { 'zh-TW': 'content.xml 中沒有可顯示的主題', en: 'No displayable topics found in content.xml', ja: 'content.xml に表示できるトピックがありません', es: 'No hay temas mostrables en content.xml', pt: 'Não há tópicos exibíveis no content.xml', de: 'In content.xml wurden keine darstellbaren Themen gefunden', fr: 'Aucun thème affichable dans content.xml' },
  'XMind 的 content.json 解析失败：{msg}': { 'zh-TW': 'XMind 的 content.json 解析失敗：{msg}', en: 'Failed to parse XMind content.json: {msg}', ja: 'XMind の content.json の解析に失敗しました：{msg}', es: 'Error al analizar content.json de XMind: {msg}', pt: 'Falha ao analisar o content.json do XMind: {msg}', de: 'XMind content.json konnte nicht gelesen werden: {msg}', fr: 'Échec de l’analyse de content.json de XMind : {msg}' },
  'content.json 解析失败，已回退到 content.xml': { 'zh-TW': 'content.json 解析失敗，已改為讀取 content.xml', en: 'content.json parsing failed; fell back to content.xml', ja: 'content.json の解析に失敗したため content.xml にフォールバックしました', es: 'Falló el análisis de content.json; se usó content.xml', pt: 'Falha ao analisar content.json; usando content.xml', de: 'content.json konnte nicht gelesen werden; auf content.xml zurückgefallen', fr: 'Échec de l’analyse de content.json ; repli sur content.xml' },
  'XMind 文件中未找到 content.json 或 content.xml': { 'zh-TW': 'XMind 檔案中找不到 content.json 或 content.xml', en: 'No content.json or content.xml found in the XMind file', ja: 'XMind ファイルに content.json も content.xml も見つかりません', es: 'No se encontró content.json ni content.xml en el archivo XMind', pt: 'Não foi encontrado content.json nem content.xml no arquivo XMind', de: 'In der XMind-Datei wurden weder content.json noch content.xml gefunden', fr: 'Ni content.json ni content.xml introuvables dans le fichier XMind' },
  // export-png / export-xlsx
  '图片过大（{width}×{height}），请降低倍率或折叠部分分支后再导出': { 'zh-TW': '圖片過大（{width}×{height}），請降低倍率或摺疊部分分支後再匯出', en: 'Image too large ({width}×{height}); reduce the scale or collapse some branches before exporting', ja: '画像が大きすぎます（{width}×{height}）。倍率を下げるか一部の分岐を折りたたんでから書き出してください', es: 'Imagen demasiado grande ({width}×{height}); reduce la escala o contrae algunas ramas antes de exportar', pt: 'Imagem muito grande ({width}×{height}); reduza a escala ou recolha alguns ramos antes de exportar', de: 'Bild zu groß ({width}×{height}); Skalierung verringern oder einige Zweige einklappen und erneut exportieren', fr: 'Image trop grande ({width}×{height}) ; réduisez l’échelle ou repliez des branches avant d’exporter' },
  '当前环境不支持 Canvas 导出': { 'zh-TW': '目前環境不支援 Canvas 匯出', en: 'This environment does not support Canvas export', ja: 'この環境では Canvas による書き出しに対応していません', es: 'Este entorno no admite la exportación con Canvas', pt: 'Este ambiente não suporta exportação via Canvas', de: 'Diese Umgebung unterstützt keinen Canvas-Export', fr: 'Cet environnement ne prend pas en charge l’export Canvas' },
  'PNG 编码失败': { 'zh-TW': 'PNG 編碼失敗', en: 'PNG encoding failed', ja: 'PNG エンコードに失敗しました', es: 'Error de codificación PNG', pt: 'Falha na codificação PNG', de: 'PNG-Kodierung fehlgeschlagen', fr: 'Échec de l’encodage PNG' },
  '当前环境不支持导出 PNG': { 'zh-TW': '目前環境不支援匯出 PNG', en: 'This environment does not support PNG export', ja: 'この環境では PNG の書き出しに対応していません', es: 'Este entorno no admite exportar PNG', pt: 'Este ambiente não suporta exportar PNG', de: 'Diese Umgebung unterstützt keinen PNG-Export', fr: 'Cet environnement ne prend pas en charge l’export PNG' },
  // ai
  '请填写接口地址': { 'zh-TW': '請填寫介面網址', en: 'Please enter the endpoint URL', ja: 'エンドポイント URL を入力してください', es: 'Introduce la URL del endpoint', pt: 'Informe a URL do endpoint', de: 'Bitte Endpunkt-URL eingeben', fr: 'Veuillez saisir l’URL de l’API' },
  '接口地址需以 http:// 或 https:// 开头': { 'zh-TW': '介面網址需以 http:// 或 https:// 開頭', en: 'The endpoint URL must start with http:// or https://', ja: 'エンドポイント URL は http:// または https:// で始まる必要があります', es: 'La URL debe empezar por http:// o https://', pt: 'A URL deve começar com http:// ou https://', de: 'Die Endpunkt-URL muss mit http:// oder https:// beginnen', fr: 'L’URL de l’API doit commencer par http:// ou https://' },
  '接口未返回 choices': { 'zh-TW': '介面未回傳 choices', en: 'The API returned no choices', ja: 'API が choices を返しませんでした', es: 'La API no devolvió choices', pt: 'A API não retornou choices', de: 'Die API hat keine choices zurückgegeben', fr: 'L’API n’a pas renvoyé de choices' },
  '请填写模型名称': { 'zh-TW': '請填寫模型名稱', en: 'Please enter a model name', ja: 'モデル名を入力してください', es: 'Introduce el nombre del modelo', pt: 'Informe o nome do modelo', de: 'Bitte Modellnamen eingeben', fr: 'Veuillez saisir le nom du modèle' },
  '请填写 API Key': { 'zh-TW': '請填寫 API Key', en: 'Please enter an API Key', ja: 'API Key を入力してください', es: 'Introduce la API Key', pt: 'Informe a API Key', de: 'Bitte API-Key eingeben', fr: 'Veuillez saisir la clé API' },
  '当前环境不支持网络请求': { 'zh-TW': '目前環境不支援網路請求', en: 'This environment does not support network requests', ja: 'この環境ではネットワークリクエストに対応していません', es: 'Este entorno no admite solicitudes de red', pt: 'Este ambiente não suporta requisições de rede', de: 'Diese Umgebung unterstützt keine Netzwerkanfragen', fr: 'Cet environnement ne prend pas en charge les requêtes réseau' },
  '接口请求超时，请检查网络或服务地址': { 'zh-TW': '介面請求逾時，請檢查網路或服務網址', en: 'The API request timed out; check your network or service URL', ja: 'API リクエストがタイムアウトしました。ネットワークまたはサービス URL を確認してください', es: 'La solicitud a la API agotó el tiempo de espera; comprueba la red o la URL del servicio', pt: 'A requisição à API expirou; verifique a rede ou a URL do serviço', de: 'Zeitüberschreitung bei der API-Anfrage; bitte Netzwerk oder Dienstadresse prüfen', fr: 'La requête API a expiré ; vérifiez le réseau ou l’URL du service' },
  '请求失败：{detail}（请检查地址、网络或接口是否允许跨域）': { 'zh-TW': '請求失敗：{detail}（請檢查網址、網路或介面是否允許跨域）', en: 'Request failed: {detail} (check the URL, network, or CORS settings)', ja: 'リクエストに失敗しました：{detail}（URL、ネットワーク、CORS 設定を確認してください）', es: 'Error de solicitud: {detail} (comprueba la URL, la red o CORS)', pt: 'Falha na requisição: {detail} (verifique a URL, a rede ou o CORS)', de: 'Anfrage fehlgeschlagen: {detail} (URL, Netzwerk oder CORS prüfen)', fr: 'Échec de la requête : {detail} (vérifiez l’URL, le réseau ou le CORS)' },
  '网络错误': { 'zh-TW': '網路錯誤', en: 'Network error', ja: 'ネットワークエラー', es: 'Error de red', pt: 'Erro de rede', de: 'Netzwerkfehler', fr: 'Erreur réseau' },
  '接口返回 {status}': { 'zh-TW': '介面回傳 {status}', en: 'API returned {status}', ja: 'API が {status} を返しました', es: 'La API devolvió {status}', pt: 'A API retornou {status}', de: 'API hat {status} zurückgegeben', fr: 'L’API a renvoyé {status}' },
  '接口返回 {status}：{detail}': { 'zh-TW': '介面回傳 {status}：{detail}', en: 'API returned {status}: {detail}', ja: 'API が {status} を返しました：{detail}', es: 'La API devolvió {status}: {detail}', pt: 'A API retornou {status}: {detail}', de: 'API hat {status} zurückgegeben: {detail}', fr: 'L’API a renvoyé {status} : {detail}' },
  '接口返回的不是有效 JSON': { 'zh-TW': '介面回傳的不是有效 JSON', en: 'The API response is not valid JSON', ja: 'API の応答が有効な JSON ではありません', es: 'La respuesta de la API no es JSON válido', pt: 'A resposta da API não é um JSON válido', de: 'Die API-Antwort ist kein gültiges JSON', fr: 'La réponse de l’API n’est pas un JSON valide' },
  'AI 回复中没有找到 JSON 结构': { 'zh-TW': 'AI 回覆中找不到 JSON 結構', en: 'No JSON structure found in the AI reply', ja: 'AI の応答に JSON 構造が見つかりません', es: 'No se encontró una estructura JSON en la respuesta de la IA', pt: 'Nenhuma estrutura JSON encontrada na resposta da IA', de: 'In der KI-Antwort wurde keine JSON-Struktur gefunden', fr: 'Aucune structure JSON trouvée dans la réponse de l’IA' },
  'AI 返回的 JSON 解析失败：{msg}': { 'zh-TW': 'AI 回傳的 JSON 解析失敗：{msg}', en: 'Failed to parse the JSON returned by AI: {msg}', ja: 'AI が返した JSON の解析に失敗しました：{msg}', es: 'Error al analizar el JSON devuelto por la IA: {msg}', pt: 'Falha ao analisar o JSON retornado pela IA: {msg}', de: 'Das von der KI zurückgegebene JSON konnte nicht gelesen werden: {msg}', fr: 'Échec de l’analyse du JSON renvoyé par l’IA : {msg}' },
  'AI 返回的脑图结构为空': { 'zh-TW': 'AI 回傳的腦圖結構為空', en: 'The mind map structure returned by AI is empty', ja: 'AI が返したマインドマップ構造が空です', es: 'La estructura del mapa devuelta por la IA está vacía', pt: 'A estrutura do mapa retornada pela IA está vazia', de: 'Die von der KI zurückgegebene Mindmap-Struktur ist leer', fr: 'La structure de carte renvoyée par l’IA est vide' },
  '当前脑图为空，无法生成文章': { 'zh-TW': '目前腦圖為空，無法產生文章', en: 'The current mind map is empty; cannot generate an article', ja: '現在のマインドマップが空のため、記事を生成できません', es: 'El mapa actual está vacío; no se puede generar un artículo', pt: 'O mapa atual está vazio; não é possível gerar um artigo', de: 'Die aktuelle Mindmap ist leer; es kann kein Artikel erstellt werden', fr: 'La carte actuelle est vide ; impossible de générer un article' },
  '松开鼠标打开文件': { 'zh-TW': '放開滑鼠開啟檔案', en: 'Drop to open file', ja: 'ドロップしてファイルを開く', es: 'Suelta para abrir el archivo', pt: 'Solte para abrir o arquivo', de: 'Loslassen, um die Datei zu öffnen', fr: 'Déposer pour ouvrir le fichier' },
  '支持 .xmind 与 .mmap': { 'zh-TW': '支援 .xmind 與 .mmap', en: 'Supports .xmind and .mmap', ja: '.xmind と .mmap に対応', es: 'Compatible con .xmind y .mmap', pt: 'Suporta .xmind e .mmap', de: 'Unterstützt .xmind und .mmap', fr: 'Prend en charge .xmind et .mmap' },
  '仅支持打开 .xmind 或 .mmap 文件': { 'zh-TW': '僅支援開啟 .xmind 或 .mmap 檔案', en: 'Only .xmind or .mmap files can be opened', ja: '.xmind または .mmap ファイルのみ開けます', es: 'Solo se pueden abrir archivos .xmind o .mmap', pt: 'Somente arquivos .xmind ou .mmap podem ser abertos', de: 'Es können nur .xmind- oder .mmap-Dateien geöffnet werden', fr: 'Seuls les fichiers .xmind ou .mmap peuvent être ouverts' },
  '软件介绍': { 'zh-TW': '軟體介紹', en: 'Product tour', ja: 'ソフトウェア紹介', es: 'Introducción al software', pt: 'Apresentação do software', de: 'Softwarevorstellung', fr: 'Présentation du logiciel' },
  '无法打开介绍窗口，请检查是否允许弹出窗口': { 'zh-TW': '無法開啟介紹視窗，請確認是否允許彈出視窗', en: 'Cannot open the intro window; please allow pop-ups', ja: '紹介ウィンドウを開けません。ポップアップが許可されているか確認してください', es: 'No se puede abrir la ventana de introducción; permite las ventanas emergentes', pt: 'Não foi possível abrir a janela de apresentação; permita pop-ups', de: 'Das Einführungsfenster kann nicht geöffnet werden; bitte Pop-ups erlauben', fr: 'Impossible d’ouvrir la fenêtre de présentation ; autorisez les fenêtres pop-up' },
};

let currentLocale = DEFAULT_LOCALE;
let staticInitialized = false;
const trackedText = [];
const trackedAttrs = [];
const ATTR_NAMES = ['title', 'aria-label', 'placeholder', 'data-tip', 'alt'];

export function normalizeLocale(value) {
  const raw = String(value || '').replace(/_/g, '-').toLowerCase();
  if (!raw) return '';
  if (raw === 'zh' || raw.startsWith('zh-cn') || raw.startsWith('zh-sg') || raw.startsWith('zh-hans')) return 'zh-CN';
  if (raw.startsWith('zh-tw') || raw.startsWith('zh-hk') || raw.startsWith('zh-mo') || raw.startsWith('zh-hant')) return 'zh-TW';
  if (raw.startsWith('ja')) return 'ja';
  if (raw.startsWith('es')) return 'es';
  if (raw.startsWith('pt')) return 'pt';
  if (raw.startsWith('de')) return 'de';
  if (raw.startsWith('fr')) return 'fr';
  if (raw.startsWith('en')) return 'en';
  return '';
}

function detectInitialLocale() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return DEFAULT_LOCALE;
  try {
    const saved = globalThis.localStorage && localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved && LOCALE_IDS.includes(saved)) return saved;
  } catch {
    // ignore storage failures
  }
  return DEFAULT_LOCALE;
}

currentLocale = detectInitialLocale();

export function getLocale() {
  return currentLocale;
}

export function isSupportedLocale(locale) {
  return LOCALE_IDS.includes(locale);
}

export function t(key, vars) {
  const source = String(key == null ? '' : key);
  let message = source;
  if (currentLocale !== DEFAULT_LOCALE) {
    const entry = DICT[source];
    if (entry && typeof entry[currentLocale] === 'string') message = entry[currentLocale];
  }
  if (!vars) return message;
  return message.replace(/\{(\w+)\}/g, (match, name) => (vars[name] == null ? match : String(vars[name])));
}

export function hasKey(key) {
  return Object.prototype.hasOwnProperty.call(DICT, key);
}

export function translateRaw(key, locale) {
  const entry = DICT[key];
  if (!entry) return key;
  if (locale === DEFAULT_LOCALE) return key;
  return entry[locale] || key;
}

function applyTracked() {
  for (const record of trackedText) {
    if (!record.node.isConnected) continue;
    record.node.nodeValue = record.lead + t(record.key) + record.trail;
  }
  for (const record of trackedAttrs) {
    if (!record.el.isConnected) continue;
    record.el.setAttribute(record.attr, t(record.key));
  }
}

export function applyStaticI18n() {
  if (!staticInitialized) return;
  applyTracked();
}

export function initStaticI18n(root) {
  if (staticInitialized || typeof document === 'undefined') return;
  const scope = root || document.body;
  if (!scope) return;
  staticInitialized = true;
  document.documentElement.lang = currentLocale;
  const skipTextSelector = 'script,style,noscript,textarea,[data-i18n-skip]';
  const skipAttrSelector = 'script,style,noscript,[data-i18n-skip]';
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest(skipTextSelector)) return NodeFilter.FILTER_REJECT;
      if (!/[\u4e00-\u9fff]/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let node;
  while ((node = walker.nextNode())) {
    const raw = node.nodeValue;
    const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const key = match ? match[2] : '';
    if (!key) continue;
    trackedText.push({ node, key, lead: match[1], trail: match[3] });
  }
  for (const el of scope.querySelectorAll('*')) {
    if (el.closest(skipAttrSelector)) continue;
    for (const attr of ATTR_NAMES) {
      const value = el.getAttribute(attr);
      if (!value || !/[\u4e00-\u9fff]/.test(value)) continue;
      trackedAttrs.push({ el, attr, key: value.trim() });
    }
  }
  applyTracked();
}

export function setLocale(locale, options = {}) {
  const next = LOCALE_IDS.includes(locale) ? locale : normalizeLocale(locale) || DEFAULT_LOCALE;
  currentLocale = next;
  if (options.persist !== false && typeof window !== 'undefined' && typeof document !== 'undefined') {
    try {
      globalThis.localStorage && localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore storage failures
    }
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
    applyStaticI18n();
  }
  return currentLocale;
}

export function getDictionaryKeys() {
  return Object.keys(DICT);
}

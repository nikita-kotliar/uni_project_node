# file-organizer

CLI-інструмент для аналізу, дедублікації, організації та очищення директорій.
У прикладі використовую 
C:\Users\Admin\Downloads

---

## Команди

### `scan` - аналіз директорії

Рекурсивно сканує директорію та виводить детальну статистику: кількість і розмір файлів, розбивку по розширеннях, розподіл за віком, топ найбільших файлів і найстаріший файл.

```bash
node file-organizer.js scan /path/to/directory

Приклад bash:
node file-organizer.js scan "C:\Users\Admin\Downloads"
node file-organizer.js scan C:\\Users\\Admin\\Downloads
node file-organizer.js scan C:/Users/Admin/Downloads

# або

npm run scan -- /path/to/directory

Приклад powershell:
npm run scan -- "C:\Users\Admin\Downloads"
npm run scan -- C:\\Users\\Admin\\Downloads
npm run scan -- C:/Users/Admin/Downloads
```

**Приклад виведення:**
```
📂 Scanning: C:/Users/Admin/Downloads

📊 Scan Results:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total files: 416
Total size:  4.15 GB

By File Type:
  .7z           1 files   1.86 GB
  .exe         17 files   1.28 GB
  .jpg         63 files   223.5 MB
  .mov          2 files   178.0 MB
  .msi          4 files   150.1 MB
  (other)     329 files   474.5 MB

File Age:
  Last 7 days:    21 files
  Last 30 days:   48 files
  Older than 90:  331 files

Largest files:
  1. Fooocus_win64_2-5-0.7z         1.86 GB
  2. Docker Desktop Installer.exe   590.3 MB
  3. jdk-21_windows-x64_bin.exe     164.3 MB

Oldest file: desktop.ini (modified 1307 days ago)
```

---

### `duplicates` - пошук дублікатів

Знаходить файли з однаковим вмістом за допомогою SHA-256 хешів. Для ефективної роботи з великими файлами використовуються streams (`fs.createReadStream`).

```bash
node file-organizer.js duplicates /path/to/directory

Приклад bash:
node file-organizer.js duplicates "C:\Users\Admin\Downloads"
node file-organizer.js duplicates C:\\Users\\Admin\\Downloads
node file-organizer.js duplicates C:/Users/Admin/Downloads

# або

npm run duplicates -- /path/to/directory

Приклад powershell:
npm run duplicates -- "C:\Users\Admin\Downloads"
npm run duplicates -- C:\\Users\\Admin\\Downloads
npm run duplicates -- C:/Users/Admin/Downloads
```

**Приклад виведення:**
```
🔍 Searching for duplicates in: C:/Users/Admin/Downloads

Found 23 duplicate groups (99.2 MB wasted):

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Group 1 (5 copies, 430 B each):
  SHA-256: ccc60a2ea01eab...

  📄 C:\Users\Admin\Downloads\30 (1).svg
  📄 C:\Users\Admin\Downloads\30 (2).svg
  📄 C:\Users\Admin\Downloads\30 (3).svg
  📄 C:\Users\Admin\Downloads\30 (4).svg
  📄 C:\Users\Admin\Downloads\30.svg

  Wasted space: 1.7 KB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Group 2 (2 copies, 1.7 MB each):
  SHA-256: ec470b177820bf...

  📄 C:\Users\Admin\Downloads\5c568404-f4aa-4211-b2c5-29ba1ecb18b0.png
  📄 C:\Users\Admin\Downloads\ChatGPT Image 27 трав. 2025 р., 03_03_54.png

  Wasted space: 1.7 MB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Group 3 (2 copies, 2.5 KB each):
  SHA-256: c870bebb2d58e7...

  📄 C:\Users\Admin\Downloads\797128d1-dbfd-48ad-8bbb-ea562aed6545StreamTasks (1).java
  📄 C:\Users\Admin\Downloads\797128d1-dbfd-48ad-8bbb-ea562aed6545StreamTasks.java

  Wasted space: 2.5 KB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Group 4 (2 copies, 2.9 KB each):
  SHA-256: 610de629b90608...

  📄 C:\Users\Admin\Downloads\99cee68b-ad8a-49f0-b71d-01fe96970eachometask1.csv
  📄 C:\Users\Admin\Downloads\hometask1.csv

  Wasted space: 2.9 KB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Group 5 (2 copies, 341.4 KB each):
  SHA-256: 9957b83f2345d9...

  📄 C:\Users\Admin\Downloads\AUT. DESPACHO PARTICULARES (1).pdf
  📄 C:\Users\Admin\Downloads\AUT. DESPACHO PARTICULARES.pdf

  Wasted space: 341.4 KB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Group 6 (2 copies, 584.7 KB each):
  SHA-256: f762a953a0ec1e...

  📄 C:\Users\Admin\Downloads\DALL·E 2025-02-25 13.10.18 - A desert highway with a long, open road stretching into the distance. The scenery features sand dunes on both sides, with occasional dry bushes and a .png
  📄 C:\Users\Admin\Downloads\DALL·E 2025-02-25 13.10.18 - A desert highway with a long, open road stretching into the distance. The scenery features sand dunes on both sides, with occasional dry bushes and a .webp

  Wasted space: 584.7 KB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Group 7 (2 copies, 122.6 KB each):
  SHA-256: d24d782443b239...

  📄 C:\Users\Admin\Downloads\efeffe5e-d295-44f6-b06e-0f7256c058c9Master - TestRail.pdf
  📄 C:\Users\Admin\Downloads\Master - TestRail.pdf

  Wasted space: 122.6 KB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Group 8 (2 copies, 4.1 MB each):
  SHA-256: 5cec7e7b6d4d70...

  📄 C:\Users\Admin\Downloads\F1-Spain-2025-Survival-Guide (1).pdf
  📄 C:\Users\Admin\Downloads\F1-Spain-2025-Survival-Guide.pdf

  Wasted space: 4.1 MB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Group 9 (3 copies, 1.1 MB each):
  SHA-256: 5440d54dffd01e...

  📄 C:\Users\Admin\Downloads\GENERAL ADMISSION_0_0_0_barcelonaf1_388Q1L49O2VB0E (1).pdf
  📄 C:\Users\Admin\Downloads\GENERAL ADMISSION_0_0_0_barcelonaf1_388Q1L49O2VB0E.pdf
  📄 C:\Users\Admin\Downloads\Telegram Desktop\GENERAL ADMISSION_0_0_0_barcelonaf1_388Q1L49O2VB0E.pdf

  Wasted space: 2.2 MB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💾 Total wasted space: 99.2 MB
```

---

### `organize` - сортування файлів по категоріях

Копіює файли з вихідної директорії в цільову, розкладаючи їх по папках:  
`Documents`, `Images`, `Archives`, `Code`, `Videos`, `Other`.

- Оригінальні файли не видаляються.
- Великі файли (>= 10 MB) копіюються через streams (`pipeline`).
- При конфлікті назв автоматично додається суфікс: `file(1).pdf`, `file(2).pdf`.

```bash
node file-organizer.js organize /source/dir --output /target/dir

Приклад bash:
node file-organizer.js organize "C:\Users\Admin\Downloads" --output "C:\Users\Admin\Desktop\Downloads"
node file-organizer.js organize C:\\Users\\Admin\\Downloads --output C:\\Users\\Admin\\Desktop\\Downloads
node file-organizer.js organize C:/Users/Admin/Downloads --output C:/Users/Admin/Desktop/Downloads

# або

npm run organize -- /source/dir --output /target/dir

Приклад powershell:
npm run organize -- "C:\Users\Admin\Downloads" --output "C:\Users\Admin\Desktop\Downloads"
npm run organize -- C:\\Users\\Admin\\Downloads --output C:\\Users\\Admin\\Desktop\\Downloads
npm run organize -- C:/Users/Admin/Downloads --output C:/Users/Admin/Desktop/Downloads
```


**Приклад виведення:**
```
📦 Organizing: C:/Users/Admin/Downloads
Target: C:/Users/Admin/Desktop/Downloads

Creating folders...
  ✓ Documents/
  ✓ Images/
  ✓ Archives/
  ✓ Code/
  ✓ Videos/
  ✓ Other/

✅ Organization complete!

Summary:
  Documents   :  156 files → Organized/Documents/
  Images      :  135 files → Organized/Images/
  Archives    :   50 files → Organized/Archives/
  Code        :   14 files → Organized/Code/
  Videos      :    4 files → Organized/Videos/
  Other       :   57 files → Organized/Other/

Total copied: 416 files (4.15 GB)
```

**Категорії файлів:**

| Категорія  | Розширення                                              |
|------------|---------------------------------------------------------|
| Documents  | .pdf .docx .doc .txt .md .xlsx .pptx .odt .rtf .csv   |
| Images     | .png .jpg .jpeg .gif .svg .webp .bmp .tiff .ico        |
| Archives   | .zip .rar .tar .gz .7z .bz2 .xz                        |
| Code       | .js .ts .py .java .cpp .html .css .json .xml .sh ...  |
| Videos     | .mp4 .avi .mkv .mov .webm .flv .wmv .m4v              |
| Other      | всі інші                                               |

---

### `cleanup` - видалення старих файлів

Знаходить файли, які не змінювались довше за вказану кількість днів.  
Без `--confirm` - лише перегляд (dry run). З `--confirm` - фактичне видалення.

```bash
# Показати список без видалення
node file-organizer.js cleanup /path/to/directory --older-than 90

Приклад bash:
node file-organizer.js cleanup "C:\Users\Admin\Downloads" --older-than 90
node file-organizer.js cleanup C:\\Users\\Admin\\Downloads --older-than 90
node file-organizer.js cleanup C:/Users/Admin/Downloads --older-than 90

# або

npm run cleanup -- /path/to/directory --older-than 90

Приклад powershell:
npm run cleanup -- "C:\Users\Admin\Downloads" --older-than 90
npm run cleanup -- C:\\Users\\Admin\\Downloads --older-than 90
npm run cleanup -- C:/Users/Admin/Downloads --older-than 90


# Фактичне видалення
node file-organizer.js cleanup /path/to/directory --older-than 90 --confirm

Приклад bash:
node file-organizer.js cleanup "C:\Users\Admin\Downloads" --older-than 90 --confirm
node file-organizer.js cleanup C:\\Users\\Admin\\Downloads --older-than 90 --confirm
node file-organizer.js cleanup C:/Users/Admin/Downloads --older-than 90 --confirm

# або

npm run cleanup -- /path/to/directory --older-than 90 --confirm

Приклад powershell:
npm run cleanup -- "C:\Users\Admin\Downloads" --older-than 90 --confirm
npm run cleanup -- C:\\Users\\Admin\\Downloads --older-than 90 --confirm
npm run cleanup -- C:/Users/Admin/Downloads --older-than 90 --confirm

```

**Приклад виведення:**
```
🧹 Cleanup: C:/Users/Admin/Downloads
Looking for files older than 90 days...

Found 331 files to delete:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
0b78defe-74c0-4341-b93d-3f3b210d1e74.jpg
  Size: 126.0 KB
  Modified: 314 days ago (2025-06-04)

100178179643-1.jpg
  Size: 454.0 KB
  Modified: 354 days ago (2025-04-25)

100178179643-2.jpg
  Size: 559.1 KB
  Modified: 354 days ago (2025-04-25)

... (328 more files)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Total: 331 files (1.56 GB)

⚠️  DRY RUN MODE: No files were deleted.
To actually delete these files, run with --confirm flag.
```

**З `--confirm`:**
```
🧹 Cleanup: C:/Users/Admin/Desktop/ppf
Looking for files older than 0 days...

Found 3 files to delete:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Новий Microsoft Visio Drawing.vsdx
  Size: 0 B
  Modified: 0 days ago (2026-04-14)

Новий Презентація Microsoft PowerPoint.pptx
  Size: 0 B
  Modified: 0 days ago (2026-04-14)

Новий Текстовий документ.txt
  Size: 0 B
  Modified: 0 days ago (2026-04-14)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Total: 3 files (0 B)

⚠️  DRY RUN MODE: No files were deleted.
To actually delete these files, run with --confirm flag.

Found 3 files to delete:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Новий Microsoft Visio Drawing.vsdx
  Size: 0 B
  Modified: 0 days ago (2026-04-14)

Новий Презентація Microsoft PowerPoint.pptx
  Size: 0 B
  Modified: 0 days ago (2026-04-14)

Новий Текстовий документ.txt
  Size: 0 B
  Modified: 0 days ago (2026-04-14)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️  DELETING 3 files (0 B). This action cannot be undone!


🧹 Cleanup: C:/Users/Admin/Desktop/ppf
Looking for files older than 0 days...


✅ Cleanup complete!
Deleted: 3 files (0 B freed)
```

---

## Структура проєкту

```
file-organizer/
├── package.json          # конфігурація, "type": "module", npm scripts
├── .gitignore
├── README.md
├── file-organizer.js     # точка входу, CLI парсинг, відображення
└── lib/
    ├── scanner.js        # команда scan
    ├── duplicates.js     # команда duplicates
    ├── organizer.js      # команда organize
    └── cleanup.js        # команда cleanup
```

Кожен модуль - клас-наслідник `EventEmitter`. Бізнес-логіка відокремлена від відображення: класи генерують події (`file-found`, `copy-complete` тощо), а `file-organizer.js` підписується на них та малює прогрес-бар у реальному часі.

---

## Обробка помилок

Усі файлові операції загорнуті в `try...catch`. Коди помилок обробляються явно:

- `ENOENT` - директорія або файл не знайдено
- `EACCES` - немає прав доступу
- інші - виводиться повне повідомлення

При критичній помилці програма завершується з кодом `1` (`process.exit(1)`).

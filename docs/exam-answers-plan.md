# خطة نموذج الإجابة: Exam Answer Sheets

This plan adds the **answer sheet** (نموذج الإجابة) to the exam screen. A student opens an exam, solves it, then reveals the official answer pages and compares them with the questions.

| Screen | Design | Route |
|---|---|---|
| **8c · Exam + answer sheet viewer (MVP)**: three tabs, reveal button, reveal sheet, compare view | [`design/Exams & Leagues App – 8c · Exam + answer sheet viewer (MVP).html`](<design/Exams & Leagues App – 8c · Exam + answer sheet viewer (MVP).html>) | `src/app/grades/[gradeId]/[sectionId]/[subjectId]/[examId].tsx` |
| **8c · Viewer, الإجابة tab**: the same component opened on the answers tab | [`design/Exams & Leagues App – 8c · Viewer — الإجابة tab.html`](<design/Exams & Leagues App – 8c · Viewer — الإجابة tab.html>) | same |

Status: **All 4 phases done** (2026-12-06), checked on web; native (Android/iOS) testing still to do. Phase 4: «مقارنة» split view (fixed 50/50, §3 #7 default) and the «إجابة» badges (§6 #4: built now). Phase 3: Phase 3: answers locked behind «هل انتهيت من الحل؟», the reveal remembered per exam (§3 #2 default kept), `?view=answers`, checked on web. Phase 2: dark viewer with «الامتحان | الإجابة» tabs (no lock yet; «مقارنة» comes in Phase 4), checked on web. Phase 1: `answerImages` on `Exam`, `hasAnswers()`, `pagesLabel()` moved to `content.ts`. Test exam with answers: `first-preparatory/general/fiqh-shafii/2024-first-term-cairo` (2 pages, the only one so far).

The data already exists. The dashboard (`../azhar-exams-dashboard`, see its `docs/answer-sheets-plan.md`) uploads answer pages to `answerImages` on the exam document. **No backend, rules or dashboard change is needed.** All the work is in this app.

The work is split into **four phases** (see [§5](#5-implementation-phases)):

1. **Data layer:** `answerImages` on `Exam`, a `hasAnswers()` helper
2. **Viewer restyle and tabs:** dark header, «الامتحان | الإجابة | مقارنة» tabs, a reusable page list
3. **Reveal flow:** «انتهيت من الحل؟» button, the bottom sheet, locked tabs, remembering the reveal
4. **Compare view and «إجابة» badges** on the exam lists

---

## 1. Data (already in Firestore)

```
grades/{g}/sections/{s}/subjects/{sub}/exams/{e}
  images:        ExamImage[]   ← exam pages (already used)
  answerImages:  ExamImage[]   ← answer-sheet pages, same shape and order rules
```

- `ExamImage` is the same type the app already has (`id, url, thumbUrl, width, height`, plus `publicId, size, uploadedAt`, which we don't need).
- **A missing field or an empty array means "no answer sheet yet".**
- Exam documents are public (`match /{path=**}/exams/{examId} { allow read: if true; }`), so answers are readable by guests too. The reveal step is a **study nudge, not security** (dashboard plan §9.1 (c)).
- The existing `useExam()` listener already returns the whole document, so **answers come in with the same read**. No extra query.
- Cloudinary images live in `…/{exam}/answers/`. The URLs already have `f_auto,q_auto`, so `expo-image` with `cachePolicy="memory-disk"` works the same as for exam pages.

---

## 2. What the design shows

Canvas 390×844, dark (`#0F172A`), Cairo, RTL.

### 2.1 Header (replaces the native stack header)

Background `#111A2E`, bottom border `#1E293B`, padding `14 16 12`, gap 12.

- Row (gap 10):
  - **Back button** 44×44, radius 12, `#1E293B`, border `#334155`, chevron pointing right (RTL back), `aria-label` «رجوع».
  - **Title** «{subject} · {term}» (17px, 800), e.g. «الفقه الشافعي · الفصل الأول».
  - **Subtitle** «{grade} · {governorate} · {year}» (12px, `#94A3B8`, year `dir="ltr"`).
  - **Download button** 44×44 «حفظ الامتحان والإجابة للاستخدام بدون إنترنت». Out of scope (§3 #8).
- **Tab bar** (`role="tablist"`, «طريقة العرض»): 3 equal columns, gap 4, padding 4, radius 14, `#1E293B`.
  - Tabs **«الامتحان» / «الإجابة» / «مقارنة»**, h40, radius 10, 14px 700.
  - Selected: `#4F46E5` / white. Not selected: transparent / `#94A3B8`.
  - Before the reveal, «الإجابة» and «مقارنة» show a **14px lock icon**. Tapping a locked tab opens the reveal sheet instead of switching.

### 2.2 «الامتحان» tab

- Scroll area on `#020617`, padding `14 14 110` (room for the bottom bar), gap 10.
- Each page: white background, radius 6, full width, then a caption **«صفحة 1 من 2»** (12px, `#94A3B8`, centred).
- **Bottom bar** (absolute, `#0F172A`, top border `#1E293B`, padding `12 16 16`): full-width button **«انتهيت من الحل؟ اعرض الإجابة»** with a check icon (h54, radius 16, `#4F46E5`, 16px 800).
  - Before the reveal it opens the sheet. After the reveal it switches to «الإجابة».

### 2.3 Reveal sheet («هل انتهيت من الحل؟»)

Bottom sheet over `rgba(2,6,23,0.72)`. Tapping the backdrop closes it.

- Sheet `#111A2E`, top border `#334155`, radius `24 24 0 0`, padding `10 20 28`, gap 12, centred text, 40×5 grab handle.
- 64×64 tile, radius 20, amber `rgba(245,158,11,0.16)` / `#FBBF24`, with a "document + check" icon.
- Title **«هل انتهيت من الحل؟»** (20px, 800).
- Body **«حاول حلّ الأسئلة بنفسك أولًا، ثم قارن إجاباتك بالنموذج — هكذا تتعلّم أكثر.»** (14px, `#94A3B8`, line-height 1.8).
- **«نعم، اعرض الإجابة»** (h54, `#4F46E5`, 800) → reveal and open «الإجابة».
- **«ليس بعد، أكمل الحل»** (h48, 1.5px `#334155` border, transparent) → close.

### 2.4 «الإجابة» tab

- Same scroll area (padding `14 14 24`, no bottom bar).
- A **green banner** at the top: `rgba(16,185,129,0.12)`, border `rgba(16,185,129,0.35)`, text `#6EE7B7`, 13px 700, check icon: **«نموذج الإجابة الرسمي · صفحتان»** (page count with the same Arabic wording as `pagesLabel()` in `exam-card.tsx`).
- Answer pages with the same caption «صفحة 1 من 2». The mock draws the page as text, labelled «صورة توضيحية — تُرفع صورة النموذج الحقيقي». **We show the real `answerImages` images.**

### 2.5 «مقارنة» tab

The screen splits into two equal panes on `#020617`:

- **Top pane: the exam.** Label row (padding `6 14`, 12px 700): «الامتحان» (`#CBD5E1`) and the current page «ص 1» (`#94A3B8`). Pages scroll on their own.
- **Divider** 22px, `#111A2E`, borders `#334155`, with a 44×5 `#475569` handle.
- **Bottom pane: the answers.** Label «الإجابة» in `#6EE7B7`, its own «ص N» and its own scroll.

---

## 3. Decisions

| # | Topic | Decision |
|---|---|---|
| 1 | **No answers for this exam** | Hide the tab bar and the bottom button. The screen is just the exam pages, as today but in the new style. |
| 2 | **Remember the reveal** | Save it **per exam** in AsyncStorage (`answers-revealed:{grade}/{section}/{subject}/{exam}`), so a student who already revealed isn't asked again. If storage fails, the reveal lasts until the screen closes. |
| 3 | **Deep link to answers** | Optional `?view=answers` param (matches the second design file). It still goes through the reveal sheet unless the exam was already revealed. |
| 4 | **Theme** | The screen moves to the dark `Brand` palette with `headerShown: false` (`darkScreenOptions`), like the other redesigned screens. Page backgrounds stay white so scans look right. |
| 5 | **Zoom** | Keep tap → `PageViewerModal` (pinch, swipe, zoom buttons). It already takes a URL list, so it works for answers as-is. The inline `ZoomControls` bar is **removed** from the tabs: the design has no room for it and it would sit on the bottom button. (Open question §6 #2.) |
| 6 | **Tab state** | Each tab keeps its **own scroll position** (tabs stay mounted and are hidden with `display: 'none'`), so flipping between questions and answers is instant. |
| 7 | **Compare panes** | MVP: a **fixed 50/50 split**. The handle is drawn but not draggable (the design marks it `aria-hidden`). Making it draggable is a follow-up. «ص N» follows the first visible page (`onViewableItemsChanged`). |
| 8 | **Download for offline** | **Out of scope.** The button is not shown. `expo-image` already caches viewed pages on disk. |
| 9 | **Subtitle governorate** | Not stored on the exam. Show «{grade} · {year}» for now; the governorate can come later by porting `REGION_NAMES` from the dashboard (`src/lib/governorates.js`). (Open question §6 #3.) |
| 10 | **Title** | `{subject} · {termLabel(term)}`, falling back to `examTitle(exam)` when there's no term. |
| 11 | **Wide screens (web/tablet)** | Same layout, pages capped at the current `MAX_BASE_PAGE_WIDTH` (900). Side-by-side compare on wide screens is a follow-up. |

---

## 4. Files

### New

| File | What it does |
|---|---|
| `src/components/exam/viewer-header.tsx` | Back button, title, subtitle, optional tab bar. |
| `src/components/exam/viewer-tabs.tsx` | The three tabs with lock icons. Built on the dark `SegmentedControl` look, but with a lock icon and a `locked` flag (or extend `SegmentedControl` with an optional `icon` per option). |
| `src/components/exam/page-list.tsx` | Vertical `FlatList` of `ExamImage`s with the «صفحة N من M» caption, tap → `onOpenPage(index)`, optional header (the green banner), and `onVisiblePageChange` for compare. Extracted from today's `[examId].tsx` so all three tabs reuse it. |
| `src/components/exam/reveal-sheet.tsx` | The «هل انتهيت من الحل؟» bottom sheet. Reuse the sheet pattern from `photo-sheet.tsx`. |
| `src/components/exam/compare-view.tsx` | Two `PageList`s split 50/50 with labels and the divider. |
| `src/hooks/use-answers-revealed.ts` | `[revealed, reveal()]`, read from and saved to AsyncStorage per exam key. |

### Changed

| File | Change |
|---|---|
| `src/data/content.ts` | `answerImages?: ExamImage[]` on `Exam`; `hasAnswers(exam)`; move `pagesLabel()` here from `exam-card.tsx` so the banner reuses it. |
| `src/app/grades/[gradeId]/[sectionId]/[subjectId]/[examId].tsx` | Rewritten around the new components: tab state, reveal flow, one `PageViewerModal` that opens on whichever page set was tapped. |
| `src/app/_layout.tsx` | The exam route gets `darkScreenOptions`. |
| `src/components/icons.tsx` | Add the "document + check" icon for the sheet (`LockIcon`, `CheckIcon`, `BackIcon` already exist). |
| `src/components/home/exam-card.tsx` | Small «إجابة» chip when `hasAnswers(exam)`. |
| `src/app/grades/[gradeId]/[sectionId]/[subjectId]/index.tsx` | Subtitle «{N} صفحة · إجابة» when the exam has answers. |

### Screen state (sketch)

```ts
type Tab = 'exam' | 'answers' | 'compare';

const answers = exam.answerImages ?? [];
const [revealed, reveal] = useAnswersRevealed(examKey);
const [tab, setTab] = useState<Tab>(initialView === 'answers' && revealed ? 'answers' : 'exam');
const [sheetOpen, setSheetOpen] = useState(initialView === 'answers' && !revealed);
const [viewer, setViewer] = useState<{ set: 'exam' | 'answers'; index: number } | null>(null);

const pickTab = (next: Tab) => (next !== 'exam' && !revealed ? setSheetOpen(true) : setTab(next));
const confirmReveal = () => { reveal(); setSheetOpen(false); setTab('answers'); };
```

---

## 5. Implementation phases

Each phase can be built, checked (`npx expo lint`, `npx tsc --noEmit`) and committed on its own.

### Phase 1: Data layer

- [x] `answerImages` on `Exam`, `hasAnswers()`, move `pagesLabel()` into `content.ts`.
- [x] Check that an exam with answers has `answerImages` in the same shape as `ExamImage` (checked in Firestore: 1 of 245 exams, `2024-first-term-cairo` above).

### Phase 2: Viewer restyle and tabs

- [x] Extract `PageList` from `[examId].tsx` and switch it to the dark design (`#020617`, white pages, radius 6, captions).
- [x] `ViewerHeader` + `ViewerTabs`; the route uses `darkScreenOptions`.
- [x] «الامتحان» and «الإجابة» tabs both mounted, keeping their scroll. Tabs hidden when there are no answers (§3 #1).
- [x] Green banner at the top of the answers list.
- [x] Page viewer modal opens the right set.

### Phase 3: Reveal flow

- [x] `useAnswersRevealed` hook (AsyncStorage, try/catch).
- [x] Lock icons on «الإجابة» / «مقارنة»; tapping them opens the sheet.
- [x] Bottom button «انتهيت من الحل؟ اعرض الإجابة» on the exam tab, with list padding so the last page isn't hidden under it.
- [x] `RevealSheet` with both buttons and backdrop close; Android back button closes it.
- [x] `?view=answers` param (§3 #3).

### Phase 4: Compare view and badges

- [x] `CompareView`: two independent lists, labels, «ص N» from the visible page, divider.
- [x] «إجابة» chip on the Home exam card and in the subject's exam list.
- [ ] Manual test on Android (dev build), iOS and web: an exam with answers, one without, a guest, a reveal that survives an app restart, RTL layout, long subject names (title ellipsis).

---

## 6. Open questions for review

1. **Remember the reveal per exam (§3 #2)?** Or ask every time the exam is opened, which is a stronger "try first" nudge?
2. **Zoom (§3 #5):** is tap-to-open-fullscreen enough, or should a small zoom control stay inline (e.g. above the bottom button)?
3. **Subtitle governorate (§3 #9):** port the governorate names from the dashboard now, or leave it as «{grade} · {year}»?
4. **Badges in the lists (Phase 4):** wanted in this feature, or later?
5. **Draggable compare divider (§3 #7):** needed for the MVP, or fixed 50/50 is fine?

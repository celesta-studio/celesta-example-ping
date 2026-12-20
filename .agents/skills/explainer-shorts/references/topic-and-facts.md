# Topic selection and fact sheet

## Topic gate

Pick a topic only if all are true:

- **Twist in one line.** A widely repeated belief that a primary source quietly
  contradicts or complicates (「最初のバグは蛾」→ 日誌の “actual”; 「ping は略語」→
  作者本人「ソナーの音」).
- **The proof is a document you can show.** A logbook page, a letter, an RFC, a
  patent, the author's own web page. The 見せ場 is that document on screen.
- **The owner can audit it.** Prefer the owner's own fields (networking, Unix,
  programming, computing history). Avoid medicine, food health claims, politics,
  disputed histories (QWERTY), and stories whose only source is a quote site.
- **No living private individual at the centre**, no tragedy as the hook.
- **Series fit.** The title can take the form 【○○の語源】 or 【○○の舞台裏】.

Keep a backlog in lessons.md with one line per candidate: twist, primary source,
risk.

## Fact sheet

One table, numbered with a per-episode prefix (F, P, C …):

| # | 主張 | 根拠 | 確度 |
| --- | --- | --- | --- |
| P1 | one checkable sentence | [title](url), page/section | ◎ / ○ / △ |

- ◎ primary source opened and read. ○ reliable secondary only. △ disputed —
  never stated flatly in the script.
- Under the table, list **「脚本で使わないこと」**: tempting claims you could not
  confirm (who coined it first, exact origin of a word, motives, deaths).
- Record the date sources were checked (資料の確認日) for the description.

## Research habits

- Open the page you cite; a search snippet is not a source.
- When a source quotes someone second-hand, keep that hedge in the script.
- Note page numbers / anchors so the owner can find the line in seconds.
- For text documents, give the owner a one-line command to re-check
  (例: `curl -s <rfc> | grep -ic ping`).

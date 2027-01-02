# Matching and input decisions

## Rules

1. Shared valid email or phone + same person name → merge. A connected chain may
   merge only if every pair has the same name. Each merged row cites a directly
   connected source row as its witness; the witness need not be the kept row.
2. Shared identifier + compatible names (initial, added/omitted part, suffix,
   possible nickname) → uncertain, separate contacts.
3. Shared identifier + plainly different names → separate contacts. A common
   full name part can conservatively create an uncertain pair; it never merges.
4. Same name without a shared identifier → uncertain, separate contacts.
5. Conflicting alternatives → no arbitrary winner. A direct bridge joins neither
   side; a longer connected component with incompatible names stays separate.
6. Organisation-only rows use organisation names in place of person names. They
   do not merge with person rows.

Missing names and unresolvable Chinese-to-pinyin comparisons with shared identifiers
are uncertain. Invalid email/phone tokens are retained and flagged; they do not
provide match evidence. Unrelated rows are not listed just because a name is unknown.

## Name formatting

Unicode compatibility width normalization, case folding, accent removal (with ø, ł, đ,
ħ, ŧ and ı, whose stroke or missing dot Unicode does not treat as an accent), punctuation,
spacing, part order, and Dr/Mr/Mrs/Ms/Prof title tokens are formatting. Suffixes
remain significant. The tool does not invent a nickname dictionary. A shared name
part can suggest compatibility for review, but never equality.

Chinese names are equal only when their characters are equal after width/spacing
normalization. Simplified and traditional characters are not silently substituted
for one another. Pinyin comparison applies only between a Chinese name and a Latin
name, using the table below. Equal pinyin never makes two Chinese spellings equal.

## Pinyin coverage and ambiguity

`pinyin.json` is the maintained coverage list, authored for this skill without an
external dataset. It includes common surnames such as 王, 李, 张, 陈, 刘, 林, 周 and
given-name characters such as 一, 诺, 晓, 雯, 雨, 明, 文, 婷. Some traditional characters
are included individually. Compound surnames are listed explicitly; if any character
has no supported reading, that name is unresolvable too.

Arrays enumerate the readings, including polyphonic characters. Tones are removed;
ü is written `v` and Latin input accepts ü/v/u:. Case, spaces, tone marks and comma
formatting do not change the comparison. Family-first spellings can join given-name
syllables (`Zhou Zimo`), space them (`He Yu Tong`) or use a comma (`HE, Yutong`).
Given-first forms from the brief also work, moving the family chunk as a whole;
individual given-name syllables are never reordered. A dynamic comparison checks
every listed reading without generating exponentially many aliases or selecting
the most common pronunciation. There is no lookup or fallback pronunciation.

A matched character/pinyin name needs a shared valid email or phone to merge (R1).
Its reason identifies the characters, the pinyin reading and the shared identifier.
Without a shared identifier the pair stays uncertain (R4). If a pinyin row fits two
different character names and links only to one, it merges with that one and remains
uncertain against the other. If it links to both through a shared family address or
phone, it joins neither, with an uncertain pair against each (R5). Character names
are still compared literally, so homophones cannot collapse into one contact.

An exact Chinese spelling can still match itself without transliteration. A name
with an unsupported character is added to Values needing review. If it shares an
identifier with a Latin-name row, that pair is uncertain with the character-level
reason. If no candidate partner exists, its review item remains visible without a
fabricated pair. The README lists all covered characters; the JSON records their
readings. This is a finite Mandarin table, not a complete name or dialect dictionary.

## Identifiers

Email normalization trims whitespace, lowercases, normalizes width and removes
`mailto:`, invisible format characters (direction marks, zero-width characters, BOM),
a pair of straight or curly quotes around the whole address and one full stop at its
end. Semicolons, commas and whitespace separate multiple addresses. No provider-specific dot or plus-tag rules. The syntax check is deliberately modest;
it is not an RFC validator or delivery check. Display-name mailbox strings may need
review. The original cell is retained regardless of parsing.

Phone normalization removes spaces and punctuation, invisible format characters, a
leading `tel:` or text apostrophe, and reads every typographic dash as a hyphen. A
phone written as a number in a text cell keeps its digits: a trailing `.0` is dropped
from bare digits and from a number of ten or more digits written without other dots
(`604-555-0134.0`), and an exponent is expanded only when all digits are written. Numeric
XLSX cells are expanded from decimal/exponent notation without floating-point rounding.

These are not read as phones. In a phone column they go to `unverified_phones`:

- dates, year ranges, decimals, coordinates and negative numbers (`2019-2024`, `2026-12-01`);
- ranges, two local numbers run together, and half numbers
  (`604-555-0134–36`, `555-0134 – 555-0139`, `555-0134 555-0139`, `604-555-0134/36`, `030/1234567`);
- any other trailing `.0` (`604.555.0134.0`, `555013.0`), whose meaning is unclear;
- `6.04555E+09`, which has lost digits, and cells with words in them (`Mobile: …`).

Equal digits match; a national number can match a recognized 1–3 digit country calling-code prefix,
dropping its leading trunk zero. `00` and `+` international forms are recognized.
Matching compares digits only; the plus matters only for how the clean number is
written (see Assembly and output). No country is inferred from a name, email or address. This permissive suffix rule is
required by the brief and can equate ambiguous national numbers across countries.

Extensions must agree, also in `tel:` links (`;ext=12`). Missing/different extensions do not support a phone merge;
same/compatible names sharing the base number are uncertain. An independently shared
email still provides R1 evidence. Several phone values may be separated by semicolons,
slashes or newlines. Invalid/unrecognized forms stay in `unverified_phones`.

## Readers

CSV row numbers are logical spreadsheet rows, not physical text lines inside quoted
multiline cells. Empty lines between data remain rows. Unicode whitespace-only rows
after the last content row are not counted. Byte-exact originals preserve even those
trailing rows. UTF-8/BOM detection precedes legacy decoding. Strict GBK, GB18030 and
Windows-1252 candidates are compared without replacement characters. Identical
GBK/GB18030 text is one reading, recorded as GBK when that narrower codec suffices.
Coherent CJK runs/headings favor the Chinese reading. Accented Latin words favor
Windows-1252 when the competing reading embeds stray CJK characters in Latin words.
This is deterministic text evidence, not proof of the exporter's original codec.
If neither reading has decisive evidence, refuse with short samples of each and
request `--encoding`. Symbol-only or very short legacy text can remain ambiguous.

Header detection examines the first 50 possible header rows and looks for the
transition to contact values. The latest field-label row before that transition
is selected, so an earlier title/group row cannot consume the real field row as
data. Everything through the final field row is recorded as header/preamble;
blank/contact rows below it remain data. There is no three-row header limit.
Column aliases are defined in `HEADER_MAP` through `ALIASES` in the implementation.
Roles also use up to 200 nonempty sampled values per column. A Latin value matching
a supported Chinese name in that column counts as a name shape, including lowercase
spaced syllables or a fully joined spelling. Valid email/phone
shapes supply missing roles or correct contradictory labels.

A phone word in the last heading row makes the column a phone column whatever the length
of its numbers: phone, tel, mobile, cell, WhatsApp, Telefon, Handy, téléphone, portable,
teléfono, móvil, 电话, 手机, 联系方式, 電話, 手機. This needs one value with seven or more
digits, so `Phone 1 - Label` stays out, and values that are mostly email addresses make it an
email column. Each value that is no phone is flagged on its own. Amounts or
ids under such a heading are read as phones too.

Under any other heading, a column counts as phones if at least three quarters of its
values can be phones and at least half of those are written in a phone form:
`+44 7700 900163`, `(604) 555-0134`, `604-555-0134`, `07700 900163`. Otherwise it is not
used. If at least half of its values can be phones (bare digits under `Work`, `Number`,
`Contact`, `Order` or no heading), a warning in the audit, the terminal, the report and
the workbook Summary names the column and asks to rename it to `Phone` if they are phones.
Columns headed with a plain `Date`, `Created`, `Updated`, `Notes`, `Status`, `Country` or `Address`
give no warning. Another date heading, such as `Opt-in Date`, gives this warning when its values
are bare digits like `20261201`.

These columns are kept out of phone matching because of their own heading:

| Heading | What happens |
|---|---|
| An id: id, order ID, SKU, UPC, zip, postal, postcode, tracking, invoice, or order, member, membership or account with no., number or # | Not used as phones. Plain digits give no warning; values mostly written like phones give the warning above |
| A phone word and a date word: date, timestamp, 日期, 时间 (`Mobile Opt-in Date`) | The values decide. Not used when more than half of the filled cells are dates: `20261201`, or with separators. The warning above appears only if there are phones between the dates. Otherwise it is a phone column, as in `Mobile (date updated)` or `联系电话（工作时间）` |
| Somebody else: emergency, next of kin, 紧急 | Phones, emails and names are not used and do not appear in the clean contact. A warning names the column when it holds phones or emails |

A phone word wins over an id word: `Order Phone` and `Mobile No.` are phone columns.
`Non-emergency phone` is the person's own phone.

These columns are taken out after the role of every column is decided, so leaving one out gives
no other column a new role. Rows that would stay apart with every column read stay apart
without it too; when they now look like one person, the pair is listed as uncertain.

Known limits:

- Only the column's own heading, in the last heading row, decides. A group heading
  `Emergency contact` above `Name` and `Phone` is not seen, so these columns are used like the
  person's own; rename them to `Emergency name` and `Emergency phone` first.
- `Parent Phone` and `Guardian Phone` are used like any phone, because in a school list they
  are often the only one; rename the column if they should not match.
- `Mobile Updated` is read as a phone column, so `20261201` under it counts as a phone: the
  heading may as well mean the new number. Times written as one long number of seconds
  (`1796115600`) are not recognized as dates either.
- Under `Phone (date updated)`, eight-digit phones that can be read as dates (`20281201`) count
  as dates, so a column made up mostly of them is not used and gives no warning.
- If a title or the first contact is taken for the header row, a heading such as `Emergency phone`
  can be missed. Check the header rows in the audit and use `--header-row N`.
- The id, date and emergency words are English and Chinese only.
- If real phones stand under `Member No`, rename the column to `Phone`; for plain digits there
  is no warning.

Name/organisation shapes and adjacent name parts supply remaining roles. Recognized auxiliary fields
such as IDs, notes, dates and countries are excluded from contact-role inference.
Recognized person-name labels are not changed to organisations just because a
surname resembles an organisation word. Chinese split names use surname-first
order; Latin split names use given-name-first order.

Multiple equally plausible name columns remain unassigned. No identified name
column produces a source-specific warning in the audit, the terminal's first
summary line, the report before its count, and the workbook Summary. Rows are still
accounted for and organisation matching can still operate, but person matching
must be reviewed. `column_role_evidence` records the labels, shape counts and
reason for every inferred role. Data cells in
merged ranges are not propagated. A repeated header is `not_contact`, with a reason.
Other non-data structures are conservatively retained as contacts or empty rows;
this version does not guess that a total or separator row can be discarded.

`--header-row N` explicitly selects the last header row. It applies to all input
sheets in that run. Blank sheets contribute a source entry and zero data rows.
Nonempty sheets are accounted for even when column roles cannot all be identified;
the missing-name warning requires review before relying on the result. They are
not silently skipped. Files with identical basenames require separate runs or
distinctly named copies so audit source references remain unambiguous.

## Assembly and output

The first source row in a contact is kept; other rows are merged. Source order is
CLI file order, then workbook sheet order, then spreadsheet row order. Record IDs
are deterministic for that ordering. No timestamps or random IDs are introduced.

Primary names/organisations use the first nonempty normalized value. All spelling
variants and different emails remain. Equivalent phone formats use the longest
digit form, with the alternatives in `observed_values` (digits only) and an assembly
change record. The clean number starts with `+` when a source row wrote that form
with an explicit country code, as `+` or `00`: `6045550134` and `+1 (604) 555-0134`
become `+16045550134`. A form that no row wrote with a country code stays digits
only, even when it is long enough to contain one (`1 604 555 0134` keeps its
eleven digits and gets no plus); a country code is never added or guessed. An
extension follows as before: `+16045550134 x12`. Every workbook cell is written as text, so a
spreadsheet program shows the plus and does not read the value as a formula or a
number. The cell exactly as typed stays in the row's `original` values and in the
report's source rows. Other columns are preserved in original rows rather than guessed into a
single address, date or note. `changes` and the workbook account for normalization.

All workbook cells are text. Original formulas cannot execute in the output. XLSX
date serials, styles, raw XML and cached formula values remain in audit metadata;
the tool does not recreate Excel's presentation or calculate formulas. The entire
source workbook can be restored exactly from the embedded source bytes.

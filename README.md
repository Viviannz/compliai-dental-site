# compliai-dental-site

Source for **dentalcompliance.app**. Static site, no build step, deployed via Netlify
(project `compliai-dental`). Pushing to `main` deploys automatically.

## Layout

| Path | What it is |
|---|---|
| `index.html` | Homepage. Contains the Pickaxe screener embed. |
| `pricing.html` | Plans and free trial. Served at `/pricing`. Prices must match the Pickaxe access groups. |
| `use-cases.html` | Library of dental AI use cases with verdicts. Served at `/use-cases`. |
| `terms.html` | Terms, disclaimer, verdict key. Served at `/terms`. |
| `privacy.html` | Privacy policy. Served at `/privacy`. Update it if the screener's AI model, platform or plan changes. |
| `newsletter.html` | Page to share for the free weekly email. Served at `/newsletter`. |
| `newsletter-confirm.html` | Where the confirmation link lands. Not indexed. |
| `newsletter.css`, `newsletter.js` | The sign-up box, shared by the homepage, use cases, blog and `/newsletter`. |
| `netlify/` | Two functions that run sign-up through Resend. |
| `blog/index.html` | Blog listing. Served at `/blog`. |
| `blog/<slug>.html` | An individual post. Served at `/blog/<slug>`. |
| `blog/POST-TEMPLATE.html` | Scaffolding for new posts. Not linked, not indexed. |

## Publishing a post

1. Copy `blog/POST-TEMPLATE.html` to `blog/<slug>.html`.
2. Replace every `{{PLACEHOLDER}}`.
3. Add a card to `blog/index.html` between the `POSTS:START` / `POSTS:END` markers,
   newest first.
4. Add the same card to the blog section of `index.html` (keep it to the newest three).
5. Add the post URL to `sitemap.xml`.
6. Commit and push. Netlify deploys in about thirty seconds.

## Adding a use case card

1. In `use-cases.html`, copy an `<article class="case ...">` block between the
   `CASES:START` / `CASES:END` markers.
2. Give it a new `id`, and set `data-category`, `data-verdict` (`green`, `amber` or `red`)
   and `data-country`. The verdict colour is also a class on the `<article>`.
3. Update the checked date and the country named in the last line of the card.
4. For a new category or country, add a matching filter button. The country filter
   appears by itself once cards for two countries exist.

Every card is approved by Dr Vivian before it goes live. Sponsors never affect a verdict.

## Weekly email

Free, three ready-made scenarios a week. Paid plans screen the reader's own material.

- Sign-up is confirmed by email: `/api/newsletter/subscribe` sends a link, and only
  `/api/newsletter/confirm` adds the person to the list.
- Netlify needs `RESEND_API_KEY` (full access), `RESEND_SEGMENT_ID` and `RESEND_TOPIC_ID`.
  Until all three are set, the box says sign-up did not work.
- Send each issue to that segment **with the topic set**, so that unsubscribing from this
  email does not affect other Dental Amplify emails.
- Dr Vivian approves every issue before it is sent.
- The sign-up wording is what people consent to. Change it together with `/privacy#newsletter`.

## Cross-posting with Dental Amplify

The same post may run in full on both dentalcompliance.app and dentalamplify.com
(`Viviannz/dental-amplify-site`).

Exactly one site is the original. **Both copies set `rel="canonical"` to the original
URL.** Google then credits one source and neither site is penalised for duplicate
content. Decide the canonical per post: compliance-first pieces belong here,
practice-growth pieces belong on Dental Amplify.

## Danger zones

- Do not change the Pickaxe deployment id `deployment-578811f3-bff2-4778-8bf0-e2786066e08f` (swapped 9 Oct 2026; loaded via studio.pickaxe.co bundle.js)
  or remove the `<div>` that carries it.
- The screener is embedded on both `index.html` and `use-cases.html`. Change both together, one embed per page.
- Do not remove the Pickaxe loader script before `</body>`.
- Do not remove the disclaimer from the footer or from under the screener.
- The screener's brain, its email gate and its theme all live in Pickaxe Studio,
  not in this repo.

## House style

UK English. No em dashes. Calm and clear, no hype. Never present a verdict as legal
advice, and never claim the tool is fully compliant or regulator-approved.

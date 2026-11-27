<img src="assets/icon.svg" width="64" height="64" alt="">

# Hampton Tutoring

The website for Hampton Tutoring, one-to-one online maths tutoring from Key Stage 3 to GCSE: <https://hamptontutoring.uk>

It's a plain static site with no build step and nothing running on a server. GitHub Pages publishes it straight from the root of `main`, and every push to `main` goes live within a minute or two.

## What's where

| Path | What it is |
| --- | --- |
| `index.html` | The home page |
| `404.html` | "Page not found" page |
| `assets/css/site.css` | All styles. Colours and fonts are set once at the top as CSS variables |
| `assets/js/site.js` | Puts the email address on the page, runs the mobile menu, and sends the contact form |
| `assets/fonts/` | Bricolage Grotesque and Inter, hosted on the site itself (SIL Open Font License, see the `OFL-*.txt` files) |
| `assets/img/` | Photos (JPEG and WebP at two sizes), icons and the link-preview image |
| `favicon.svg` | Browser tab icon |
| `CNAME` | Tells GitHub Pages to serve the site at hamptontutoring.uk. Don't delete it |

## Preview it on your computer

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## After changing the CSS or JavaScript

GitHub Pages tells browsers to keep files for 10 minutes, so a visitor can end up with a new page and an old stylesheet. The `?v=` on the `site.css` and `site.js` links in `index.html` and `404.html` stops that: when it changes, browsers fetch the new files. Update it with:

```sh
V=$(cat assets/css/site.css assets/js/site.js | shasum | cut -c1-8)
sed -i '' -E "s#(assets/css/site\.css|assets/js/site\.js)(\?v=[a-z0-9]+)?\"#\1?v=$V\"#g" index.html 404.html
```

## Brand

- **Colours:** Evergreen `#10302A`, Paper `#F4F6F3`, Highlighter `#F5D547` (the one accent), Leaf `#276B54`, Sage `#E4ECE7`, Rule `#D9E1DC`.
- **Fonts:** Bricolage Grotesque for headings, Inter for body text.
- **Logo:** on light backgrounds the mark sits in its evergreen tile. On dark backgrounds it stands on its own.
- **Copy:** written in the first person, with no em dashes and no phone number.

## Contact form

Messages go through [Web3Forms](https://web3forms.com) to the Hampton Tutoring inbox. The free plan allows 250 messages a month.

- **Access key:** the hidden `access_key` field in `index.html`. It isn't a secret. It only tells Web3Forms which inbox to deliver to, and it can't be used to read messages.
- **Spam:** a hidden honeypot field catches simple bots, and an hCaptcha check (Web3Forms' free site key) catches the rest. For it to be enforced, hCaptcha needs to be the spam check chosen in the Web3Forms dashboard; then messages without it are refused.
- **Email address:** it never appears in the HTML. `assets/js/site.js` assembles it in the browser, so bots that scrape page source for addresses don't find it.

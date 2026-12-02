# WfWI Nigeria · 25th Anniversary Digital Impact Page

One mobile-first page, three phases, one address.

## Run
    python -m venv env && source env/bin/activate
    pip install -r requirements.txt
    python build.py            # -> dist/index.html
    python -m http.server -d dist 8000

## Edit content
Everything is in `content.yaml`. Empty fields are hidden or show "coming soon".
Wrap words in *asterisks* in titles for the italic gold accent.

## Switch phase (10 Dec morning)
Set `phase: event` in content.yaml, commit, push. Netlify redeploys in ~1 min.
Preview any phase without rebuilding: `index.html?phase=event`

## QR codes (anchors are fixed, never rename them)
Table tags / screens:  /?src=table#programme   /?src=screen#programme
Walls:                 /?src=wall#journey  #impact  #stories  #16days
Souvenir tags:         /?src=souvenir
Invitations:           /?src=invite   (partners: /?src=invite#partner)
Donate (optional):     /?src=give#support

## Go live (Netlify)
1. Push this folder to a new GitHub repo (branch: main).
2. Netlify -> Add new site -> Import from GitHub -> pick the repo.
   Build settings are read from netlify.toml automatically.
3. Site settings -> Domain management -> add the final domain.
4. Forms: enquiries appear under Netlify -> Forms -> partner-enquiry.
   Add an email notification there to forward them to the WfWI contact.
Every push to main redeploys in about a minute.

## Still needed from WfWI (shown as "coming soon" on the page)
- Final web address
- Partnership contact: name, role, email
- Country Director's welcome message (~80 words)
- Keynote speaker's name, photo and bio; other guests/panelists
- Six women's stories + portraits + signed consent
- 16 Days: activities, photos, numbers, pledge wording
- Partner and sponsor list + logos
- Documentary link (YouTube ID goes in watch.films)
- Hero photo (optional)
- Set site.url in content.yaml to the live address (needed for the share preview)
- Confirm: impact figures, 2002 vs 2004 USA trip, 2008 clinic mention,
  donate link campaign code (currently IWD2025)

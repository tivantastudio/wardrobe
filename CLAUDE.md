# Tivanta wardrobe designer

Malik se Hindi mein, aasan shabdon mein baat karo. Kuch mitane ya chalu cheez badalne se pehle batao ki kya hoga, aur "haan" ka intezaar karo.

- `index.html`: poora app. GitHub Pages par sirf dekhne wala (viewer) version hai, factory link aur QR isi par khulte hain. `main` par push = live.
- `office/`: designer version. `python3 office/build.py` isi `index.html` se `office/dist/` banata hai (form, AI box, login ke saath).
  Isliye hisaab, 3D ya cutting ka bug `index.html` mein theek karo; form ka `office/src/panel.html`, AI ka `office/src/ai.js` aur `ai.php` mein.
- Live jagah: Hostinger, `app.tivantastudio.com/wardrobe/` = `domains/app.tivantastudio.com/public_html/wardrobe/`. Badli hui `dist` files wahin daalo (`hosting_files_start-upload`, `overwrite: true`).
- Usi domain ki baaki files (`api.php`, `app.js`, ...) aur `~/tivanta_data` alag hisaab wale app ke hain: mat chhedo. `auth.php` uske login ko sirf padhta hai.
- Kaarigar login: malik designer mein "Factory ko bhejo" > "Kaarigar" se code banate hain aur design dikhate hain. `office/src/crew.php` (login, list), `work.js` (kaarigar ka page `work.html`), `crew.js` (malik ka box). Data `~/tivanta_wardrobe/crew.json` mein: mat mitao. Kaarigar ko sirf 3D, cutting list, sheet aur drawing dikhni chahiye; client ka naam, material, AI aur hisaab kabhi nahin.
- OpenRouter key: `~/tivanta_keys/openrouter.env`, web folder ke bahar. Malik designer ki "AI ki setting" se daalte hain. Repo ya chat mein kabhi nahin.
- AI sirf form bharta hai. Unit badalna, ginti ka milaan aur cutting ka hisaab hamesha code karta hai.
- Link ka format (`enc`/`dec`) mat todo: purane QR sticker usi par chalte hain.
- Kism (`d.ty`): khaali = wardrobe, K/U/T kitchen, V vanity, F furniture, B bed (`buildBed`). Kism wale link `v3-…`, wardrobe ke `v2-…` jaise pehle the. `build()` badlo to wardrobe ka cutting purane jaisa hi aana chahiye.
- Job ki PDF: `office/src/pdf.php` + `pdf.js`. Files `~/tivanta_wardrobe/pdf/` mein (web folder ke bahar), sirf malik ko dikhti hain. Ek PDF 25 MB, kul 5 GB tak. Client ki files hain: malik ke kahe bina mat mitao.
- Saare job: `office/src/jobs.php` + `jobs.js`, data `~/tivanta_wardrobe/jobs.db` (web folder ke bahar, sirf malik). Client ka asli kaam hai: mat mitao. "Hatao" sirf chhupata hai. Server purane roop par likhne nahin deta, dono roop bachte hain: ye niyam mat todo.

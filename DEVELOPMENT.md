# Running and editing this site

```bash
npm run dev     # http://localhost:3000
npm run build && npm start
```

- **Change any text, link or project:** `src/content/site.ts`
- **Change a 3D shape:** `src/components/scene/formations.ts`
- **Change colors:** the variables at the top of `src/app/globals.css`, and `PALETTE` in `src/components/scene/stage.ts`
- **Contact form:** put the three EmailJS IDs at the top of `src/components/ContactForm.tsx`. The email design is `emailjs/template.html`; paste it into the EmailJS template editor. Until the IDs are filled in, visitors are offered their own email app instead.
- **Asset sources and licenses:** `RESOURCES.md`

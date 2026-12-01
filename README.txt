REALDEAL IT WEBSITE — FINAL VERSION (6 pages, mega menu)

PREVIEW
Serve the folder (recommended): python3 -m http.server 8000  then open http://localhost:8000
Upload the whole folder as-is to any static host (cPanel, Netlify, Hostinger, Vercel, S3 and similar).
No server code or build step is needed.

FILES
  index.html        Home: six scroll-played video sections plus partners/stats band,
                    industries band with testimonial, and the quote form
  laptops.html      Laptops & mobile workstations
  about.html        About: Who we are, Why RealDeal IT, Industries, Technology partners, Company
  services.html     Services & support: Procurement, Deployment, Lifecycle, Solutions, process, FAQ
  equipment.html    Equipment catalog: Servers & AI systems, Networking, Storage & backup,
                    Workstations & desktops, Power & racks, Accessories & AV (with category filter)
  contact.html      Contact video, quote form, contact details
  assets/css/site.css   All styles, shared by every page
  assets/js/site.js     All behaviour, shared by every page
  assets/*.mp4          Videos (every frame a keyframe for smooth scroll playback)
  assets/*-poster.jpg   First-frame images shown while each video loads

MEGA MENU (same on every page) — where each link goes
  Products              → equipment.html (#servers, #workstations, #desktops, #ai-gpu, #networking, #storage,
                          #power, #cabling, #monitors, #peripherals, #conference-av, #catalog) and laptops.html
  Solutions             → services.html (#dc-buildouts, #ai-infrastructure, #network-modernization,
                          #device-rollouts, #refresh-programs)
  Services & support    → services.html (#sourcing, #logistics, #verified, #configuration, #staging,
                          #installation, #maintenance, #it-support, #itad)
  Partners              → about.html#partners
  Industries            → about.html#industries
  About                 → about.html (#who, #why, #company)
  Customer portal, Track order → contact.html (until real portal / tracking URLs exist)
  Get a quote           → contact.html
  Desktop: opens on hover. Phones/tablets (under 1020px): ☰ opens an accordion. Keyboard: Tab + Enter, Esc closes.
  The menu is written once in each HTML file's <header>; to change it, edit the same block on all 6 pages.

HOW THE PAGES WORK
- Each page opens with its own video, which plays as you scroll (and reverses on the way back up).
- Text and cards open with the scroll and reverse when you scroll back up.
- If a video section has more content than fits the screen (mostly on phones), the content pans
  slowly from top to bottom while the video plays, so nothing is cut off.
- Desktop: eased smooth scrolling. Phones/tablets: native touch scrolling. "Reduce motion": static version.
- Contact video: the drawn "Request Equipment" and "View Catalog" buttons are real links.

QUOTE FORM (home page and Contact page)
Fields: Name, Company, Work email, Phone, What do you need?, Quantity / timeline, Message.
Name, Company and Work email are required. Submitting opens the visitor's email app with the
enquiry filled in. Links such as contact.html?topic=networking pre-select the matching option.
To use a form service later (Formspree, HubSpot), give <form id="enquiry-form"> an action URL
and remove the submit handler marked "Enquiry form" in site.js.

BEFORE PUBLISHING — REPLACE THESE PLACEHOLDERS (all visible on the site, in [brackets])
1. Email hello@realdealit.com (18 places in the 6 HTML files). Replace all at once, for example:
     sed -i 's/hello@realdealit.com/sales@yourdomain.com/g' *.html
   Then remove the "Placeholder details" notes under the two forms.
2. [Phone], [Email], [Address], Mon–Fri [hours], and "within [24 hours]" (home quote section, Contact page, footer).
3. Home stats: [X]+ Enterprise clients, [X]k Products available, [X]h Average deployment
   (and confirm "100% Verified hardware").
4. Testimonial: "[Approved client quote...]" and [NAME] · [TITLE], [COMPANY] (home and About). Use a real, approved quote only.
5. Partner brands (home band, About partners, menu, catalog ranges): keep only brands RealDeal IT is
   authorized with or actually supplies, and swap names for official partner logos if permitted.
6. About → Company: Leadership, Careers and News & insights placeholders (add content or remove them
   from the menu and footer).
7. Footer links currently "#": LinkedIn, Privacy policy, Terms, Return policy.
8. Customer portal and Track order (menu) point to the Contact page until real URLs exist.
9. Service claims to confirm before launch: 24/7 IT support, on-site installation, global logistics,
   asset recovery (ITAD), configuration & imaging, staging & integration.
10. Logo: the header uses a text lockup. Replace it with the approved logo when available.

QUALITY CHECKS COMPLETED
- Every menu, footer and page link and every anchor resolves; no duplicate ids.
- All text measured against its real background on desktop and mobile: passes WCAG AA contrast.
- Tested: mega menu (hover, tap, keyboard), smooth scrolling, video playback on scroll, content panning,
  scroll reveal, catalog filter, deep links from other pages, quote form and email generation,
  reduced motion. No script errors on any page.

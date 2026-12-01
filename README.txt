REALDEAL IT WEBSITE — FINAL VERSION (50 pages, mega menu, smooth scroll animation)

PREVIEW
Serve the folder (recommended): python3 -m http.server 8000  then open http://localhost:8000
Upload the whole folder as-is to any static host (cPanel, Netlify, Hostinger, Vercel, S3 and similar).
No server code or build step is needed.


FILES (50 pages)
  Main pages     index.html (home), laptops.html, equipment.html (all products), services.html,
                 about.html, contact.html
  Products       servers, workstations, desktops, ai-gpu-systems, networking, storage,
                 racks-power-cooling, cables-connectivity, monitors-displays, peripherals,
                 conference-room-av  (.html)
  Solutions      data-center-buildouts, ai-infrastructure, network-modernization,
                 device-rollouts, hardware-refresh
  Services       sourcing, global-logistics, verified-hardware, configuration-imaging,
                 staging-integration, onsite-installation, maintenance-warranty, it-support,
                 asset-recovery
  Partners       partners (all), partner-dell, partner-hpe, partner-cisco, partner-lenovo,
                 partner-nvidia, partner-microsoft, partner-apple
  Industries     big-tech, saas-software, ai-research, finance, healthcare
  Company        why-realdeal-it, leadership, careers, news
  Utility        customer-portal, track-order (order-status form that opens an email)
  assets/css/site.css     All styles, shared by every page
  assets/js/site.js       All behaviour, shared by every page
  assets/frames/<name>/   The scroll animations as numbered still frames (001.webp, 002.webp ...)
  assets/*-poster.jpg     First frame of each animation, shown instantly while frames load

MEGA MENU (same on every page)
  Every menu item has its own page (see FILES). The menu section you are in is underlined.
  Desktop: opens on hover. Phones/tablets (under 1020px): the menu button opens an accordion.
  Keyboard: Tab + Enter, Esc closes. The menu is written into each HTML file's <header>; to change it,
  edit the same block on every page (a find-and-replace across all .html files works well).

SMOOTH SCROLL ANIMATION (why frames instead of video files)
  Scrubbing an .mp4 with the scroll makes the browser seek inside the video on every movement, so the
  picture lags and catches up in jumps (measured: more than 2 frames behind the scroll 99% of the time).
  Each animation is now a set of still frames drawn on a <canvas> at the exact scroll position, so it
  never lags. Frames load coarse-to-fine, and only for sections near the screen. Blur effects over
  moving video were removed, because they forced the browser to re-blur on every frame.

  To replace an animation, export the new video, delete the old frames, then create new ones, e.g.:
    ffmpeg -i new-server.mp4 -vf "fps=24,scale=1280:-2" -c:v libwebp -quality 74 assets/frames/server/%03d.webp
  Update data-frames="N" on every <canvas data-seq="server"> tag (N = number of frame files),
  and replace assets/server-poster.jpg with the first frame.

HOW THE PAGES WORK
- Each page opens with its own animation, which plays as you scroll (and reverses on the way back up).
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
1. Email hello@realdealit.com (in every HTML file). Replace all at once, for example:
     macOS/Linux:  sed -i 's/hello@realdealit.com/sales@yourdomain.com/g' *.html
     Windows PowerShell (run in the site folder):
       Get-ChildItem *.html | ForEach-Object { (Get-Content $_ -Raw) -replace 'hello@realdealit.com','sales@yourdomain.com' | Set-Content $_ -Encoding utf8 }
   Then remove the "Placeholder details" notes under the two forms.
2. [Phone], [Email], [Address], Mon–Fri [hours], and "within [24 hours]" (home quote section, Contact page, footer).
3. Home stats: [X]+ Enterprise clients, [X]k Products available, [X]h Average deployment
   (and confirm "100% Verified hardware").
4. Testimonial: "[Approved client quote...]" and [NAME] · [TITLE], [COMPANY] (home, About and the five industry pages). Use a real, approved quote only.
5. Partner brands (home band, About partners, menu, catalog ranges): keep only brands RealDeal IT is
   authorized with or actually supplies, and swap names for official partner logos if permitted.
6. Leadership, Careers, News & insights and Customer portal pages contain [Placeholder] sections;
   Track order uses an email request until live tracking exists.
7. Footer links currently "#": LinkedIn, Privacy policy, Terms, Return policy.
8. Each partner page (partner-*.html) has a "Partner status" placeholder: confirm authorized status per brand.
9. Service claims to confirm before launch: 24/7 IT support, on-site installation, global logistics,
   asset recovery (ITAD), configuration & imaging, staging & integration.
10. Logo: the header uses a text lockup. Replace it with the approved logo when available.

QUALITY CHECKS COMPLETED
- All 50 pages: every menu, footer and page link and every anchor resolves; no duplicate ids; no orphan pages.
- All text measured against its real background on desktop and mobile: passes WCAG AA contrast.
- Tested: mega menu (hover, tap, keyboard), smooth scrolling, frame-accurate animation on scroll, content
  panning, scroll reveal, catalog filter, deep links, quote and track-order forms, reduced motion.
  No script errors on any of the 50 pages (desktop, mobile, reduced motion).

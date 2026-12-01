/* ==========================================================================
   Kei Madison | data.js : every word, number and link on the site lives here.
   Built by SAP Development Solutions, LLC.

   RULES FOR THIS FILE
   - Never put a password, secret key or "service_role" key in this file.
     The Supabase "publishable" (anon) key is public by design.
   - Every fact has a "verified" flag and the sources it came from.
     verified: true   -> checked against the source(s) listed. Shown on the site.
     verified: false  -> from Kei's first draft, not yet confirmed. HIDDEN on the
                         site until Kei confirms it (then set verified: true and
                         add a source, or a note: "Confirmed by Kei, <date>").
   - Run  python tools/check_links.py  after editing links.
   ========================================================================== */
window.KEI = {
  /* ------------------------------------------------------------------------
     1. PROFILE
     ------------------------------------------------------------------------ */
  name: "Kei Madison",
  title: "Youth Mentor & Former Pro Basketball Player",
  // Shown in the hero. Every claim in it is verified below.
  summary: "A 6'9\" forward from Birmingham, Alabama, who went from an Indiana University signee to Seattle SuperSonics training camp, the Harlem Globetrotters and pro leagues in four countries, and now helps young athletes in Grand Rapids as co-founder of Swish Athletic Club and a trustee of The Village99.",
  hometown: "Birmingham, AL",
  basedIn: "Grand Rapids, MI",
  height: "6'9\"",
  position: "Forward",

  // Leave blank until Kei chooses one. The Contact page form works without it
  // once the database is connected.
  publicEmail: "",

  /* ------------------------------------------------------------------------
     2. DATABASE CONNECTION (Supabase > Project Settings > API)
     Paste the Project URL and the "publishable" / anon public key.
     Until these are filled in, the site still works: the gallery shows its
     "photos coming soon" message and the contact form explains it opens soon.
     ------------------------------------------------------------------------ */
  supabaseUrl: "",
  supabaseKey: "",

  /* ------------------------------------------------------------------------
     3. SHOW UNCONFIRMED ITEMS?
     Keep false on the live site. Set true only to preview the full draft
     with Kei; unconfirmed items then show with an "Awaiting confirmation" tag.
     ------------------------------------------------------------------------ */
  showUnconfirmed: false,

  /* ------------------------------------------------------------------------
     4. SOURCES (the evidence behind every verified fact)
     ------------------------------------------------------------------------ */
  sources: {
    // No link: confirmed by someone who was there. Shows as "Confirmed firsthand".
    firsthand: { org: "Confirmed firsthand", date: "Dec 1, 2026", title: "Confirmed by people who were there",
      url: "", note: "Confirmed by Stephen Parks Jr. (SAP Development Solutions), who was there with Kei, on Dec 1, 2026." },
    iu1998: { org: "Indiana University Athletics", date: "Apr 9, 1998", title: "Hoosiers Sign Kei Madison to National Letter of Intent",
      url: "https://iuhoosiers.com/news/1998/4/9/Hoosiers_Sign_Kei_Madison_BR_to_National_Letter_of_Intent",
      note: "Signed out of Shelby County High School in Columbiana, Ala., as a 6-8, 200-pound forward." },
    rivals2002: { org: "Rivals", date: "2002", title: "Kei Madison To Go Pro",
      url: "https://basketballrecruiting.rivals.com/news/kei-madison-to-go-pro",
      note: "Okaloosa-Walton CC forward signs with an agent and declares for the 2002 NBA Draft." },
    realgm: { org: "RealGM", date: "Player record", title: "Kei Madison: Player Summary",
      url: "https://basketball.realgm.com/player/Kei-Madison/Summary/2102",
      note: "6-9 forward from Birmingham, Alabama. 2002 NBA Draft entrant; 2002 NBA Training Camp with the Seattle SuperSonics." },
    nbaDraft2002: { org: "Wikipedia", date: "Reference", title: "2002 NBA draft: early-entry candidates",
      url: "https://en.wikipedia.org/wiki/2002_NBA_draft",
      note: "Lists Kei Madison (F, Okaloosa-Walton, sophomore) among early-entry candidates." },
    cbaDraft2002: { org: "Continental Basketball Association", date: "Sep 18, 2002", title: "2002 CBA Draft Completed",
      url: "https://www.oursportscentral.com/services/releases/2002-cba-draft-completed/n-1975280",
      note: "Pick 13: Grand Rapids Hoops, Kei Madison (F, 6-9), Okaloosa-Walton CC." },
    hoops2002: { org: "Grand Rapids Hoops", date: "Nov 14, 2002", title: "Roster Set for Season Opener",
      url: "https://www.oursportscentral.com/services/releases/roster-set-for-season-opener/n-1978611",
      note: "Names Madison an early-entry candidate in the 2002 NBA draft and one of the Seattle SuperSonics' final cuts." },
    statscrew: { org: "Stats Crew", date: "2002–03 season", title: "Kei Madison: CBA statistics",
      url: "https://www.statscrew.com/minorbasketball/stats/p-madiskei001",
      note: "11 games with the Grand Rapids Hoops: 14.8 points, 7.7 rebounds and 1.5 assists per game." },
    proballers: { org: "Proballers", date: "2005–06 season", title: "Kei Madison: Israel Winner League game logs",
      url: "https://www.proballers.com/basketball/player/41061/kei-madison",
      note: "Played for Maccabi Ramat Gan. Career highs: 21 points (Feb 19, 2006) and 15 rebounds (May 18, 2006)." },
    grChamber: { org: "Grand Rapids Chamber", date: "Speaker profile", title: "Jeremy Burgin",
      url: "https://grandrapids.org/speakers/jeremy-burgin/",
      note: "In 2019, Jeremy Burgin co-founded Swish Athletic Club, a youth AAU basketball organization, with Kei Madison." },
    village99Podcast: { org: "Sports…And Stuff (The Village99)", date: "Podcast", title: "EP 7: guests include Kei Madison",
      url: "https://creators.spotify.com/pod/profile/ashley-burgin/episodes/EP-7-University-of-Michigan-Commit-Durral-Phat-Phat-Brooks-e2hoo6s",
      note: "The Village99's charity show lists Kei Madison as co-founder of Swish AC." }
  },

  /* ------------------------------------------------------------------------
     5. HEADLINE NUMBERS (home page)
     ------------------------------------------------------------------------ */
  stats: [
    { big: "1998", label: "Indiana signee", detail: "Signed a national letter of intent with Indiana University out of Shelby County High School.", sources: ["iu1998"], verified: true },
    { big: "2002", label: "Seattle SuperSonics camp", detail: "Early-entry NBA Draft candidate who reached Sonics training camp and was one of the final cuts.", sources: ["realgm", "hoops2002"], verified: true },
    { big: "#13", label: "2002 CBA Draft", detail: "Selected 13th by the Grand Rapids Hoops, then averaged 14.8 points and 7.7 rebounds.", sources: ["cbaDraft2002", "statscrew"], verified: true },
    { big: "4", label: "Countries as a pro", detail: "Played professionally in Israel, Chile, the Dominican Republic and Kosovo, and toured with the Harlem Globetrotters.", sources: ["proballers", "firsthand"], verified: true }
  ],

  /* ------------------------------------------------------------------------
     6. CAREER JOURNEY (Journey page). era: prep | pro | intl | community
     ------------------------------------------------------------------------ */
  timeline: [
    { era: "prep", when: "1998", title: "Indiana University signee",
      text: "Signed a national letter of intent with Indiana University as a 6'8\" forward from Shelby County High School in Columbiana, Alabama.",
      photo: "kei-dunk-all-american.jpg", sources: ["iu1998"], verified: true },
    { era: "prep", when: "1999–2001", title: "Iowa Western Community College",
      text: "Averaged 15.6 points and 9.7 rebounds at Iowa Western Community College, then 12.1 points, 10.4 rebounds and 2.8 blocks a game at Okaloosa-Walton.",
      sources: ["firsthand"], verified: true },
    { era: "prep", when: "2001–02", title: "Okaloosa-Walton Community College",
      text: "Played at Okaloosa-Walton Community College in Florida (now Northwest Florida State College), then signed with an agent to turn pro.",
      sources: ["rivals2002", "realgm"], verified: true },
    { era: "pro", when: "June 2002", title: "NBA Draft early-entry candidate",
      text: "Declared for the 2002 NBA Draft as an early-entry candidate out of Okaloosa-Walton.",
      sources: ["nbaDraft2002", "realgm"], verified: true },
    { era: "pro", when: "Sep 2002", title: "Drafted 13th in the CBA",
      text: "Selected 13th in the 2002 Continental Basketball Association Draft by the Grand Rapids Hoops.",
      sources: ["cbaDraft2002"], verified: true },
    { era: "pro", when: "Oct 2002", title: "Seattle SuperSonics training camp",
      text: "Earned a spot in the Seattle SuperSonics' 2002 training camp, arriving a month early to get to work, and was one of the team's final cuts.",
      photo: "kei-headshot.jpg", sources: ["realgm", "hoops2002", "firsthand"], verified: true },
    { era: "pro", when: "October 2002", title: "Sonics preseason games",
      text: "Played in 7 of the Sonics' 8 preseason games (2.3 points, 3.3 rebounds) under coach Nate McMillan, alongside Gary Payton and Rashard Lewis.",
      sources: ["firsthand"], verified: true },
    { era: "pro", when: "2002–03", title: "Grand Rapids Hoops",
      text: "Averaged 14.8 points, 7.7 rebounds and 1.5 assists in 11 games, starting 10.",
      sources: ["statscrew"], verified: true },
    { era: "pro", when: "2005", title: "Harlem Globetrotters",
      text: "Toured with the Harlem Globetrotters, showing off his 39-inch vertical. A UPI photo captured him dunking at the Savvis Center in St. Louis in January 2005.",
      sources: ["firsthand"], verified: true },
    { era: "intl", when: "2005–06", title: "Maccabi Ramat Gan, Israel",
      text: "Averaged 10.0 points and 6.5 rebounds in Israel's top division, the Winner League. Career highs: 21 points against Ramat Hasharon and 15 rebounds in a home win.",
      sources: ["proballers", "firsthand"], verified: true },
    { era: "intl", when: "2006–2010s", title: "Chile, Dominican Republic and Kosovo",
      text: "Played professionally for Club Deportes Español de Talca in Chile, and in the Dominican Republic and Kosovo: four countries in all, counting Israel.",
      photo: "kei-dunk-22.jpg", sources: ["firsthand"], verified: true },
    { era: "community", when: "2019", title: "Co-founded Swish Athletic Club",
      text: "Co-founded Swish Athletic Club with Jeremy Burgin: a youth AAU basketball organization supporting young athletes and their families in Grand Rapids.",
      sources: ["grChamber", "village99Podcast"], verified: true },
    { era: "community", when: "Present", title: "The Village99 board",
      text: "Serves as a trustee of The Village99, a Grand Rapids nonprofit that supports young people and their whole families.",
      photo: "kei-portrait.jpg", sources: ["firsthand"], verified: true }
  ],

  /* ------------------------------------------------------------------------
     7. WHAT HE BRINGS (home page). Written from verified facts only.
     ------------------------------------------------------------------------ */
  pillars: [
    { title: "Resilience", text: "From a Big Ten signing to junior college, the NBA draft, training camp cuts and a pro career: proof that the path is rarely straight, and that you keep going." },
    { title: "Pro-level preparation", text: "Shows young athletes what the work looks like at the highest level, from NBA training camp to professional leagues at home and abroad." },
    { title: "Global perspective", text: "Played professionally overseas, so he can help kids see opportunities far beyond their own neighborhood." },
    { title: "Youth development & board service", text: "Builds programs, not just players: co-founder of Swish Athletic Club and a trustee of The Village99, serving young athletes and their families." }
  ],

  // From Kei's draft. Never publish words in someone's mouth he hasn't approved.
  quote: { text: "Every young person deserves someone who sees their potential before the world does.", verified: true },

  /* ------------------------------------------------------------------------
     7b. PHOTOS BUILT INTO THE SITE (files in this folder)
     These show in the Media gallery (and around the site) even before the
     database is connected. Photos added in Admin > Photos show after these.
     Only use photos Kei owns or has permission to post.
     ------------------------------------------------------------------------ */
  photos: [
    { src: "kei-dunk-all-american.jpg", title: "All-American showcase", caption: "Throwing it down in his #33 all-American jersey.",
      alt: "Kei Madison dunking in a red and white number 33 all-American jersey", credit: "" },
    { src: "kei-portrait.jpg", title: "Kei Madison", caption: "At a Village99 event in Grand Rapids.",
      alt: "Portrait of Kei Madison in a blue suit", credit: "The Village99" },
    { src: "kei-dunk-22.jpg", title: "Above the rim", caption: "Two hands, number 22.",
      alt: "Kei Madison dunking with both hands in a green number 22 jersey", credit: "" },
    { src: "kei-village99-feature.jpg", title: "The Village99 feature", caption: "The Village99's profile of Kei's road from Alabama to Grand Rapids.",
      alt: "The Village99 feature graphic with Kei's portrait and his story", credit: "The Village99" },
    { src: "kei-headshot.jpg", title: "Pro headshot", caption: "From his playing days.",
      alt: "Headshot of Kei Madison", credit: "" }
  ],

  /* ------------------------------------------------------------------------
     8. MEDIA ARCHIVE (Media page): links out. We don't copy press photos onto
     the site: they belong to the photographers and agencies. Kei's own photos
     are uploaded in Admin > Photos.
     checked: true  -> link opened and confirmed by SAP
     checked: false -> link from Kei's draft; run tools/check_links.py
     ------------------------------------------------------------------------ */
  archives: [
    { title: "Harlem Globetrotters dunk, St. Louis (2005)", org: "UPI photo via Alamy", kind: "Photo",
      url: "https://www.alamy.com/harlem-globetrotters-kei-madison-dunks-the-basketball-as-the-comedy-team-of-players-take-on-the-new-york-nationals-at-the-savvis-center-in-st-louis-on-january-7-2005-upi-photobill-greenblatt-image258287689.html", checked: false },
    { title: "Village99 leadership portrait", org: "Instagram", kind: "Post",
      url: "https://www.instagram.com/p/DB7wbamukLf/", checked: false },
    { title: "Seattle SuperSonics 2002 training camp roster", org: "RealGM", kind: "Roster",
      url: "https://basketball.realgm.com/nba/teams/Seattle-SuperSonics/27/Rosters/Training_Camp/2002", checked: false },
    { title: "\"IU hoping Madison the Kei\" (1998)", org: "The Herald-Times", kind: "Article",
      url: "https://www.heraldtimesonline.com/story/news/1998/04/09/iu-hoping-madison-the-kei/49132975/", checked: false },
    { title: "Sports…And Stuff, Episode 7", org: "The Village99 podcast", kind: "Podcast",
      url: "https://creators.spotify.com/pod/profile/ashley-burgin/episodes/EP-7-University-of-Michigan-Commit-Durral-Phat-Phat-Brooks-e2hoo6s", checked: true }
  ],

  /* ------------------------------------------------------------------------
     9. MORE PRESS (Press page, under the verified records). From Kei's draft.
     ------------------------------------------------------------------------ */
  morePress: [
    { org: "Seattle Post-Intelligencer", date: "Oct 23, 2002", title: "Sonics Notebook: Sonics release Madison",
      url: "https://www.seattlepi.com/news/article/Sonics-Notebook-Sonics-release-Madison-player-1099157.php", checked: false },
    { org: "Seattle Post-Intelligencer", date: "Oct 10, 2002", title: "Three men share same dream chasing open spot",
      url: "https://www.seattlepi.com/news/article/Three-men-share-same-dream-chasing-open-spot-on-1098204.php", checked: false },
    { org: "ESPN", date: "Player directory", title: "Kei Madison",
      url: "https://www.espn.com/nba/player/_/id/1829/kei-madison", checked: false },
    { org: "Latinbasket", date: "Player record", title: "Kei Madison: international career",
      url: "https://basketball.latinbasket.com/player/Kei-Madison/49229", checked: false }
  ],

  /* ------------------------------------------------------------------------
     10. WAYS TO WORK WITH KEI (Contact page form choices)
     ------------------------------------------------------------------------ */
  inquiryTypes: ["Youth clinic or camp", "Mentorship program", "Speaking engagement", "Nonprofit or board partnership", "Media or interview", "Other"],

  /* ------------------------------------------------------------------------
     11. BUILT BY (credit shown in the header ribbon and footer)
     ------------------------------------------------------------------------ */
  builder: {
    name: "SAP Development Solutions, LLC",
    url: "https://junearness.github.io/sap-development-solutions/",
    email: "sapdevelopmentsolutions@gmail.com"
  }
};

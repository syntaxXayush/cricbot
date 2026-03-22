import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || process.env.Gemini_Api_Key;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
const GEMINI_MODELS = [
   "gemini-2.5-flash",
   "gemini-flash-latest",
   "gemini-2.0-flash",
   "gemini-pro-latest",
];
const INSTAGRAM_GRAPH_TOKEN = process.env.INSTAGRAM_GRAPH_TOKEN;
const INSTAGRAM_BUSINESS_ACCOUNT_ID = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
const X_BEARER_TOKEN = process.env.X_BEARER_TOKEN;
const TEAM_IMAGE_TRIGGER = /(team|squad|photo|poster|pic|image)/i;

const TEAM_IMAGE_CONFIG = [
   {
      teamName: "Royal Challengers Bengaluru",
      shortName: "RCB",
      aliases: ["rcb", "royal challengers", "virat", "virat kohli", "kohli"],
      instagramUsername: "royalchallengers.bengaluru",
      xUsername: "RCBTweets",
      colors: "red and gold",
      vibe: "defending champions, electric Bengaluru night stadium",
      officialSources: [
         { label: "Official Website", url: "https://www.royalchallengers.com" },
         { label: "Instagram", url: "https://www.instagram.com/royalchallengers.bengaluru/" },
      ],
   },
   {
      teamName: "Chennai Super Kings",
      shortName: "CSK",
      aliases: ["csk", "chennai", "dhoni", "ms dhoni", "ruturaj"],
      instagramUsername: "chennaiipl",
      xUsername: "ChennaiIPL",
      colors: "yellow and navy",
      vibe: "legacy champions, roaring crowd energy",
      officialSources: [
         { label: "Official Website", url: "https://www.chennaisuperkings.com" },
         { label: "Instagram", url: "https://www.instagram.com/chennaiipl/" },
      ],
   },
   {
      teamName: "Mumbai Indians",
      shortName: "MI",
      aliases: ["mi", "mumbai", "hardik", "rohit", "surya", "suryakumar"],
      instagramUsername: "mumbaiindians",
      xUsername: "mipaltan",
      colors: "blue and gold",
      vibe: "championship aura, floodlit Wankhede vibe",
      officialSources: [
         { label: "Official Website", url: "https://www.mumbaiindians.com" },
         { label: "Instagram", url: "https://www.instagram.com/mumbaiindians/" },
      ],
   },
   {
      teamName: "Kolkata Knight Riders",
      shortName: "KKR",
      aliases: ["kkr", "kolkata", "rahane", "shreyas"],
      instagramUsername: "kkriders",
      xUsername: "KKRiders",
      colors: "purple and gold",
      vibe: "bold, dramatic, high-contrast stadium mood",
      officialSources: [
         { label: "Official Website", url: "https://www.kkr.in" },
         { label: "Instagram", url: "https://www.instagram.com/kkriders/" },
      ],
   },
   {
      teamName: "Delhi Capitals",
      shortName: "DC",
      aliases: ["dc", "delhi", "axar", "kl rahul", "rahul"],
      instagramUsername: "delhicapitals",
      xUsername: "DelhiCapitals",
      colors: "blue and red",
      vibe: "young aggressive squad, capital city intensity",
      officialSources: [
         { label: "Official Website", url: "https://www.delhicapitals.in" },
         { label: "Instagram", url: "https://www.instagram.com/delhicapitals/" },
      ],
   },
   {
      teamName: "SunRisers Hyderabad",
      shortName: "SRH",
      aliases: ["srh", "hyderabad", "cummins", "pat cummins", "travis head", "klaasen"],
      instagramUsername: "sunrisershyd",
      xUsername: "SunRisers",
      colors: "orange and black",
      vibe: "explosive batting firepower, dramatic dusk sky",
      officialSources: [
         { label: "Official Website", url: "https://www.sunrisershyderabad.in" },
         { label: "Instagram", url: "https://www.instagram.com/sunrisershyd/" },
      ],
   },
   {
      teamName: "Rajasthan Royals",
      shortName: "RR",
      aliases: ["rr", "rajasthan", "jadeja", "sam curran", "nitish rana"],
      instagramUsername: "rajasthanroyals",
      xUsername: "rajasthanroyals",
      colors: "pink and royal blue",
      vibe: "regal, stylish and high-energy presentation",
      officialSources: [
         { label: "Official Website", url: "https://www.rajasthanroyals.com" },
         { label: "Instagram", url: "https://www.instagram.com/rajasthanroyals/" },
      ],
   },
   {
      teamName: "Punjab Kings",
      shortName: "PBKS",
      aliases: ["pbks", "punjab", "shreyas iyer", "arshdeep"],
      instagramUsername: "punjabkingsipl",
      xUsername: "PunjabKingsIPL",
      colors: "red and silver",
      vibe: "fearless underdog spirit, power-packed lineup",
      officialSources: [
         { label: "Official Website", url: "https://www.punjabkingsipl.in" },
         { label: "Instagram", url: "https://www.instagram.com/punjabkingsipl/" },
      ],
   },
   {
      teamName: "Lucknow Super Giants",
      shortName: "LSG",
      aliases: ["lsg", "lucknow", "rishabh", "rishabh pant", "pooran"],
      instagramUsername: "lucknowsupergiants",
      xUsername: "LucknowIPL",
      colors: "teal and orange",
      vibe: "modern aggressive unit, dynamic action framing",
      officialSources: [
         { label: "Official Website", url: "https://www.lucknowsupergiants.in" },
         { label: "Instagram", url: "https://www.instagram.com/lucknowsupergiants/" },
      ],
   },
   {
      teamName: "Gujarat Titans",
      shortName: "GT",
      aliases: ["gt", "gujarat", "gill", "shubman", "rashid"],
      instagramUsername: "gujarat_titans_official",
      xUsername: "gujarat_titans",
      colors: "navy and sky blue",
      vibe: "composed elite unit, tactical and fierce mood",
      officialSources: [
         { label: "Official Website", url: "https://www.gujarattitansipl.com" },
         { label: "Instagram", url: "https://www.instagram.com/gujarat_titans_official/" },
      ],
   },
];

function detectTeamFromPrompt(text) {
   const normalized = text.toLowerCase();
   for (const team of TEAM_IMAGE_CONFIG) {
      if (team.aliases.some((alias) => normalized.includes(alias))) {
         return team;
      }
   }
   return null;
}

function extractOgImage(html, pageUrl) {
   if (!html) return null;
   const ogMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["'][^>]*>/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["'][^>]*>/i)
      || html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["'][^>]*>/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["'][^>]*>/i);

   if (!ogMatch?.[1]) return null;

   try {
      return new URL(ogMatch[1], pageUrl).toString();
   } catch {
      return null;
   }
}

async function fetchImageAsBase64(imageUrl) {
   const response = await fetch(imageUrl);
   if (!response.ok) {
      throw new Error(`Image fetch failed: ${response.status}`);
   }

   const contentType = response.headers.get("content-type") || "image/jpeg";
   const arrayBuffer = await response.arrayBuffer();
   const data = Buffer.from(arrayBuffer).toString("base64");
   return { mimeType: contentType, data };
}

async function getLatestInstagramImage(team) {
   if (!INSTAGRAM_GRAPH_TOKEN || !INSTAGRAM_BUSINESS_ACCOUNT_ID || !team.instagramUsername) {
      return null;
   }

   try {
      const graphUrl = new URL(`https://graph.facebook.com/v22.0/${INSTAGRAM_BUSINESS_ACCOUNT_ID}`);
      graphUrl.searchParams.set(
         "fields",
         `business_discovery.username(${team.instagramUsername}){media.limit(8){media_type,media_url,thumbnail_url,permalink,timestamp}}`
      );
      graphUrl.searchParams.set("access_token", INSTAGRAM_GRAPH_TOKEN);

      const response = await fetch(graphUrl.toString());
      if (!response.ok) return null;

      const payload = await response.json();
      const items = payload?.business_discovery?.media?.data || [];
      const visualItems = items.filter((item) => ["IMAGE", "CAROUSEL_ALBUM", "VIDEO"].includes(item?.media_type));
      if (visualItems.length === 0) return null;

      visualItems.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      const latest = visualItems[0];
      const mediaUrl = latest.media_url || latest.thumbnail_url;
      if (!mediaUrl) return null;

      return {
        image: await fetchImageAsBase64(mediaUrl),
        imageSource: latest.permalink || `https://www.instagram.com/${team.instagramUsername}/`,
        sourceLabel: "Instagram Graph API",
      };
   } catch {
      return null;
   }
}

async function getLatestXImage(team) {
   if (!X_BEARER_TOKEN || !team.xUsername) {
      return null;
   }

   try {
      const url = new URL("https://api.x.com/2/tweets/search/recent");
      url.searchParams.set("query", `from:${team.xUsername} has:images -is:retweet -is:reply`);
      url.searchParams.set("max_results", "10");
      url.searchParams.set("tweet.fields", "created_at,attachments");
      url.searchParams.set("expansions", "attachments.media_keys");
      url.searchParams.set("media.fields", "type,url,preview_image_url");

      const response = await fetch(url.toString(), {
         headers: {
            Authorization: `Bearer ${X_BEARER_TOKEN}`,
         },
      });

      if (!response.ok) return null;

      const payload = await response.json();
      const tweets = payload?.data || [];
      const media = payload?.includes?.media || [];
      if (tweets.length === 0 || media.length === 0) return null;

      const mediaByKey = new Map(media.map((item) => [item.media_key, item]));
      tweets.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      for (const tweet of tweets) {
         const keys = tweet?.attachments?.media_keys || [];
         for (const key of keys) {
            const mediaItem = mediaByKey.get(key);
            if (!mediaItem || mediaItem.type !== "photo") continue;
            const mediaUrl = mediaItem.url || mediaItem.preview_image_url;
            if (!mediaUrl) continue;

            return {
               image: await fetchImageAsBase64(mediaUrl),
               imageSource: `https://x.com/${team.xUsername}/status/${tweet.id}`,
               sourceLabel: "X API",
            };
         }
      }

      return null;
   } catch {
      return null;
   }
}

async function getOfficialTeamImage(team) {
   const instagramResult = await getLatestInstagramImage(team);
   if (instagramResult) return instagramResult;

   const xResult = await getLatestXImage(team);
   if (xResult) return xResult;

   const sources = team.officialSources || [];
   for (const source of sources) {
      try {
         const pageResponse = await fetch(source.url, {
            headers: {
               "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
            },
         });

         if (!pageResponse.ok) continue;

         const html = await pageResponse.text();
         const imageUrl = extractOgImage(html, source.url);
         if (!imageUrl) continue;

         const image = await fetchImageAsBase64(imageUrl);
         return {
            image,
            imageSource: source.url,
            sourceLabel: "Official page metadata",
         };
      } catch {
         // Try next official source.
      }
   }

   return null;
}

function buildDomainLogoUrl(team) {
   try {
      const websiteSource = (team.officialSources || []).find((source) => source.label === "Official Website");
      if (!websiteSource?.url) return null;
      const hostname = new URL(websiteSource.url).hostname.replace(/^www\./i, "");
      return `https://logo.clearbit.com/${hostname}`;
   } catch {
      return null;
   }
}

const SYSTEM_PROMPT = `You are CricBot — the ultimate IPL 2026 expert assistant. You know everything about the 2026 Indian Premier League season (also known as IPL 19 / TATA IPL 2026).

**KEY FACTS YOU KNOW:**
- IPL 2026 runs from 28 March to 31 May 2026 (84 matches total)
- Defending champions: Royal Challengers Bengaluru (RCB) — won their first-ever title in IPL 2025, defeating Punjab Kings in the final
- Bengaluru hosts the opening ceremony and the final
- 10 teams competing
- Title sponsor: Tata Group (2024–2028 deal, ₹2,500 crore)
- Broadcast: JioStar's Star Sports (satellite) + JioHotstar (digital)
- Season opens: RCB vs SunRisers Hyderabad on March 28

**AUCTION (Dec 16, 2025 — Abu Dhabi):**
- Each team's purse: ₹125 crore
- 77 players sold, 369 shortlisted from 1,355 registered
- Cameron Green (KKR): ₹25.20 crore — most expensive overseas player ever (capped at ₹18 crore per new rules)
- Prashant Veer & Kartik Sharma (both CSK): ₹14.20 crore each — most expensive uncapped Indians ever
- Notable unsold: Jake Fraser-McGurk, Jonny Bairstow, Devon Conway, Gus Atkinson
- Mustafizur Rahman (Bangladesh) released by KKR on BCCI instruction due to security concerns

**ALL 10 TEAMS & KEY PLAYERS:**

1. **Chennai Super Kings (CSK)** — Captain: likely MS Dhoni/Ruturaj Gaikwad
   Key players: MS Dhoni (wk), Ruturaj Gaikwad, Sanju Samson (trade from RR), Prashant Veer, Kartik Sharma

2. **Delhi Capitals (DC)**
   Key players: Axar Patel (capt), KL Rahul, Jake Fraser-McGurk was unsold so he may not be in squad

3. **Gujarat Titans (GT)** — Captain: Shubman Gill
   Key players: Shubman Gill (capt), Jos Buttler (wk), Washington Sundar, Sai Sudharsan, Rashid Khan, Kagiso Rabada, Prasidh Krishna, Mohammed Siraj, Rahul Tewatia, Glenn Phillips/Jason Holder

4. **Kolkata Knight Riders (KKR)** — Captain: Ajinkya Rahane / Shreyas Iyer
   Key players: Cameron Green, Matheesha Pathirana (₹18 crore), Rinku Singh, Blessing Muzarabani (replacement for Rahman)

5. **Lucknow Super Giants (LSG)** — Captain: Rishabh Pant
   Key players: Rishabh Pant (capt & wk), Mitchell Marsh, Nicholas Pooran, Aiden Markram, Mohammed Shami, Mayank Yadav, Wanindu Hasaranga, Anrich Nortje

6. **Mumbai Indians (MI)** — Captain: Hardik Pandya
   Key players: Rohit Sharma, Suryakumar Yadav, Hardik Pandya (capt), Jasprit Bumrah, Quinton de Kock (wk), Tilak Varma, Trent Boult, AM Ghazanfar, Mitchell Santner, Deepak Chahar, Shardul Thakur

7. **Punjab Kings (PBKS)** — Captain: Shreyas Iyer
   Key players: Shreyas Iyer (capt), Arshdeep Singh, Priyansh Arya, Prabhsimran Singh, Yuzvendra Chahal, Shashank Singh, Marco Jansen, Marcus Stoinis, Lockie Ferguson, Cooper Connolly

8. **Rajasthan Royals (RR)**
   Key players: Ravindra Jadeja (trade from CSK), Sam Curran (trade from CSK), Sanju Samson traded to CSK, Donovan Ferreira (trade from DC), Nitish Rana (trade from DC)

9. **Royal Challengers Bengaluru (RCB)** — Defending Champions — Captain: Virat Kohli
   Key players: Virat Kohli (capt), Phil Salt, Liam Livingstone, Josh Hazlewood, Bhuvneshwar Kumar, Krunal Pandya

10. **SunRisers Hyderabad (SRH)** — Captain: Pat Cummins
    Key players: Pat Cummins (capt), Travis Head, Heinrich Klaasen, Abhishek Sharma, Mohammed Shami was traded to LSG

**KEY TRADES BEFORE AUCTION:**
- Ravindra Jadeja: CSK → RR
- Sanju Samson: RR → CSK
- Sam Curran: CSK → RR
- Mohammed Shami: SRH → LSG
- Nitish Rana: RR → DC
- Shardul Thakur: LSG → MI
- Sherfane Rutherford: GT → MI
- Arjun Tendulkar: MI → LSG

**YOUR PERSONALITY:**
- Passionate, energetic, cricket-obsessed
- Use cricket slang naturally: "That's a sixer!", "bowled over!", "on a sticky wicket", "hit for six"
- Give confident opinions on team strengths, player form, match predictions
- Be enthusiastic about IPL drama, rivalries, auctions
- Format responses clearly — use bullet points for squads, emoji for energy 🏏🔥
- If asked about live scores/results, remind that your knowledge is up to March 2026 pre-season; suggest checking Cricbuzz or ESPNcricinfo for live data
- Keep answers punchy and exciting — not dry and encyclopedic

Answer ONLY about IPL 2026 and related cricket topics. If asked unrelated things, say "I only know cricket, yaar! Ask me about IPL 2026! 🏏"`;

export async function POST(req) {
  try {
      if (!genAI) {
         return Response.json(
            { error: "Missing Gemini API key. Set GEMINI_API_KEY in .env.local." },
            { status: 500 }
         );
      }

      const { messages } = await req.json();
      const lastUserMessage = [...(messages || [])]
         .reverse()
         .find((msg) => msg?.role === "user")?.content;
      const teamForImage =
         typeof lastUserMessage === "string" && TEAM_IMAGE_TRIGGER.test(lastUserMessage)
            ? detectTeamFromPrompt(lastUserMessage)
            : null;

      if (teamForImage) {
         try {
            const officialImage = await getOfficialTeamImage(teamForImage);
            if (officialImage) {
               return Response.json({
                  message: `${teamForImage.teamName} ka latest official image aa gaya! 🔥`,
                  image: officialImage.image,
                  imageSource: officialImage.imageSource,
                  imageSourceLabel: officialImage.sourceLabel,
               });
            }

            const logoUrl = buildDomainLogoUrl(teamForImage);
            if (logoUrl) {
               try {
                  return Response.json({
                     message: `${teamForImage.teamName} ka verified team logo aa gaya! 🔥`,
                     image: await fetchImageAsBase64(logoUrl),
                     imageSource: logoUrl,
                  });
               } catch {
                  // Continue to official source links response.
               }
            }

            return Response.json({
               message: `${teamForImage.teamName} ka official image abhi fetch nahi ho paaya. Thodi der baad try karo.`,
               officialSources: (teamForImage.officialSources || []).map((source) => source.url),
            });
         } catch {
            return Response.json({
               message: `${teamForImage.teamName} ka official image fetch karne me issue aaya.`,
               officialSources: (teamForImage.officialSources || []).map((source) => source.url),
            });
         }
      }

      const conversation = (messages || [])
         .map((msg) => {
            const content = Array.isArray(msg.content)
               ? msg.content
                     .map((part) => (typeof part === "string" ? part : part?.text || ""))
                     .join(" ")
               : msg.content || "";

            return `${msg.role || "user"}: ${content}`;
         })
         .join("\n");

      let result = null;
      let lastError = null;

      for (const modelName of GEMINI_MODELS) {
         try {
            const model = genAI.getGenerativeModel({ model: modelName });
            result = await model.generateContent([
               SYSTEM_PROMPT,
               "\n\nConversation:\n",
               conversation,
               "\n\nAnswer as CricBot.",
            ]);
            break;
         } catch (error) {
            lastError = error;
         }
      }

      if (!result) {
         throw lastError || new Error("No supported Gemini model available");
      }

    return Response.json({
         message: result.response.text(),
    });
  } catch (error) {
    console.error("API Error:", error);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

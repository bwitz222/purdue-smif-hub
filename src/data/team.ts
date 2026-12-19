import type { Member } from "@/components/MemberCard";
import andrewLacambraPhoto from "@/assets/team/andrew-lacambra.webp";
import ianTehPhoto from "@/assets/team/ian-teh.webp";
import landonHaffnerPhoto from "@/assets/team/landon-haffner.webp";
import yashitaPujariPhoto from "@/assets/team/yashita-pujari.webp";
import chrisAndreouPhoto from "@/assets/team/chris-andreou.webp";
import parthDamaPhoto from "@/assets/team/parth-dama.webp";
import mikhailBilokinPhoto from "@/assets/team/mikhail-bilokin.webp";
import balthazarSchmittPhoto from "@/assets/team/balthazar-schmitt.webp";
import augustusMatushekPhoto from "@/assets/team/augustus-matushek.webp";
import jacobGeorgePhoto from "@/assets/team/jacob-george.webp";
import dallasWhitePhoto from "@/assets/team/dallas-white.webp";
import kerenWadhwaniPhoto from "@/assets/team/keren-wadhwani.webp";
import loganFriedmanPhoto from "@/assets/team/logan-friedman.webp";
import evanWrightPhoto from "@/assets/team/evan-wright.webp";
import sidVoonaPhoto from "@/assets/team/sid-voona.webp";
import shaheeraAliPhoto from "@/assets/team/shaheera-ali.webp";
import sandhyaGopinathPhoto from "@/assets/team/sandhya-gopinath.webp";
import karanvirSinghPhoto from "@/assets/team/karanvir-singh.webp";
import aydenWongPhoto from "@/assets/team/ayden-wong.webp";
import gauthamSanthanamPhoto from "@/assets/team/gautham-santhanam.webp";
import fabianSeguraVargasPhoto from "@/assets/team/fabian-segura-vargas.webp";
import abhipsaPrajapatiPhoto from "@/assets/team/abhipsa-prajapati.webp";
import anushkaPatelPhoto from "@/assets/team/anushka-patel.webp";
import veerSanyalPhoto from "@/assets/team/veer-sanyal.webp";
import cooperWeissPhoto from "@/assets/team/cooper-weiss.webp";
import danielFriedmanPhoto from "@/assets/team/daniel-friedman.webp";
import alexBelangerPhoto from "@/assets/team/alex-belanger.webp";
import alexanderBoquistPhoto from "@/assets/team/alexander-boquist.webp";
import luluZengPhoto from "@/assets/team/lulu-zeng.webp";
import hunterSpechtPhoto from "@/assets/team/hunter-specht.webp";
import rileyCollinsPhoto from "@/assets/team/riley-collins.webp";
import brockHellerPhoto from "@/assets/team/brock-heller.webp";
import gabrielFridmanPhoto from "@/assets/team/gabriel-fridman.webp";
import haydenKruegerPhoto from "@/assets/team/hayden-krueger.webp";
import brodySalzPhoto from "@/assets/team/brody-salz.webp";
import sarathShayamPhoto from "@/assets/team/sarath-shayam.webp";
import evanLeePhoto from "@/assets/team/evan-lee.webp";
import vincentBroersmaPhoto from "@/assets/team/vincent-broersma.webp";
import cooperMcBridePhoto from "@/assets/team/cooper-mcbride.webp";
import sohamRoyPhoto from "@/assets/team/soham-roy.webp";
import ryanPhamPhoto from "@/assets/team/ryan-pham.webp";
import aaravMehtaPhoto from "@/assets/team/aarav-mehta.webp";
import cianMurrayPhoto from "@/assets/team/cian-murray.webp";
import giorginaNinassiPhoto from "@/assets/team/giorgina-ninassi.webp";
import lukeEllisPhoto from "@/assets/team/luke-ellis.webp";
import anjaliMuthyalaPhoto from "@/assets/team/anjali-muthyala.webp";
import charlotteLiuPhoto from "@/assets/team/charlotte-liu.webp";
import aanyaVermaPhoto from "@/assets/team/aanya-verma.webp";
import felipeRestrepoPhoto from "@/assets/team/felipe-restrepo.webp";

const BIO_BY_NAME: Record<string, string> = {
  "Landon Haffner":
    "Landon Haffner is a sophomore in the Daniels School of Business, majoring in Finance with a minor in Real Estate Finance, Management Consulting and Entrepreneurship. He is interning at Lennar this summer in sales and land acquisition. In his free time, he enjoys going to the gym, golfing and playing rocket league with friends.",
  "Yashita Pujari":
    "Yashita Pujari is a junior in the Daniels School of Business, majoring in Business Analytics and Information Management. Outside of SMIF, she serves on the executive board of UR Global and will be a team lead for the Doster Leadership Conference. In her free time, she enjoys baking, reading and trying new restaurants.",
  "Chris Andreou":
    "Chris Andreou is a junior in the Daniels School of Business, majoring in Finance and Accounting. This upcoming summer, he will be with EY as a FSO Risk Consulting Track Intern. In his free time, he enjoys visiting new countries, weightlifting, playing basketball, and golfing.",
  "Parth Dama":
    "Parth Dama is a sophomore in the Purdue Integrated Business and Engineering (IBE) program. He is currently working as an Associate Consultant Intern at IBM in Data & AI, and is an incoming Markets Quantitative Analyst at Barclays for Summer 2027. In his free time, he enjoys lifting, playing poker, and watching basketball.",
  "Andrew Lacambra":
    "Andrew Lacambra is a senior in the Daniels School of Business, majoring in Finance and General Management. He previously interned at State Farm as a Fixed Income Investments Intern. In his free time, he enjoys visiting National Parks, going to the gym, and watching soccer & basketball.",
  "Ian Teh":
    "Ian Teh is a senior in the Daniels School of Business, majoring in Finance with a minor in Real Estate Finance. He has previously interned at CenterPoint Properties as a Capital Markets Summer Analyst. In his free time, he enjoys hiking, going to the gym, and cooking new cuisines.",
  "Mikhail Bilokin":
    "Michael Bilokin is a sophomore in the Daniels School of Business, majoring in Finance and Accounting with a minor in Real Estate Finance. He previously interned at Valemont Group as a Private Equity Intern. In his free time, he enjoys lifting, playing poker, and watching movies.",
  "Balthazar Schmitt":
    "Balthazar Schmitt is a junior majoring in Mathematics and Economics. He has previously interned at CBRE and Turner and Townsend, working within project management. Outside of classes and work, he enjoys taking long drives in the countryside, hiking mountains, skiing, and making music.",
  "Augustus Matushek":
    "Augustus Matushek is a sophomore in the Daniels School of Business, majoring in Finance and Accounting. He previously interned at Centier Bank as a Business Planning & Analysis Intern, and is an incoming Summer Financial Analyst at Cummins Inc. In his free time, he enjoys going to the gym, attending concerts, and improving his below-average golf game.",
  "Jacob George":
    "Jacob George is a second year sophomore in the Daniels School of Business, majoring in Finance, Accounting, and Real Estate Finance. Outside of SMIF, he previously interned with Vista Investment Partners and Simon Property Group, and will be returning to Simon Property Group as a Capital Markets Intern next summer. In his free time, he enjoys music production, weightlifting, and cooking.",
  "Dallas White":
    "Dallas White is a sophomore in the Daniels School of Business, majoring in Finance and Accounting with a minor in Business Economics. This past summer he ran KNA Autocare, honing his entrepreneurial and sales skills. In his free time, he enjoys traveling, exercise, and listening to music.",
  "Keren Wadhwani":
    "Keren Wadhwani is a junior in the Daniels School of Business, majoring in Quantitative Economics and Finance with a minor in Art History. She has previously interned at energyRe in M&A and Investments and at Julius Baer in Wealth Management. Outside of school, she enjoys swimming, training for triathlons, visiting art museums, and painting.",
  "Logan Friedman":
    "Logan Friedman is a junior in the College of Engineering, majoring in Mechanical Engineering with a minor in Finance. He is currently working as a Mechanical Engineering Intern at Northrop Grumman. In his free time, he enjoys hiking, surfing, and pickleball.",
  "Sid Voona":
    "Siddharth Voona is a sophomore in the Daniels School of Business, majoring in Finance and Accounting. He has previously interned at MD Global Partners as an Investment Banking Analyst and is the President of Purdue's Banking and Markets Club. In his free time, he enjoys playing guitar, poker, and cooking.",
  "Evan Wright":
    "Evan Wright is a senior in the Daniels School of Business, pursuing dual degrees in Accounting and Finance with a concentration in Management Consulting. Outside of SMIF, he is currently working as an Audit & Assurance Intern at Deloitte, having previously interned in audit and assurance at Crowe. Raised in central Indiana with roots in agriculture, he brings a ground-level perspective to his equity research and a genuine interest in agribusiness as an investment theme. In his free time, he enjoys playing golf, following the markets, and spending time outdoors.",
  "Shaheera Ali":
    "Shaheera Ali is a junior in the Daniels School of Business, majoring in Finance and Business Analytics & Information Management. She is currently interning as an Audit & Assurance Technology Controls Discovery Intern at Deloitte. In her free time, she enjoys film theory, kayaking, and exploring new places.",
  "Sandhya Gopinath":
    "Sandhya Gopinath is a Junior in the Daniels School of Business, majoring in Finance and Business Analytics & Information Management. She has previously interned at NextGear Capital by Cox Automotive as a Financial Analyst Intern. In her free time, she enjoys playing table tennis, pickleball, going to the gym and watching thriller shows.",
  "Brock Heller":
    "Brock Heller is a senior in the Daniels School of Business, majoring in Finance. In his free time, he likes to golf, watch college basketball, and travel.",
  "Alex Belanger":
    "Alex Belanger is a senior in the Daniels School of Business, majoring in Finance. He previously interned at Huntington Bank as a Leveraged Finance Intern. In his free time, he enjoys playing chess and watching football.",
  "Gautham Santhanam":
    "Gautham Santhanam is a junior in the Daniels School of Business, majoring in Finance and Accounting. He has previously interned at Hartford HealthCare as a Finance Intern. In his free time, he enjoys playing tennis, solving Rubik's cubes, and trying new food.",
  "Daniel Friedman":
    "Daniel Friedman is a senior in the Daniels School of Business, majoring in Finance and Accounting. He previously interned at Allied Solutions as a Financial Reporting & Acquisitions Intern. In his free time, he enjoys golfing, visiting national parks, and learning about history.",
  "Cooper Weiss":
    "Cooper Weiss is a junior in the Daniels School of Business, majoring in Finance and Business Analytics & Information Management. Outside of SMIF, he has previously interned at Ivy Wealth Partners as a Financial Advisor. In his free time, he enjoys golf, playing and teaching tennis, and weightlifting.",
  "Ayden Wong":
    "Ayden Wong is a senior in the Daniels School of Business, studying Finance and BAIM with minors in Economics and Financial Engineering. He has previously interned at the Purdue Research Foundation as an Investment Analyst Intern. In his free time, he enjoys running, chess, and stoic philosophy.",
  "Karanvir Singh":
    "Karanvir Singh is a sophomore in the Daniels School of Business, majoring in Quantitative Economics with concentrations in International Business and Leadership. He has previously interned at Elanco as a Financial Analyst and currently works with the Center for Asia Leadership. In his free time, he enjoys spending time outdoors and playing basketball.",
  "Veer Sanyal":
    "Veer Sanyal is a junior in the Daniels School of Business, majoring in Integrated Business and Engineering. Outside of SMIF, he is currently working as a consulting extern with Scouting America through the Daniels Summer Externship Program. In his free time, he enjoys making origami, weightlifting, and photography.",
  "Anushka Patel":
    "Anushka Patel is a sophomore in the Daniels School of Business, majoring in Quantitative Business Economics and Finance with a concentration in Management Consulting and a certificate in Applications in Data Science. Outside of SMIF, she is a consultant with 180 Degrees Consulting and previously led a four-person consulting team for Purdue RecWell through the Daniels Summer Externship Program. In her free time, she enjoys art, vintage and thrifted fashion, and singing.",
  "Abhipsa Prajapati":
    "Abhipsa Prajapati is a sophomore in the Daniels School of Business, majoring in Mathematics and Quantitative Economics with a minor in Political Science. She is currently conducting AI and finance research through the Wharton AI Research Fellowship at the University of Pennsylvania and previously worked as a Private Credit Analyst. Outside of SMIF, she serves as Corporate Partnership Chair for Women in Consulting and is an Equity Research Analyst with Investment and Trading at Purdue. In her free time, she enjoys bouldering, playing tennis, golfing, and sailing.",
  "Hunter Specht":
    "Hunter Specht is a senior at Purdue University, majoring in Computer Science, Data Science, Applied Statistics, and Finance. He previously interned at MFS Investment Management as a Software Engineering Intern. In his free time, he enjoys playing chess, coding, and going to the gym.",
  "Fabian Segura Vargas":
    "Fabian Segura Vargas is a junior in the Daniels School of Business, majoring in Finance and Business Analytics & Information Management (BAIM). He previously interned at Cummins as a Finance Systems Intern. In his free time, he enjoys playing and watching sports, and filmmaking.",
  "Riley Collins":
    "Riley Collins is a junior in the Daniels School of Business, majoring in Finance and Business Analytics & Information Management. He previously interned at AeroVironment as a Program Manager. In his free time, he enjoys watching basketball, hiking, and golfing.",
  "Gabriel Fridman":
    "Gabriel Fridman is a junior in the Daniels School of Business, majoring in Economics and Finance. He previously worked at Iovance Biotherapeutics as an Accounting Intern. In his free time, he enjoys playing basketball, chess, and hiking.",
  "Hayden Krueger":
    "Hayden Krueger is a junior in the Daniels School of Business, majoring in Finance. Before pursuing his education, Hayden competed as a professional gamer on 100 Thieves, one of North America's largest esports organizations. He then started his own consumer goods business, which currently sells products in 20+ countries around the world. In his free time, he enjoys snowboarding, calisthenics, and golf.",
  "Brody Salz":
    "Brody Salz is a sophomore in the Daniels School of Business, majoring in Finance and Accounting. He previously interned at A2 Investment Partners, a specialty insurance MGA, as a Business Development & Operations Analyst, and publishes independent equity research reports. In his free time, he enjoys wakeboarding, guitar, going to the gym, and watching the Dodgers.",
  "Aanya Verma":
    "Aanya Verma is a freshman in the Daniels School of Business, majoring in Quantitative Business Economics with minors in Political Science and Financial Engineering. In her free time, she enjoys making music, being outdoors, and going to the gym.",
  "Sarath Shayam":
    "Sarath Shayam is a sophomore in the College of Engineering, majoring in Industrial Engineering with a minor in Finance. He has previously interned at Buist Inc. as part of the Engineering and Operations team. In his free time, he enjoys playing pickleball, going to the gym, and listening to music.",
  "Evan Lee":
    "Evan Lee is a freshman in the Daniels School of Business, majoring in Finance and Accounting. Outside of SMIF, he has a multi-platform social media presence with over a million followers and is a Business Ambassador representing Daniels. In his free time, he enjoys playing volleyball, singing, and watching movies.",
  "Vincent Broersma":
    "Vincent Broersma is a junior in the Daniels School of Business, majoring in Economics and B.A.I.M. In his free time he enjoys traveling, snowboarding, and hiking.",
  "Cooper McBride":
    "Cooper McBride is a sophomore in the Daniels School of Business, majoring in Finance. Outside of SMIF, he previously interned at 1st Source Bank as a Client Services Representative. In his free time, he enjoys weightlifting, running, and euchre.",
  "Soham Roy":
    "Soham Roy is a sophomore in the College of Engineering, majoring in Electrical Engineering with a minor in Mathematics. He previously interned at FläktGroup as an Engineering Intern in Dubai. In his free time, he enjoys going to the gym.",
  "Ryan Pham":
    "Ryan Pham is a freshman in the Daniels School of Business, majoring in Quantitative Business Economics with a minor in Mathematics. He has previously interned at Manhattan Gold & Silver as a Precious Metals Analyst. In his free time, he enjoys working out, hiking, and watching American football and basketball.",
  "Aarav Mehta":
    "Aarav Mehta is a freshman in the Daniels School of Business, majoring in Finance and Data Analytics. Outside of SMIF, he is a member of Purdue Think, where he is helping open a new Purdue Pharmacy location. In his free time, he enjoys Bollywood dance, cooking, and singing karaoke.",
  "Cian Murray":
    "Cian Murray is a sophomore in the Daniels School of Business, majoring in Finance. He has previously interned at Pharmaco NZ as a Finance Intern. In his free time, he enjoys playing basketball, travelling, and watching movies.",
  "Charlotte Liu":
    "Charlotte Liu is a junior in the Daniels School of Business and the College of Science, double majoring in Economics and Computer Science. She is an incoming Software Engineering Intern at Visa. In her free time, she enjoys playing pickleball, listening to live music (especially jazz), and spending time with friends.",
  "Emily Ryu":
    "Emily Ryu is a sophomore in the College of Engineering, majoring in Industrial Engineering with a minor in Finance. She has previously participated in the Highline & Arex Capital bootcamp as an investment analyst trainee. In her free time, she enjoys reading, running, and thrifting.",
  "Anjali Muthyala":
    "Laxmi Anjali Muthyala is a junior in the Daniels School of Business, majoring in Finance and BAIM. Outside of SMIF, she's previously interned at CoolPact Capital as a Venture Capital Intern. In her free time, she enjoys Taekwondo, karaoke, and oil painting.",
  "John Battaglino":
    "John Battaglino is a sophomore in the Daniels School of Business, majoring in Quantitative Business Economics and Finance. This summer he is going to intern at Cummins in the Engine Business as a financial intern. In his free time he enjoys playing golf, pickup basketball, hiking, skiing, and listening to music.",
  "Felipe Restrepo":
    "Felipe Restrepo is a freshman in the Daniels School of Business, majoring in Finance. He previously interned at a bank in Colombia and has continued to work on completing the Financial Modeling and Valuation Analyst Certification. In his free time he likes to go out with friends and travel.",
  "Luke Ellis":
    "Luke Ellis is a sophomore in the Daniels School of Business, majoring in Finance and Accounting. He is an incoming Financial Analyst Intern within the Engine Business Unit at Cummins Inc. In his free time, he enjoys watching and playing sports, running, and spending time with friends and family.",
  "Giorgina Ninassi":
    "Giorgina Ninassi is a sophomore studying Industrial Engineering with minors in Mathematical Economics and Statistics. In her free time she enjoys watching the NYC Knicks and going to the gym.",
};

// Secondary bios — a short role line for a board member's second appearance
// on a sector/FIM/PM team, where the personal bio is otherwise deduped out
// (their full bio shows on the executive board card). See make() below.
const SECONDARY_BIO_BY_NAME: Record<string, string> = {
  "Keren Wadhwani":
    "Covers interest rates on the Fixed Income & Macro team, tracking Fed policy and the yield curve that frame the fund's macro view.",
  "Andrew Lacambra":
    "Leads the Fixed Income & Macro team, framing the rates, credit, FX, and macro backdrop that informs the fund's equity positioning.",
  "Hunter Specht":
    "Leads the Portfolio + Risk Management team, overseeing allocation, position sizing, risk monitoring, and performance attribution.",
  "Sandhya Gopinath":
    "On the Portfolio + Risk Management team, turns approved pitches into sized positions and helps monitor portfolio risk and performance.",
  "Shaheera Ali":
    "Covers technology equities on the Information Technology team (software, semiconductors, and IT services) from the bottom up.",
};

export const board: Member[] = [
  {
    name: "Andrew Lacambra",
    role: "Co-President",
    year: "Class of 2027",
    email: "alacambr@purdue.edu",
    photo: andrewLacambraPhoto,
    bio: BIO_BY_NAME["Andrew Lacambra"],
  },
  {
    name: "Ian Teh",
    role: "Co-President",
    year: "Class of 2027",
    email: "iteh@purdue.edu",
    photo: ianTehPhoto,
    bio: BIO_BY_NAME["Ian Teh"],
  },
  {
    name: "Hunter Specht",
    role: "Co-CIO & Co-Head of Education",
    year: "Class of 2027",
    email: "hspecht@purdue.edu",
    photo: hunterSpechtPhoto,
    bio: BIO_BY_NAME["Hunter Specht"],
  },
  {
    name: "Sandhya Gopinath",
    role: "Co-CIO & Co-Head of Education",
    year: "Class of 2028",
    email: "gopinas@purdue.edu",
    photo: sandhyaGopinathPhoto,
    bio: BIO_BY_NAME["Sandhya Gopinath"],
  },
  {
    name: "Keren Wadhwani",
    role: "Treasurer and Director of Fundraising",
    year: "Class of 2028",
    email: "kwadhwan@purdue.edu",
    photo: kerenWadhwaniPhoto,
    bio: BIO_BY_NAME["Keren Wadhwani"],
  },
  {
    name: "Chris Andreou",
    role: "Director of Talent and Operations",
    year: "Class of 2028",
    email: "andreou@purdue.edu",
    photo: chrisAndreouPhoto,
    bio: BIO_BY_NAME["Chris Andreou"],
  },
  {
    name: "Shaheera Ali",
    role: "Director of Marketing and Outreach",
    year: "Class of 2028",
    email: "ali251@purdue.edu",
    photo: shaheeraAliPhoto,
    bio: BIO_BY_NAME["Shaheera Ali"],
  },
];

const PHOTO_BY_NAME: Record<string, string> = {
  "Andrew Lacambra": andrewLacambraPhoto,
  "Ian Teh": ianTehPhoto,
  "Landon Haffner": landonHaffnerPhoto,
  "Yashita Pujari": yashitaPujariPhoto,
  "Chris Andreou": chrisAndreouPhoto,
  "Parth Dama": parthDamaPhoto,
  "Mikhail Bilokin": mikhailBilokinPhoto,
  "Balthazar Schmitt": balthazarSchmittPhoto,
  "Augustus Matushek": augustusMatushekPhoto,
  "Jacob George": jacobGeorgePhoto,
  "Dallas White": dallasWhitePhoto,
  "Keren Wadhwani": kerenWadhwaniPhoto,
  "Logan Friedman": loganFriedmanPhoto,
  "Evan Wright": evanWrightPhoto,
  "Sid Voona": sidVoonaPhoto,
  "Shaheera Ali": shaheeraAliPhoto,
  "Sandhya Gopinath": sandhyaGopinathPhoto,
  "Karanvir Singh": karanvirSinghPhoto,
  "Ayden Wong": aydenWongPhoto,
  "Gautham Santhanam": gauthamSanthanamPhoto,
  "Fabian Segura Vargas": fabianSeguraVargasPhoto,
  "Abhipsa Prajapati": abhipsaPrajapatiPhoto,
  "Anushka Patel": anushkaPatelPhoto,
  "Veer Sanyal": veerSanyalPhoto,
  "Cooper Weiss": cooperWeissPhoto,
  "Daniel Friedman": danielFriedmanPhoto,
  "Alex Belanger": alexBelangerPhoto,
  "Hunter Specht": hunterSpechtPhoto,
  "Riley Collins": rileyCollinsPhoto,
  "Brock Heller": brockHellerPhoto,
  "Gabriel Fridman": gabrielFridmanPhoto,
  "Hayden Krueger": haydenKruegerPhoto,
  "Brody Salz": brodySalzPhoto,
  "Sarath Shayam": sarathShayamPhoto,
  "Evan Lee": evanLeePhoto,
  "Vincent Broersma": vincentBroersmaPhoto,
  "Cooper McBride": cooperMcBridePhoto,
  "Soham Roy": sohamRoyPhoto,
  "Ryan Pham": ryanPhamPhoto,
  "Aarav Mehta": aaravMehtaPhoto,
  "Cian Murray": cianMurrayPhoto,
  "Giorgina Ninassi": giorginaNinassiPhoto,
  "Luke Ellis": lukeEllisPhoto,
  "Anjali Muthyala": anjaliMuthyalaPhoto,
  "Charlotte Liu": charlotteLiuPhoto,
  "Aanya Verma": aanyaVermaPhoto,
  "Felipe Restrepo": felipeRestrepoPhoto,
};

const PHOTO_POSITION_BY_NAME: Record<string, string> = {
  "Landon Haffner": "62% 37%",
  "Yashita Pujari": "center 22%",
  // Tall portrait crops — bias the square toward the face near the top.
  "Ayden Wong": "center 20%",
  "Gautham Santhanam": "center 20%",
  "Abhipsa Prajapati": "center 35%",
  "Alex Belanger": "center 20%",
  "Aanya Verma": "center 19%",
  "Charlotte Liu": "center 29%",
  "Brock Heller": "center 27%",
  "Aarav Mehta": "center 8%",
  "Anjali Muthyala": "center 47%",
  "Anushka Patel": "center 20%",
  "Giorgina Ninassi": "center 26%",
  "Balthazar Schmitt": "center 80%",
  "Evan Lee": "center 40%",
  "Felipe Restrepo": "center 55%",
};

const PHOTO_SCALE_BY_NAME: Record<string, number> = {
  "Landon Haffner": 1.45,
};

// Members listed on the executive board — for these, sector/PM team entries
// keep the generic stock bio so the personal bio only appears once (on the board).
const BOARD_NAMES = new Set(board.map((m) => m.name));

/**
 * The role string that marks a team's lead. Every team's lead carries this
 * verbatim in its Entry tuple — it is NOT derived from array position, so
 * reordering or removing rows can never promote somebody by accident.
 */
export const LEAD_ROLE = "Portfolio Manager";

type Entry = [name: string, role: string, email?: string, gradYear?: string];

const make = (team: string, members: Entry[]): Member[] =>
  members.map(([name, role, email, gradYear]) => ({
    name,
    role,
    year: gradYear ? `Class of ${gradYear}` : "",
    email: email || undefined,
    photo: PHOTO_BY_NAME[name],
    photoPosition: PHOTO_POSITION_BY_NAME[name],
    photoScale: PHOTO_SCALE_BY_NAME[name],
    // Personal bios only — we no longer ship the copy-paste analyst
    // boilerplate. Sector leads keep their generic leadership line when
    // they don't have a personal bio; everyone else shows name · role ·
    // class year · links cleanly. (F9 of the audit.)
    bio:
      BIO_BY_NAME[name] && !BOARD_NAMES.has(name)
        ? BIO_BY_NAME[name]
        : SECONDARY_BIO_BY_NAME[name]
          ? SECONDARY_BIO_BY_NAME[name]
          : role === LEAD_ROLE
            ? `Leads the ${team} team, driving sector strategy, idea generation, and final pitch review.`
            : "",
  }));

export const sectorTeams = [
  {
    name: "Information Technology",
    description:
      "Software, semiconductors, hardware, and IT services across mega-caps and emerging growth.",
    members: make("Information Technology", [
      ["Chris Andreou", "Portfolio Manager", "andreou@purdue.edu", "2028"],
      ["Parth Dama", "Senior Analyst", "damap@purdue.edu", "2029"],
      ["Shaheera Ali", "Analyst", "ali251@purdue.edu", "2028"],
      ["Landon Haffner", "Analyst", "haffnel@purdue.edu", "2029"],
      ["Sarath Shayam", "Analyst", "sshayam@purdue.edu", "2029"],
    ]),
  },
  {
    name: "Consumer Discretionary",
    description: "Retail, autos, leisure, apparel, and other cyclical consumer names.",
    members: make("Consumer Discretionary", [
      ["Ayden Wong", "Portfolio Manager", "wong482@purdue.edu", "2028"],
      ["Riley Collins", "Senior Analyst", "colli571@purdue.edu", "2028"],
      ["Karanvir Singh", "Senior Analyst", "sing2553@purdue.edu", "2028"],
      ["Sohum Sharma", "Analyst", "shar1061@purdue.edu", "2030"],
      ["Vincent Broersma", "Analyst", "vbroersm@purdue.edu", "2029"],
    ]),
  },
  {
    name: "Financials",
    description: "Banks, insurers, asset managers, and capital markets infrastructure.",
    members: make("Financials", [
      ["Alex Belanger", "Portfolio Manager", "belangea@purdue.edu", "2027"],
      ["Mikhail Bilokin", "Analyst", "mbilokin@purdue.edu", "2029"],
      ["Aanya Verma", "Analyst", "verma319@purdue.edu", "2029"],
      ["Cian Murray", "Analyst", "murra410@purdue.edu", "2029"],
      ["Charlotte Liu", "Analyst", "liu3972@purdue.edu", "2028"],
    ]),
  },
  {
    name: "Consumer Staples",
    description: "Food, beverage, household products, and other defensive consumer names.",
    members: make("Consumer Staples", [
      ["Evan Wright", "Portfolio Manager", "wrigh712@purdue.edu", "2027"],
      ["Logan Friedman", "Senior Analyst", "friedml@purdue.edu", "2028"],
      ["Fabian Segura Vargas", "Senior Analyst", "fsegurav@purdue.edu", "2028"],
      ["Soham Roy", "Analyst", "roy321@purdue.edu", "2029"],
      ["Ryan Pham", "Analyst", "pham296@purdue.edu", "2030"],
    ]),
  },
  {
    name: "Industrials",
    description: "Aerospace & defense, machinery, transports, and capital goods.",
    members: make("Industrials", [
      ["Ian Teh", "Portfolio Manager", "iteh@purdue.edu", "2027"],
      ["Dallas White", "Senior Analyst", "whit1259@purdue.edu", "2029"],
      ["Cooper Weiss", "Senior Analyst", "weiss109@purdue.edu", "2028"],
      ["Augustus Matushek", "Senior Analyst", "amatush@purdue.edu", "2029"],
      ["Emily Ryu", "Analyst", "ryu93@purdue.edu", "2030"],
    ]),
  },
  {
    name: "Healthcare & Utilities",
    description: "Pharma, biotech, med-tech, managed care, and regulated utilities.",
    members: make("Healthcare & Utilities", [
      ["Sid Voona", "Portfolio Manager", "voona@purdue.edu", "2028"],
      ["Gautham Santhanam", "Senior Analyst", "gsanthan@purdue.edu", "2028"],
      ["Brock Heller", "Senior Analyst", "baheller@purdue.edu", "2027"],
      ["Aarav Mehta", "Analyst", "mehta488@purdue.edu", "2030"],
      ["Anjali Muthyala", "Analyst", "lmuthyal@purdue.edu", "2029"],
    ]),
  },
  {
    name: "Communications",
    description: "Telecom, media, interactive entertainment, and select platform names.",
    members: make("Communications", [
      ["Daniel Friedman", "Portfolio Manager", "friedmd@purdue.edu", "Dec 2026"],
      ["Gabriel Fridman", "Senior Analyst", "gfridman@purdue.edu", "2028"],
      ["Evan Lee", "Analyst", "lee6214@purdue.edu", "2030"],
      ["John Battaglino", "Analyst", "battaglj@purdue.edu", "2030"],
      ["Felipe Restrepo", "Analyst", "frestrep@purdue.edu", "2030"],
    ]),
  },
  {
    name: "Real Estate, Energy & Materials",
    description:
      "Integrated energy, E&P, midstream, refiners, listed real estate (REITs), and materials (incl. steel).",
    members: make("Real Estate, Energy & Materials", [
      ["Jacob George", "Portfolio Manager", "georg243@purdue.edu", "2029"],
      ["Veer Sanyal", "Senior Analyst", "vsanyal@purdue.edu", "2028"],
      ["Brody Salz", "Analyst", "bsalz@purdue.edu", "2029"],
    ]),
  },
];

export const fixedIncomeMacro: Member[] = make("Fixed Income & Macro", [
  ["Andrew Lacambra", "Portfolio Manager", "alacambr@purdue.edu", "2027"],
  ["Keren Wadhwani", "Senior Analyst, Rates", "kwadhwan@purdue.edu", "2028"],
  ["Balthazar Schmitt", "Analyst, FX & Macro", "bschm@purdue.edu", "2028"],
  ["Luke Ellis", "Analyst", "ellilm06@purdue.edu", "2029"],
  ["Cooper McBride", "Analyst", "mcbrid73@purdue.edu", "2030"],
]).map((m) => (m.name === "Andrew Lacambra" ? { ...m, photo: andrewLacambraPhoto } : m));

export const portfolioManagers: Member[] = make("Portfolio + Risk Management", [
  ["Hunter Specht", "Portfolio Manager", "hspecht@purdue.edu", "2027"],
  ["Sandhya Gopinath", "Portfolio Manager", "gopinas@purdue.edu", "2028"],
  ["Anushka Patel", "Portfolio Management Associate", "pate3115@purdue.edu", "2029"],
  ["Abhipsa Prajapati", "Portfolio Management Associate", "aprajap@purdue.edu", "2029"],
  ["Hayden Krueger", "Analyst", "kruegeh@purdue.edu", "2029"],
  ["Giorgina Ninassi", "Analyst", "gninassi@purdue.edu", "2029"],
]);

// Faculty Advisors — Daniels School professors who advise SMIF. Photos are
// set explicitly here (this list isn't built by make(), so it doesn't read
// PHOTO_BY_NAME); the 3:2 portraits get a top-biased crop like the students'.
export const facultyAdvisors: Member[] = [
  {
    name: "Lulu Zeng",
    role: "Faculty Advisor",
    year: "Daniels School of Business",
    photo: luluZengPhoto,
    photoPosition: "center 15%",
    bio: "Teaches Fixed Income and Financial Modeling.",
  },
  {
    name: "Alexander Boquist",
    role: "Faculty Advisor",
    year: "Daniels School of Business",
    photo: alexanderBoquistPhoto,
    photoPosition: "center 15%",
    bio: "Teaches Honors Financial Management and Futures & Options.",
  },
  {
    // No headshot yet: MemberCard and the profile page fall back to initials.
    name: "Larissa Adamic",
    role: "Faculty Advisor",
    year: "Daniels School of Business",
    bio: "Teaches Undergraduate Investment Management and courses in the Daniels graduate programs.",
  },
];

// LinkedIn profiles, keyed by name, applied across board, sector teams, FIM, and PM groups.
const LINKEDIN_BY_NAME: Record<string, string> = {
  "Gabriel Fridman": "https://www.linkedin.com/in/gabriel-fridman-a5732b242",
  "Fabian Segura Vargas": "https://www.linkedin.com/in/fabianseguravargas",
  "Ayden Wong": "https://www.linkedin.com/in/aydenwongzhifeng",
  "Karanvir Singh": "https://www.linkedin.com/in/karansingh70",
  "Riley Collins": "https://www.linkedin.com/in/riley-collins7",
  "Mikhail Bilokin": "https://www.linkedin.com/in/michael-bilokin",
  "Evan Wright": "https://www.linkedin.com/in/evan-wright-purdue",
  "Logan Friedman": "https://www.linkedin.com/in/loganfriedman",
  "Alex Belanger": "https://www.linkedin.com/in/belangeralexander",
  "Daniel Friedman": "https://www.linkedin.com/in/daniel-friedman-7072aa292",
  "Balthazar Schmitt": "https://www.linkedin.com/in/balthazarschmitt",
  "Andrew Lacambra": "https://www.linkedin.com/in/andrew-lacambra-241a96314",
  "Keren Wadhwani": "https://www.linkedin.com/in/keren-wadhwani",
  "Brock Heller": "https://www.linkedin.com/in/brock-heller",
  "Gautham Santhanam": "https://www.linkedin.com/in/gautham-santhanam",
  "Sid Voona": "https://www.linkedin.com/in/siddharth-voona-2b4b86344",
  "Ian Teh": "https://www.linkedin.com/in/ianteh2027",
  "Augustus Matushek": "https://www.linkedin.com/in/augustus-matushek",
  "Cooper Weiss": "https://www.linkedin.com/in/cooper-weiss-1a87a1350",
  "Dallas White": "https://www.linkedin.com/in/dallas-white-97037a378",
  "Shaheera Ali": "https://www.linkedin.com/in/shaheeraali",
  "Landon Haffner": "https://www.linkedin.com/in/landonhaffner",
  "Chris Andreou": "https://www.linkedin.com/in/c-andreou",
  "Parth Dama": "https://www.linkedin.com/in/parthdama",
  "Abhipsa Prajapati": "https://www.linkedin.com/in/abhipsa-prajapati-942755360",
  "Hunter Specht": "https://www.linkedin.com/in/hunterspecht",
  "Sandhya Gopinath": "https://www.linkedin.com/in/sandhya--gopinath",
  "Anushka Patel": "https://www.linkedin.com/in/anushka-patel-01a252277",
  "Yashita Pujari": "https://www.linkedin.com/in/yashitarpujari",
  "Jacob George": "https://www.linkedin.com/in/jacobmigeorge",
  "Alejandro Cabrales": "https://www.linkedin.com/in/alejandro-cabrales",
  "Veer Sanyal": "https://www.linkedin.com/in/veersanyal",
  "Evan Lee": "https://www.linkedin.com/in/evand7lee",
  "John Battaglino": "https://www.linkedin.com/in/johnbutlerbattaglino",
  "Felipe Restrepo": "https://www.linkedin.com/in/feliperestrepog",
  "Sohum Sharma": "https://www.linkedin.com/in/sohamksharma",
  "Vincent Broersma": "https://www.linkedin.com/in/vincent-broersma",
  "Soham Roy": "https://www.linkedin.com/in/sohamr0",
  "Ryan Pham": "https://www.linkedin.com/in/ryan-pham-1aa198374",
  "Aanya Verma": "https://www.linkedin.com/in/aanya-verma-448a65377",
  "Cian Murray": "https://www.linkedin.com/in/cian-sebastian-murray",
  "Charlotte Liu": "https://www.linkedin.com/in/charlotte-liu-593655269",
  "Luke Ellis": "https://www.linkedin.com/in/lukeellis06",
  "Cooper McBride": "https://www.linkedin.com/in/cooper-mcbride-3a1197352",
  "Aarav Mehta": "https://www.linkedin.com/in/aarav-mehta-0735a030a",
  "Anjali Muthyala": "https://www.linkedin.com/in/laxmi-anjali",
  "Emily Ryu": "https://www.linkedin.com/in/emily-ryu-hello",
  "Sarath Shayam": "https://www.linkedin.com/in/sarath-shayam",
  "Hayden Krueger": "https://www.linkedin.com/in/hayden-krueger-816b00189",
  "Giorgina Ninassi": "https://www.linkedin.com/in/giorgina-ninassi",
  "Brody Salz": "https://www.linkedin.com/in/brody-salz",
};

const attachLinkedIn = <T extends Member>(m: T): T =>
  LINKEDIN_BY_NAME[m.name] && !m.linkedin ? { ...m, linkedin: LINKEDIN_BY_NAME[m.name] } : m;

// Inject linkedin URLs into the exported collections so every group renders them.
board.forEach((m, i) => {
  board[i] = attachLinkedIn(m);
});
fixedIncomeMacro.forEach((m, i) => {
  fixedIncomeMacro[i] = attachLinkedIn(m);
});
portfolioManagers.forEach((m, i) => {
  portfolioManagers[i] = attachLinkedIn(m);
});
sectorTeams.forEach((t) => {
  t.members.forEach((m, i) => {
    t.members[i] = attachLinkedIn(m);
  });
});

// ── Member directory ────────────────────────────────────────────────────────
// One flattened, slugged list of every real person on the site, built from the
// same collections /team renders. Both the roster page and the per-member
// routes read this, so a name can never exist in one place and not the other.

/** URL-safe slug for a member name. "Sid Voona" -> "sid-voona". */
export const memberSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export type DirectoryEntry = {
  slug: string;
  /** Which group this person appears under, for breadcrumbs and context. */
  team: string;
  member: Member;
};

function buildDirectory(): DirectoryEntry[] {
  const groups: Array<[string, Member[]]> = [
    ["Executive Board", board],
    ...sectorTeams.map((t) => [t.name, t.members] as [string, Member[]]),
    ["Fixed Income & Macro", fixedIncomeMacro],
    ["Portfolio + Risk Management", portfolioManagers],
    ["Faculty Advisors", facultyAdvisors],
  ];
  const seen = new Set<string>();
  const out: DirectoryEntry[] = [];
  for (const [team, members] of groups) {
    for (const member of members) {
      if (!member.name) continue;
      const slug = memberSlug(member.name);
      // A person can sit on the board AND a sector team. First appearance wins,
      // so each member resolves to exactly one canonical URL.
      if (seen.has(slug)) continue;
      seen.add(slug);
      out.push({ slug, team, member });
    }
  }
  return out;
}

export const memberDirectory: DirectoryEntry[] = buildDirectory();

/**
 * Single source of truth for headcount, derived from the deduped directory.
 *
 * Every surface that quotes a member number — the /team hero, the filter
 * counter, OG copy — must read these. Hardcoding it separately in each place
 * is how the site ended up claiming 52, 54, and "50+" at the same time, which
 * is exactly the kind of inconsistency that makes an answer engine trust a
 * third-party listing over the fund's own page.
 */
/**
 * Whether a member's profile page carries enough content to be worth indexing.
 *
 * Without a bio the page is a name, a role, a class year, and two links — 40-ish
 * words. Submitting a handful of those dilutes the roster in search rather than
 * extending its reach, and they are the kind of page that gets classified as
 * thin. Five of the current 36 members are in that state.
 *
 * The pages stay live, stay linked from /team, and are marked `follow`, so link
 * equity still flows to the teammates and sections they point at. They are
 * simply not submitted or indexed until there is something to read. Writing a
 * bio flips them back on at the next deploy with no code change — which is the
 * right fix, and the only one that doesn't involve inventing biographical
 * claims about real students.
 */
export const hasIndexableProfile = (m: Member): boolean =>
  Boolean(m.bio && m.bio.trim().length > 0);

export const facultyCount: number = facultyAdvisors.length;
export const totalMemberCount: number = memberDirectory.length;
export const studentCount: number = totalMemberCount - facultyCount;

export const findMemberBySlug = (slug: string): DirectoryEntry | undefined =>
  memberDirectory.find((e) => e.slug === slug);

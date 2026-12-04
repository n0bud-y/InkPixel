// About page content. Static content: edited here, not in Contentful.
// Images were exported from the About design (src/assets/design/About.svg).
import type { StaticImageData } from "next/image";
import designzHub from "@/assets/images/about/clients/designz-hub.webp";
import drumondAutoBody from "@/assets/images/about/clients/drumond-auto-body.webp";
import gulbaan from "@/assets/images/about/clients/gulbaan.webp";
import ihr from "@/assets/images/about/clients/ihr.webp";
import pakArmoring from "@/assets/images/about/clients/pak-armoring.webp";
import awardRibbon from "@/assets/images/about/icons/award-ribbon.svg";
import awardStar from "@/assets/images/about/icons/award-star.svg";
import missionIcon from "@/assets/images/about/icons/mission.svg";
import statProjects from "@/assets/images/about/icons/stat-projects.svg";
import statSatisfaction from "@/assets/images/about/icons/stat-satisfaction.svg";
import statYears from "@/assets/images/about/icons/stat-years.svg";
import valueBulb from "@/assets/images/about/icons/value-bulb.svg";
import valueHandshake from "@/assets/images/about/icons/value-handshake.svg";
import valueMonitor from "@/assets/images/about/icons/value-monitor.svg";
import valueShield from "@/assets/images/about/icons/value-shield.svg";
import valuesIcon from "@/assets/images/about/icons/values.svg";
import visionIcon from "@/assets/images/about/icons/vision.svg";
import monisBari from "@/assets/images/about/monis-bari.webp";
import aliHassan from "@/assets/images/about/team/ali-hassan.webp";
import aliyan from "@/assets/images/about/team/aliyan.webp";
import danishKhalidBari from "@/assets/images/about/team/danish-khalid-bari.webp";
import isfahanAli from "@/assets/images/about/team/isfahan-ali.webp";
import khurramRiaz from "@/assets/images/about/team/khurram-riaz.webp";
import monisBariTeam from "@/assets/images/about/team/monis-bari.webp";
import muhammadAyyan from "@/assets/images/about/team/muhammad-ayyan.webp";
import muhammadDaniyal from "@/assets/images/about/team/muhammad-daniyal.webp";
import muhammadZeeshan from "@/assets/images/about/team/muhammad-zeeshan.webp";
import mussyabKhan from "@/assets/images/about/team/mussyab-khan.webp";
import osamaAhmed from "@/assets/images/about/team/osama-ahmed.webp";
import shahzaibMoin from "@/assets/images/about/team/shahzaib-moin.webp";
import syedHassan from "@/assets/images/about/team/syed-hassan.webp";
import moazzamAli from "@/assets/images/about/team/syed-moazzam-ali.webp";
import shahnoorHamza from "@/assets/images/about/team/syed-shahnoor-hamza.webp";
import tahaAli from "@/assets/images/about/team/syed-taha-ali.webp";
import tassinAhmed from "@/assets/images/about/team/tassin-ahmed.webp";
import wajiHussain from "@/assets/images/about/team/waji-hussain.webp";
import wali from "@/assets/images/about/team/wali.webp";

export const aboutHero = {
  title: "InkPixel Studios A Creative Website Design Company in Karachi",
  paragraphs: [
    "At Ink Pixel Studios, our goal is to combine creativity and technology in such a way that we give rise to powerful digital experiences that not only help businesses grow but also to stand out in a world filled with competition.",
    "As a website design company, we aim to create innovative designs, build smart technology and incorporate strategic thinking to develop digital solutions that reflect each business's identity and objectives.",
    "Our approach to website design in Karachi goes beyond creating visually appealing websites. Our focus is on developing engaging, user-friendly and responsive digital experiences that communicate your brand message, connect with your target audience and support your business goals. From creative website layouts to functional digital platforms and customized technology solutions, every project is approached with attention to detail and a clear understanding of what your business needs.",
  ],
  button: { label: "Explore Our Work", href: "/case-studies" },
};

export type Client = { name: string; logo: StaticImageData };

// "Trusted by Industry Leaders". Logo use approved by each client (confirmed by the project
// head on 9 Oct 2026).
export const clients: Client[] = [
  { name: "Pak Armoring", logo: pakArmoring },
  { name: "Gulbaan", logo: gulbaan },
  { name: "ihr", logo: ihr },
  { name: "Designz Hub", logo: designzHub },
  { name: "Drumond Auto Body", logo: drumondAutoBody },
];

export type Award = { label: string; icon: StaticImageData };

// The studio's awards and ratings, under the logos. Confirmed as Ink Pixel Studios' own by the
// project head on 10 Oct 2026; keep the numbers current.
export const awards: Award[] = [
  { label: "Clutch 4.8 / 83+ reviews", icon: awardStar },
  { label: "Inc. 5000 / 2024", icon: awardRibbon },
  { label: "GoodFirms Leader", icon: awardRibbon },
  { label: "Deloitte Fast 50", icon: awardRibbon },
];

export type AboutStat = {
  value: number;
  suffix: string;
  label: string;
  icon: StaticImageData;
};

// "Who Are We". Projects and satisfaction match the home page's stats; years confirmed by the
// project head (9 Oct 2026). "500+ Professionals" was removed in the site review (20 Nov 2026,
// project head): it contradicted the studio's size and the other figures.
export const whoWeAre = {
  title: "Our Website Design Company in Karachi Turning Ideas into Digital Experiences",
  paragraphs: [
    "Ink Pixel Studios is a software and digital solutions company in Pakistan that merges creativity, technical expertise and business strategy to help businesses establish and strengthen their digital presence. As a website design company, we focus on creating meaningful digital experiences that combine attractive visuals, practical functionality and user-friendly designs.",
    "Our expertise extends across website design in Karachi, web and mobile application development, custom software solutions, branding and digital marketing. We approach every project with a clear understanding of the client's requirements, ensuring that the final solution reflects their brand identity and business goals.",
  ],
  stats: [
    { value: 100, suffix: "+", label: "Successful Projects", icon: statProjects },
    { value: 93, suffix: "%", label: "Client Satisfaction", icon: statSatisfaction },
    { value: 10, suffix: "+ Years", label: "Of Experience", icon: statYears },
  ] satisfies AboutStat[],
  values: [
    {
      title: "Expertise & Experience",
      text: "Our team comprises skilled designers, developers and digital marketers with experience across different areas of digital development. From creating engaging website layouts to developing functional applications and implementing marketing strategies, we provide solutions tailored to your business requirements.",
      icon: valueShield,
    },
    {
      title: "Innovative Solutions",
      text: "We believe innovation begins with understanding what your business needs to achieve. By combining modern technologies with creative thinking and practical strategies, we develop web, mobile, branding and marketing solutions that help businesses establish a distinctive market presence. As a forward-thinking website design company, we continuously explore new approaches and technologies to create digital experiences that adapt to changing customer expectations and business requirements.",
      icon: valueBulb,
    },
    {
      title: "Client-Centric Approach",
      text: "Every successful project starts with understanding the people and business behind it. Our process revolves around clear communication, collaboration and a thorough understanding of your goals. We take your ideas, requirements and feedback into consideration throughout the development process to ensure the final outcome aligns with your expectations.",
      icon: valueMonitor,
    },
    // Not in the design; added on 10 Oct 2026 (project head).
    {
      title: "Long-Term Partnership",
      text: "Our relationship with clients doesn't end when a project goes live. We believe in building lasting partnerships by providing ongoing support, addressing evolving requirements and helping businesses improve their digital platforms over time.",
      icon: valueHandshake,
    },
  ],
};

export type TeamMember = { name: string; role: string; photo: StaticImageData };

// "Meet The People Behind Ink Pixel Studios". The intro, the people, their order, and the photos
// come from the live site's About page (inkpixelstudios.com/about-us), added at the project
// head's request on 10 Oct 2026; the first four on 9 Oct (photos from the design).
export const team = {
  title: "Meet the People Behind Our Website Design Company *Ink Pixel Studios*",
  intro:
    "Behind every successful project at Ink Pixel Studios is a dedicated team of developers, designers and strategists who bring ideas to life through creativity, technical expertise and attention to detail. As a growing website design company, our team works collaboratively to create digital experiences that reflect each client's vision, business identity and objectives.",
  members: [
    { name: "Monis Bari", role: "Founder & CEO", photo: monisBariTeam },
    { name: "Danish Khalid Bari", role: "COO", photo: danishKhalidBari },
    { name: "Osama Ahmed", role: "CRO", photo: osamaAhmed },
    { name: "Isfahan Ali", role: "CFO", photo: isfahanAli },
    { name: "Syed Moazzam Ali", role: "CTO", photo: moazzamAli },
    { name: "Muhammad Zeeshan", role: "Vice President - Customer Representative", photo: muhammadZeeshan },
    { name: "Aliyan", role: "Senior Manager - Customer Representative", photo: aliyan },
    { name: "Tassin Ahmed", role: "Senior Executive - Customer Representative", photo: tassinAhmed },
    { name: "Wali", role: "Senior Executive - Customer Representative", photo: wali },
    { name: "Syed Hassan", role: "Senior Executive - Customer Representative", photo: syedHassan },
    { name: "Mussyab Khan", role: "Senior Manager - Web Application", photo: mussyabKhan },
    { name: "Ali Hassan", role: "Senior Manager - Marketing", photo: aliHassan },
    { name: "Syed Shahnoor Hamza", role: "Senior Manager - Performance Marketing", photo: shahnoorHamza },
    // Added 20 Nov 2026 (project head): after Syed Shahnoor Hamza.
    { name: "Waji Hussain", role: "Senior Manager - Media", photo: wajiHussain },
    { name: "Syed Taha Ali", role: "Senior Manager - Design", photo: tahaAli },
    // Added 20 Nov 2026 (project head): next to Syed Taha Ali, in design.
    { name: "Khurram Riaz", role: "Executive - Design", photo: khurramRiaz },
    { name: "Muhammad Daniyal", role: "Senior Executive - Web Developer", photo: muhammadDaniyal },
    { name: "Muhammad Ayyan", role: "Executive - Web Developer", photo: muhammadAyyan },
    { name: "Shahzaib Moin", role: "Executive - Marketing", photo: shahzaibMoin },
  ] satisfies TeamMember[],
};

// "What Drives Us Forward". Developer-written (26 Oct 2026; was the design's lorem ipsum) from the
// studio's own lines (home hero, process); issue I5: the studio to confirm or rewrite.
export const drivesUs = {
  title: "What Drives Us *Forward*",
  text: "Ink Pixel Studios was founded with a clear purpose: to give businesses one reliable partner for all their digital needs, bringing strategy, design, development, marketing and automation together under one roof. As a website design company, we believe that successful digital solutions go beyond attractive visuals.",
  button: { label: "Talk to Us", href: "/contact" },
  items: [
    {
      question: "Our Mission",
      answer: [
        "Our mission is to transform our clients' ideas into practical, reliable and scalable digital products. We bring thoughtful design, strong engineering and strategic marketing together to create solutions that address real business challenges.",
      ],
      icon: missionIcon,
    },
    {
      question: "Our Vision",
      answer: [
        "Our vision is to become a trusted technology partner for businesses in Pakistan and around the world. We strive to build a reputation through honest guidance, innovative thinking, dependable solutions and lasting client relationships.",
      ],
      icon: visionIcon,
    },
    {
      question: "Our Values",
      answer: [
        "Clarity: We believe in transparent communication. We explain our processes, recommendations and decisions so our clients understand what we're doing and why it matters to their projects. Craft: We pay attention to the details that make a difference. From website design and user experience to software functionality and technical performance, we approach every project with care and a commitment to quality. Ownership: We take responsibility for our work and treat every project with the same dedication we would give to our own. We focus on understanding requirements, addressing challenges and delivering solutions that align with our clients' objectives. Partnership: We believe meaningful business relationships extend beyond project completion. We remain available for ongoing support, improvements and new opportunities, growing alongside our clients as their businesses and digital requirements evolve.",
      ],
      icon: valuesIcon,
    },
  ],
};

// Founder card. Monis Bari agreed to appear (confirmed by the project head on 9 Oct 2026). The
// bio is developer-written from the role only (26 Oct 2026; was lorem ipsum); issue I5: replace
// it with Monis's own words.
export const founder = {
  name: "Monis Bari",
  role: "Founder & CEO",
  bio: "As the Founder and CEO of Ink Pixel Studios, Monis Bari leads the company's vision, business strategy and client partnerships. He brings design, engineering and marketing together under one roof, creating an integrated approach to digital solutions. His vision is to make Ink Pixel Studios a trusted website design company and technology partner that helps businesses turn their ideas into successful digital experiences.",
  photo: monisBari,
};

// "Get in touch" (About, service pages, Services): the form, and the panel with the map and the
// studio's details. The address, phone, email, and social links come from siteConfig
// (src/lib/site.ts). The form emails the studio from the site (src/lib/send-enquiry.ts). The
// map is a static image (no map scripts on the page) that opens Google Maps at the office (its
// plus code, from the design).
export const visitUs = {
  title: "Get in touch",
  text: "We are currently open by appointment only. Tell us what you're working on; we'll come back within a working day.",
  /** The label on the map, under the studio's name. */
  mapLabel: "Office 308, 3rd Floor, Anum Empire",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=V38J%2BR9%20Karachi",
};

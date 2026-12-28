export const officeContact = {
  officeName: "Gulshan Office",
  addressLines: [
    "Crystal Palace",
    "House # SE (D) 22, Road # 140",
    "Gulshan South Avenue, Gulshan-1",
    "Dhaka 1212, Bangladesh",
  ],
  hotlineDisplay: "+880 1886 111080",
  hotlineHref: "tel:+8801886111080",
  whatsappNumber: "8801886111080",
  whatsappHref:
    "https://wa.me/8801886111080?text=" +
    encodeURIComponent(
      "Hello Eduvion Global, I’d like to speak with a counsellor about studying abroad.",
    ),
  email: "info@eduvion-global.com",
  websiteDisplay: "www.eduvion-global.com",
  websiteHref: "https://www.eduvion-global.com/",
  facebook: {
    label: "facebook.com/eduvionglobal",
    href: "https://www.facebook.com/eduvionglobal",
  },
  instagram: {
    label: "@eduvion.global",
    href: "https://www.instagram.com/eduvion.global/",
  },
} as const;

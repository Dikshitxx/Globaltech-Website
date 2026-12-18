export type ClientLogo = {
  id: string;
  name: string;
  logo: string;
  category?: string;
};

// These original logos are listed on the supplied GlobalTech client directory.
const clients: ClientLogo[] = [
  {
    id: "ak-books",
    name: "A.K Books & Educational Enterprises",
    logo: "/images/clients/ak-books.png",
  },
  {
    id: "highlander-coffeebean",
    name: "Highlander Coffeebean Direct",
    logo: "/images/clients/highlander-coffeebean.png",
  },
  {
    id: "alishan-banquet",
    name: "Alishan Banquet & Lounge",
    logo: "/images/clients/alishan-banquet.png",
  },
  {
    id: "rhythm-hospital",
    name: "Rhythm Neuropsychiatry Hospital and Research Center",
    logo: "/images/clients/rhythm-hospital.png",
  },
  {
    id: "well-nepal-travel",
    name: "Well Nepal Travel",
    logo: "/images/clients/well-nepal-travel.png",
  },
  {
    id: "national-digital-cable",
    name: "National Digital Cable",
    logo: "/images/clients/national-digital-cable.png",
  },
  {
    id: "cg-electronics",
    name: "CG Electronics / Chaudhary Group",
    logo: "/images/clients/cg-electronics.png",
  },
  {
    id: "case-construction",
    name: "Case Construction",
    logo: "/images/clients/case-construction.png",
  },
  {
    id: "mahanagar-yatayat",
    name: "Mahanagar Yatayat",
    logo: "/images/clients/mahanagar-yatayat.png",
  },
  {
    id: "ap1-hd",
    name: "AP1 HD",
    logo: "/images/clients/ap1-hd.png",
  },
  {
    id: "bfbs-radio",
    name: "BFBS Radio",
    logo: "/images/clients/bfbs-radio.png",
  },
  {
    id: "biomed-international",
    name: "Biomed International",
    logo: "/images/clients/biomed-international.png",
  },
];

const homepageTickerIds = [
  "ak-books",
  "highlander-coffeebean",
  "alishan-banquet",
  "rhythm-hospital",
  "well-nepal-travel",
  "national-digital-cable",
];

const clientsPageIds = [
  "cg-electronics",
  "case-construction",
  "mahanagar-yatayat",
  "ap1-hd",
  "bfbs-radio",
  "biomed-international",
];

function selectClients(ids: string[]) {
  return ids.map((id) => {
    const client = clients.find((item) => item.id === id);

    if (!client) {
      throw new Error(`Missing client logo data for "${id}".`);
    }

    return client;
  });
}

export const homepageTickerClients = selectClients(homepageTickerIds);
export const clientsPageClients = selectClients(clientsPageIds);

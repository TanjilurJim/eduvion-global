// Representative campus cities, not an exhaustive directory of campuses.
// Coordinates are city centres. The label positions are percentages of the map frame.
export const cities = {
  Sydney: { lon: 151.21, lat: -33.87, x: 79, y: 38 },
  Melbourne: { lon: 144.96, lat: -37.81, x: 37, y: 78 },
  Hamilton: { lon: 175.28, lat: -37.79, x: 32, y: 21 },
  "Palmerston North": { lon: 175.61, lat: -40.35, x: 27, y: 48 },
  Christchurch: { lon: 172.64, lat: -43.53, x: 74, y: 83 },
  Victoria: { lon: -123.37, lat: 48.43, x: 20, y: 38 },
  Toronto: { lon: -79.38, lat: 43.65, x: 53, y: 79 },
  Montréal: { lon: -73.57, lat: 45.5, x: 76, y: 39 },
};

export type City = keyof typeof cities;
export const destinations = {
  Australia: { zoom: 5, lon: 134, lat: -27 },
  "New Zealand": { zoom: 15, lon: 173, lat: -41 },
  Canada: { zoom: 3.6, lon: -97, lat: 55 },
};

export type University = {
  file: string;
  name: string;
  country: keyof typeof destinations;
  city: City;
  url: string;
};

// Interleave countries and logo proportions to balance the existing moving strip.
export const schools: University[] = [
  {
    file: "sydney.svg",
    name: "University of Sydney",
    country: "Australia",
    city: "Sydney",
    url: "https://www.sydney.edu.au/",
  },
  {
    file: "waikato.webp",
    name: "University of Waikato",
    country: "New Zealand",
    city: "Hamilton",
    url: "https://www.waikato.ac.nz/",
  },
  {
    file: "utoronto.webp",
    name: "University of Toronto",
    country: "Canada",
    city: "Toronto",
    url: "https://www.utoronto.ca/",
  },
  {
    file: "unsw.png",
    name: "UNSW Sydney",
    country: "Australia",
    city: "Sydney",
    url: "https://www.unsw.edu.au/",
  },
  {
    file: "canterbury.webp",
    name: "University of Canterbury",
    country: "New Zealand",
    city: "Christchurch",
    url: "https://www.canterbury.ac.nz/",
  },
  {
    file: "victoria.webp",
    name: "University of Victoria",
    country: "Canada",
    city: "Victoria",
    url: "https://www.uvic.ca/",
  },
  {
    file: "swinburne.svg",
    name: "Swinburne University of Technology",
    country: "Australia",
    city: "Melbourne",
    url: "https://www.swinburne.edu.au/",
  },
  {
    file: "massey.webp",
    name: "Massey University",
    country: "New Zealand",
    city: "Palmerston North",
    url: "https://www.massey.ac.nz/",
  },
  {
    file: "mcgill.webp",
    name: "McGill University",
    country: "Canada",
    city: "Montréal",
    url: "https://www.mcgill.ca/",
  },
  {
    file: "rmit.webp",
    name: "RMIT University",
    country: "Australia",
    city: "Melbourne",
    url: "https://www.rmit.edu.au/",
  },
  {
    file: "uts.svg",
    name: "University of Technology Sydney",
    country: "Australia",
    city: "Sydney",
    url: "https://www.uts.edu.au/",
  },
];

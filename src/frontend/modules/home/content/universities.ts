// Representative campus cities, not an exhaustive directory of campuses.
// Coordinates are city centres. The label positions are percentages of the map frame.
export const cities = {
  Sydney: { lon: 151.21, lat: -33.87, x: 79, y: 30 },
  Melbourne: { lon: 144.96, lat: -37.81, x: 45, y: 85 },
  Brisbane: { lon: 153.03, lat: -27.47, x: 40, y: 14 },
  Perth: { lon: 115.86, lat: -31.95, x: 15, y: 73 },
  Adelaide: { lon: 138.6, lat: -34.93, x: 34, y: 47 },
  Canberra: { lon: 149.13, lat: -35.28, x: 81, y: 82 },
  Wellington: { lon: 174.78, lat: -41.29, x: 80, y: 43 },
  Lincoln: { lon: 172.48, lat: -43.64, x: 22, y: 65 },
  "Kuala Lumpur": { lon: 101.69, lat: 3.14, x: 30, y: 10 },
  Hamilton: { lon: 175.28, lat: -37.79, x: 27, y: 25 },
  "Palmerston North": { lon: 175.61, lat: -40.35, x: 27, y: 48 },
  Christchurch: { lon: 172.64, lat: -43.53, x: 76, y: 70 },
  Auckland: { lon: 174.76, lat: -36.85, x: 78, y: 15 },
  Dunedin: { lon: 170.5, lat: -45.87, x: 22, y: 86 },
  Victoria: { lon: -123.37, lat: 48.43, x: 17, y: 74 },
  Toronto: { lon: -79.38, lat: 43.65, x: 51, y: 84 },
  Montréal: { lon: -73.57, lat: 45.5, x: 80, y: 38 },
  Edmonton: { lon: -113.49, lat: 53.55, x: 20, y: 31 },
  Winnipeg: { lon: -97.14, lat: 49.9, x: 50, y: 14 },
  Halifax: { lon: -63.58, lat: 44.65, x: 83, y: 84 },
  "Johor Bahru": { lon: 103.76, lat: 1.49, x: 25, y: 82 },
  "Subang Jaya": { lon: 101.59, lat: 3.05, x: 23, y: 27 },
  Kuching: { lon: 110.36, lat: 1.55, x: 71, y: 80 },
  Miri: { lon: 113.99, lat: 4.4, x: 79, y: 23 },
  Singapore: { lon: 103.82, lat: 1.35, x: 50, y: 22 },
};

export type City = keyof typeof cities;
export const destinations = {
  Australia: { zoom: 5.5, lon: 135, lat: -27 },
  "New Zealand": { zoom: 15, lon: 173, lat: -41 },
  Malaysia: { zoom: 14, lon: 109, lat: 3 },
  Singapore: { zoom: 12, lon: 103.82, lat: 1.35 },
  Canada: { zoom: 3.6, lon: -97, lat: 55 },
};

export type University = {
  file?: string;
  shortName?: string;
  name: string;
  country: keyof typeof destinations;
  city: City;
  url: string;
};

// Interleave countries and logo proportions to balance the existing moving strip.
export const ribbonSchools: (University & { file: string })[] = [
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

// Additional PDF selections use short text labels until approved logos are supplied.
export const schools: University[] = [
  ...ribbonSchools,
  {
    shortName: "UQ",
    name: "University of Queensland",
    country: "Australia",
    city: "Brisbane",
    url: "https://www.uq.edu.au/",
  },
  {
    shortName: "UWA",
    name: "University of Western Australia",
    country: "Australia",
    city: "Perth",
    url: "https://www.uwa.edu.au/",
  },
  {
    shortName: "AU",
    name: "Adelaide University",
    country: "Australia",
    city: "Adelaide",
    url: "https://adelaideuni.edu.au/",
  },
  {
    shortName: "ANU",
    name: "Australian National University",
    country: "Australia",
    city: "Canberra",
    url: "https://www.anu.edu.au/",
  },
  {
    shortName: "UoA",
    name: "University of Auckland",
    country: "New Zealand",
    city: "Auckland",
    url: "https://www.auckland.ac.nz/",
  },
  {
    shortName: "Otago",
    name: "University of Otago",
    country: "New Zealand",
    city: "Dunedin",
    url: "https://www.otago.ac.nz/",
  },
  {
    shortName: "U of A",
    name: "University of Alberta",
    country: "Canada",
    city: "Edmonton",
    url: "https://www.ualberta.ca/",
  },
  {
    shortName: "UM",
    name: "University of Manitoba",
    country: "Canada",
    city: "Winnipeg",
    url: "https://www.umanitoba.ca/",
  },
  {
    shortName: "Dal",
    name: "Dalhousie University",
    country: "Canada",
    city: "Halifax",
    url: "https://www.dal.ca/",
  },
  {
    shortName: "UTM",
    name: "Universiti Teknologi Malaysia",
    country: "Malaysia",
    city: "Johor Bahru",
    url: "https://www.utm.my/",
  },
  {
    shortName: "Monash",
    name: "Monash University Malaysia",
    country: "Malaysia",
    city: "Subang Jaya",
    url: "https://www.monash.edu.my/",
  },
  {
    shortName: "Swin",
    name: "Swinburne University of Technology Sarawak Campus",
    country: "Malaysia",
    city: "Kuching",
    url: "https://www.swinburne.edu.my/",
  },
  {
    shortName: "Curtin",
    name: "Curtin University Malaysia",
    country: "Malaysia",
    city: "Miri",
    url: "https://curtin.edu.my/",
  },
  {
    shortName: "NUS",
    name: "National University of Singapore",
    country: "Singapore",
    city: "Singapore",
    url: "https://www.nus.edu.sg/",
  },
  {
    shortName: "NTU",
    name: "Nanyang Technological University",
    country: "Singapore",
    city: "Singapore",
    url: "https://www.ntu.edu.sg/",
  },
  {
    shortName: "SMU",
    name: "Singapore Management University",
    country: "Singapore",
    city: "Singapore",
    url: "https://www.smu.edu.sg/",
  },
  {
    shortName: "SUTD",
    name: "Singapore University of Technology and Design",
    country: "Singapore",
    city: "Singapore",
    url: "https://www.sutd.edu.sg/",
  },
];

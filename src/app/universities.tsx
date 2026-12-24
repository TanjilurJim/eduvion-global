import Image from "next/image";
// Interleave countries and logo proportions to balance the moving strip.
const schools = [
  ["sydney.svg", "University of Sydney"],
  ["waikato.webp", "University of Waikato"],
  ["utoronto.webp", "University of Toronto"],
  ["unsw.png", "UNSW Sydney"],
  ["canterbury.webp", "University of Canterbury"],
  ["victoria.webp", "University of Victoria"],
  ["swinburne.svg", "Swinburne University of Technology"],
  ["massey.webp", "Massey University"],
  ["mcgill.webp", "McGill University"],
  ["rmit.webp", "RMIT University"],
  ["uts.svg", "University of Technology Sydney"],
];

// Two identical groups make the loop seamless. Only the first is read aloud.
export default function Universities() {
  return (
    <section className="schools wrap" aria-label="Featured universities">
      <div className="schoolTitle">
        <h2>Featured universities</h2>
      </div>
      <div className="ribbon">
        <div className="belt">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1}>
              {schools.map(([file, name]) => (
                <Image
                  key={file}
                  src={"/landing/" + file}
                  width={184}
                  height={70}
                  alt={name}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

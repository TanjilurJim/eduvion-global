import Image from "next/image";
import { ribbonSchools } from "../content/universities";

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
              {ribbonSchools.map(({ file, name }) => (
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

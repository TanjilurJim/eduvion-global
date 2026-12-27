import Image from "next/image";
import { Button } from "@/frontend/shared/components/ui/button";

export function studyEnquiry(country: string, university?: string) {
  const message = university
    ? `Hello Eduvion Global! I'm interested in applying to ${university} in ${country}. Could you help me with admission requirements, tuition fees and scholarships?`
    : `Hello Eduvion Global! I'm interested in studying in ${country}. Could you help me find my preferred university and explore other options?`;
  return "https://wa.me/8801886111080?text=" + encodeURIComponent(message);
}

export function CountryEnquiry({ country }: { country: string }) {
  return (
    <div className="countryEnquiry">
      <div>
        <p>Can’t find your preferred university?</p>
        <span>Ask our counsellors about studying in {country}.</span>
      </div>
      <Button asChild>
        <a
          href={studyEnquiry(country)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image src="/landing/whatsapp.svg" width={21} height={21} alt="" />
          Chat on WhatsApp
        </a>
      </Button>
    </div>
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import Hero from '@/components/Hero';
import Friction from '@/components/Friction';
import Cases from '@/components/Cases';
import Why from '@/components/Why';
import Band from '@/components/Band';
import Journey from '@/components/Journey';
import Reviews from '@/components/Reviews';
import Faq from '@/components/Faq';
import OfferForm from '@/components/OfferForm';
import Footer from '@/components/Footer';
import ScrollFx from '@/components/ScrollFx';
import { SITE } from '@/lib/site';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('faq');
  const faq = t.raw('items') as { q: string; a: string }[];

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'RealEstateAgent',
      name: SITE.name,
      url: `${SITE.url}/${locale}`,
      telephone: '+31201234567',
      email: SITE.email,
      areaServed: 'NL',
      address: { '@type': 'PostalAddress', addressLocality: 'Amsterdam', addressCountry: 'NL' }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: locale,
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    }
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Hero />
      <Friction />
      <Cases />
      <Why />
      <Band />
      <Journey />
      <Reviews />
      <Faq />
      <OfferForm />
      <Footer />
      <ScrollFx />
    </>
  );
}

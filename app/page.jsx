'use client';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Navbar } from '@/components/public/navbar';
import { HeroSection } from '@/components/public/hero-section';
import { FeaturesSection } from '@/components/public/features-section';
import { PlansSection } from '@/components/public/plans-section';
import { TrainersSection } from '@/components/public/trainers-section';
import { GallerySection } from '@/components/public/gallery-section';
import { TestimonialsSection } from '@/components/public/testimonials-section';
import { ContactSection } from '@/components/public/contact-section';
import { Footer } from '@/components/public/footer';
import { Chatbot } from '@/components/public/chatbot';
import { db } from '@/lib/firebase';
import { defaultSiteContent, mergeSiteContent } from '@/lib/site-content';
export default function HomePage() {
    const [siteContent, setSiteContent] = useState(defaultSiteContent);

    useEffect(() => {
        let isMounted = true;

        async function loadSiteContent() {
            try {
                const snapshot = await getDoc(doc(db, 'siteContent', 'homepage'));
                if (isMounted) {
                    if (snapshot.exists()) {
                        const homepageData = snapshot.data();
                        const mergedSiteContent = mergeSiteContent(defaultSiteContent, homepageData);
                        setSiteContent({ ...mergedSiteContent, plans: defaultSiteContent.plans });
                    }
                }
            } catch {
                if (isMounted) {
                    setSiteContent(defaultSiteContent);
                }
            }
        }

        loadSiteContent();

        return () => {
            isMounted = false;
        };
    }, []);

    return (<main className="min-h-screen">
      <Navbar brand={siteContent.brand}/>
      <HeroSection brand={siteContent.brand} hero={siteContent.hero}/>
      <FeaturesSection features={siteContent.features}/>
      <PlansSection plans={siteContent.plans}/>
      <TrainersSection trainers={siteContent.trainers}/>
      <GallerySection gallery={siteContent.gallery}/>
      <TestimonialsSection testimonials={siteContent.testimonials}/>
      <ContactSection brand={siteContent.brand} contact={siteContent.contact}/>
      <Footer brand={siteContent.brand} contact={siteContent.contact} socials={siteContent.socials}/>
      <Chatbot contact={siteContent.contact} plans={siteContent.plans} />
    </main>);
}

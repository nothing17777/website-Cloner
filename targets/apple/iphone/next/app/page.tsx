import Header from '@/components/Header';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Select from '@/components/Select';
import GuidedTour from '@/components/GuidedTour';
import Incentive from '@/components/Incentive';
import Consider from '@/components/Consider';
import Essentials from '@/components/Essentials';
import ImageAccordion from '@/components/ImageAccordion';
import Index from '@/components/Index';
import Footer from '@/components/Footer';

export default function Page() {
  return (
    <>
      <Header />
      <Nav />
      <main>
        <Hero />
        <Select />
        <GuidedTour />
        <Incentive />
        <Consider />
        <Essentials />
        <ImageAccordion />
        <Index />
      </main>
      <Footer />
    </>
  );
}

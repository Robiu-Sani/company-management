import HeroSection from './(home-components)/HeroSection';
import OurProducts from './(home-components)/OurProducts';
import PricingSection from './(home-components)/PricingSection';
import Templates from './(home-components)/Templates';
import Testimonials from './(home-components)/Testimonials';
import BlogHighlights from './(home-components)/BlogHighlights';

export default function Home() {
  return (
    <div className="w-full">
      <HeroSection />
      <OurProducts />
      <Templates />
      <PricingSection />
      <Testimonials />
      <BlogHighlights />
    </div>
  );
}

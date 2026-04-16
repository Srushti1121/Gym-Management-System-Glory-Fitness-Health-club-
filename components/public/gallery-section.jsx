import Image from 'next/image';
export function GallerySection({ gallery = [] }) {
    return (<section id="gallery" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">Our Facilities</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-balance">
            Take a Look Inside
          </h2>
          <p className="mt-4 text-muted-foreground">
            Modern, well-equipped spaces designed for your comfort and performance
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
          {gallery.map((image, index) => (<div key={index} className={`${image.span} relative group overflow-hidden rounded-lg`}>
              <Image src={image.src} alt={image.alt} fill className="object-cover transition-transform duration-500 group-hover:scale-110"/>
              <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-foreground font-medium">{image.alt}</span>
              </div>
            </div>))}
        </div>
      </div>
    </section>);
}

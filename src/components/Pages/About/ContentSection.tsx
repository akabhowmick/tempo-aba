/** One text + photo row. `index` alternates which side the photo sits on (odd: photo right, even: photo left). */
export const ContentSection = ({
  paragraph,
  image,
  index,
  alt = "",
}: {
  paragraph: string;
  image: string;
  index: number;
  /** Describe the image; leave empty when it is purely decorative. */
  alt?: string;
}) => (
  <div className="grid items-center gap-10 md:grid-cols-12 md:gap-y-16 md:gap-x-6 lg:gap-x-12">
    <div className={`md:col-span-6 ${index % 2 === 0 ? "md:order-2" : ""}`}>
      <p className="text-body">{paragraph}</p>
    </div>
    <div className={`md:col-span-6 ${index % 2 === 0 ? "md:order-1" : ""}`}>
      <div className="photo aspect-[3/2]">
        <img alt={alt} loading="lazy" decoding="async" width={1200} height={800} src={image} />
      </div>
    </div>
  </div>
);

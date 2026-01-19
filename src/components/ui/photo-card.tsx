interface PhotoCardProps {
  src: string;
  alt: string;
  title?: string;
}

export function PhotoCard({ src, alt, title }: PhotoCardProps) {
  return (
    <div className="group overflow-hidden rounded-card bg-white shadow-card transition-shadow hover:shadow-elevated">
      <div className="aspect-[3/4] overflow-hidden">
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
        />
      </div>
      {title && (
        <div className="p-4">
          <h3 className="font-sans text-sm font-medium text-gray-800">
            {title}
          </h3>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";

interface VideoItem {
  id: string;
  title: string;
  thumbnail?: string;
}

interface VideoGridProps {
  videos?: VideoItem[];
  title?: string;
  subtitle?: string;
}

function VideoCard({ video }: { video: VideoItem }) {
  const [loaded, setLoaded] = useState(false);
  const thumbnail = video.thumbnail ?? `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className="relative rounded-2xl overflow-hidden bg-black aspect-video group cursor-pointer shadow-lg"
    >
      {!loaded ? (
        <div className="relative w-full h-full" onClick={() => setLoaded(true)}>
          <img
            src={thumbnail}
            alt={video.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors duration-300" />
          {/* Play button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xl"
            >
              <Play className="w-6 h-6 text-gray-900 ml-0.5" fill="currentColor" />
            </motion.div>
          </div>
          {/* Title */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
            <p className="text-white text-sm font-medium line-clamp-2">{video.title}</p>
          </div>
        </div>
      ) : (
        <iframe
          src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
        />
      )}
    </motion.div>
  );
}

const DEFAULT_VIDEOS: VideoItem[] = [
  { id: "dQw4w9WgXcQ", title: "Product Showcase — New Arrivals" },
  { id: "9bZkp7q19f0", title: "How to Style Our Best Sellers" },
  { id: "kJQP7kiw5Fk", title: "Customer Reviews & Unboxing" },
];

export default function VideoGrid({ videos = DEFAULT_VIDEOS, title = "Watch & Shop", subtitle = "See our products in action" }: VideoGridProps) {
  if (!videos.length) return null;

  return (
    <section className="py-16 bg-muted/30">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl font-bold mb-3">{title}</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">{subtitle}</p>
        </motion.div>

        <div className={`grid gap-5 ${videos.length === 1 ? "max-w-2xl mx-auto" : videos.length === 2 ? "grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"}`}>
          {videos.map((video, i) => (
            <VideoCard key={`${video.id}-${i}`} video={video} />
          ))}
        </div>
      </div>
    </section>
  );
}

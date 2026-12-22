
import { useEffect, useState } from "react";
import { Talk } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format, isValid, parseISO } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/translations";
import { Link } from "react-router-dom";
import { ChevronDown, Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface TalkRowProps {
  talk: Talk;
  expanded: boolean;
  onActivate: () => void;
}

function getYouTubeId(url: string): string | null {
  try {
    return new URL(url).searchParams.get("v");
  } catch {
    const match = url.match(/[?&]v=([^&]+)/);
    return match ? match[1] : null;
  }
}

export function TalkRow({ talk, expanded, onActivate }: TalkRowProps) {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const [playing, setPlaying] = useState(false);

  const youtubeId = talk.videoUrl ? getYouTubeId(talk.videoUrl) : null;
  const [thumbSrc, setThumbSrc] = useState<string | undefined>(
    youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg` : undefined
  );

  // Unmount the player when the row collapses so playback (and sound) stops.
  useEffect(() => {
    if (!expanded) setPlaying(false);
  }, [expanded]);

  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (isValid(date)) {
        return format(date, "MMMM dd, yyyy");
      }
      return t('dateUnavailable');
    } catch (error) {
      console.error("Error formatting date:", error, dateString);
      return t('dateUnavailable');
    }
  };

  const formattedDate = talk.date ? formatDate(talk.date) : t('dateUnavailable');
  const description = talk.description[language] || talk.description.en;
  const embedUrl = youtubeId
    ? `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`
    : null;

  const tagsAndActions = (
    <>
      <div className="flex flex-wrap gap-2">
        {talk.tags && talk.tags.length > 0 ? (
          talk.tags.map((tag, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))
        ) : (
          <span className="text-xs text-muted-foreground">{t('noTags')}</span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {talk.slides && (
          <Button variant="secondary" size="sm" asChild>
            <a href={talk.slides} target="_blank" rel="noopener noreferrer">
              {t('viewSlides')}
            </a>
          </Button>
        )}
        <Button variant="outline" size="sm" asChild>
          <Link to={`/talks/${talk.id}`}>{t('viewDetails')}</Link>
        </Button>
      </div>
    </>
  );

  return (
    <article
      onMouseEnter={onActivate}
      onFocus={onActivate}
      onClick={onActivate}
      className={cn(
        "rounded-xl border bg-card transition-all duration-500 ease-in-out motion-reduce:transition-none",
        expanded
          ? "border-primary/40 p-5 shadow-md sm:p-6"
          : "border-border p-4 shadow-sm sm:p-5"
      )}
    >
      <div
        className={cn(
          "flex gap-4 sm:gap-6",
          expanded ? "flex-col sm:flex-row" : "flex-row"
        )}
      >
        {/* Left: image/video */}
        <div
          className={cn(
            "relative aspect-video shrink-0 overflow-hidden rounded-md bg-muted transition-all duration-500 ease-in-out motion-reduce:transition-none",
            expanded ? "w-full sm:w-[42%]" : "w-28 sm:w-40 lg:w-44"
          )}
        >
          {playing && embedUrl ? (
            <iframe
              src={embedUrl}
              title={talk.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            ></iframe>
          ) : youtubeId ? (
            <>
              <img
                src={thumbSrc}
                alt=""
                loading="lazy"
                onError={() =>
                  setThumbSrc(`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`)
                }
                className="h-full w-full object-cover"
              />
              {expanded && (
                <button
                  type="button"
                  aria-label={`${t('playVideo')}: ${talk.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlaying(true);
                  }}
                  className="group absolute inset-0 flex items-center justify-center bg-black/30 transition-colors hover:bg-black/40"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
                    <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
                  </span>
                </button>
              )}
            </>
          ) : talk.imageUrl ? (
            <img
              src={talk.imageUrl}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center px-2 text-center text-sm text-muted-foreground">
              {talk.event}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col lg:flex-row lg:gap-8">
          {/* Centre: title and description */}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {talk.event}
              <span className="lg:hidden"> | {formattedDate}</span>
            </p>
            <h3
              className={cn(
                "mt-1 font-semibold leading-snug text-primary transition-all duration-500 motion-reduce:transition-none",
                expanded ? "text-2xl" : "text-base sm:text-lg"
              )}
            >
              <Link to={`/talks/${talk.id}`} className="hover:underline">
                {talk.title}
              </Link>
            </h3>
            <div
              className={cn(
                "grid transition-all duration-500 ease-in-out motion-reduce:transition-none",
                expanded
                  ? "mt-3 grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="text-foreground">{description}</p>
                {/* Tags/actions live in the right column on large screens */}
                <div className="mt-4 flex flex-col gap-4 lg:hidden">
                  {tagsAndActions}
                </div>
              </div>
            </div>
          </div>

          {/* Right: date, and tags/actions when expanded */}
          <div className="hidden w-48 shrink-0 flex-col lg:flex">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm text-muted-foreground">{formattedDate}</p>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-500 motion-reduce:transition-none",
                  expanded && "rotate-180"
                )}
              />
            </div>
            <div
              className={cn(
                "grid transition-all duration-500 ease-in-out motion-reduce:transition-none",
                expanded
                  ? "grid-rows-[1fr] opacity-100"
                  : "pointer-events-none grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="flex flex-col gap-4 overflow-hidden pt-4">
                {tagsAndActions}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

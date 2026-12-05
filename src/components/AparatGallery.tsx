"use client";

import { useSiteLanguage } from "@/lib/site-language";

import { useState } from "react";
import workshop from "@/assets/videos/klnv9i0.webp";
import exhibition from "@/assets/videos/nvag5g5.webp";
import agriculture from "@/assets/videos/sck4n25.webp";
import pharmaceutical from "@/assets/videos/upek84c.webp";
import { faDigits } from "@/lib/format";
import { Icon } from "./ui";

const channel = "https://www.aparat.com/abnoos_palayesh";

// Video IDs and covers are from the Abnoos Palayesh channel.
const videos = [
  { id: "nvag5g5", title: "آبنوس پالایش در نمایشگاه تصفیه آب", topic: "نمایشگاه", seconds: 87, cover: exhibition },
  { id: "klnv9i0", title: "طراحی و ساخت دستگاه‌های تصفیه آب صنعتی", topic: "کارگاه ساخت", seconds: 300, cover: workshop },
  { id: "sck4n25", title: "دستگاه آب‌شیرین‌کن کشاورزی", topic: "کشاورزی", seconds: 23, cover: agriculture },
  { id: "upek84c", title: "دستگاه تصفیه آب صنایع دارویی", topic: "صنایع دارویی", seconds: 89, cover: pharmaceutical },
];

function coverSrc(cover: string | { src: string }) {
  return typeof cover === "string" ? cover : cover.src;
}

function duration(seconds: number) {
  return faDigits(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`);
}

export function AparatGallery() {
  const { t } = useSiteLanguage();
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const current = videos[selected];
  const watchUrl = `https://www.aparat.com/v/${current.id}`;

  return (
    <section className="section video-gallery" id="videos" aria-labelledby="video-gallery-title">
      <div className="container">
        <div className="video-gallery__head">
          <div>
            <span className="video-gallery__eyebrow">{t("آبنوس پالایش در آپارات")}</span>
            <h2 className="h-1" id="video-gallery-title">{t("ساخت و کاربرد دستگاه‌های تصفیه آب")}</h2>
          </div>
          <a className="video-gallery__channel" href={channel} target="_blank" rel="noopener noreferrer">{t("کانال آبنوس در آپارات") + " "}<Icon name="arrow" size={16} aria-hidden="true" />
          </a>
        </div>

        <div className="video-gallery__layout">
          <div className="video-gallery__featured" id="abnoos-video-featured">
            <div className="video-gallery__stage">
              {playing ? (
                <iframe
                  src={`https://www.aparat.com/video/video/embed/videohash/${current.id}/vt/frame?autoplay=true&recom=self`}
                  title={t(current.title)}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button type="button" className="video-gallery__play" onClick={() => setPlaying(true)} aria-label={t("پخش ویدیو: {{0}}", t(current.title))}>
                  <img src={coverSrc(current.cover)} alt="" width={832} height={468} loading="lazy" decoding="async" />
                  <span className="video-gallery__play-icon" aria-hidden="true" />
                  <span className="video-gallery__duration num" dir="ltr">{duration(current.seconds)}</span>
                </button>
              )}
            </div>
            <div className="video-gallery__caption">
              <div aria-live="polite">
                <span className="video-gallery__topic">{t(current.topic)}</span>
                <h3 className="h-3">{t(current.title)}</h3>
              </div>
              <div className="video-gallery__links">
                {playing && <button type="button" onClick={() => setPlaying(false)}>{t("بستن پخش‌کننده")}</button>}
                <a href={watchUrl} target="_blank" rel="noopener noreferrer">{t("مشاهده در آپارات")}</a>
              </div>
            </div>
          </div>

          <ul className="video-gallery__playlist" aria-label={t("انتخاب ویدیو")}>
            {videos.map((video, index) => (
              <li key={video.id}>
                <button
                  type="button"
                  aria-pressed={selected === index}
                  aria-controls="abnoos-video-featured"
                  onClick={() => {
                    if (index === selected) return;
                    setPlaying(false);
                    setSelected(index);
                  }}
                >
                  <img src={coverSrc(video.cover)} alt="" width={112} height={63} loading="lazy" decoding="async" />
                  <span className="video-gallery__item-text">
                    <span className="video-gallery__topic">{t(video.topic)}</span>
                    <strong>{t(video.title)}</strong>
                  </span>
                  <span className="video-gallery__item-time num" dir="ltr">{duration(video.seconds)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

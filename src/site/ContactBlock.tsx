"use client";
import { company } from "@/content/site";
import { useSiteUI } from "@/components/overlays";
import { Icon, Ph } from "@/components/ui";

export function ContactBlock({ title = "درباره پروژه خود با ما گفتگو کنید", tone = "deep" }: { title?: string; tone?: "deep" | "plain" }) {
  const { openInquiry } = useSiteUI();
  const c = company.contact;
  return (
    <section className={`section contact contact--${tone} ${tone === "deep" ? "on-deep" : ""}`} id="contact" aria-labelledby="contact-t">
      <div className="container contact__grid">
        <div className="stack" style={{ gap: "var(--s-4)" }}>
          <span className="eyebrow">
            تماس و مشاوره <span className="latin">Contact</span>
          </span>
          <h2 id="contact-t" className="h-1">{title}</h2>
          <p className="contact__lead">
            آنالیز آب، ظرفیت مورد نیاز و نوع مصرف را بفرستید تا کارشناسان آبنوس پیکربندی مناسب را پیشنهاد کنند.
          </p>
          <div className="row">
            <button className="btn btn--accent" onClick={() => openInquiry({ kind: "consult" })}>
              درخواست مشاوره
            </button>
            <button className="btn btn--outline" onClick={() => openInquiry({ kind: "quote" })}>
              استعلام قیمت
            </button>
          </div>
        </div>
        <ul className="contact__list">
          <li><Icon name="phone" /><span><small>تلفن</small><Ph>{c.phone}</Ph></span></li>
          <li><Icon name="mail" /><span><small>ایمیل</small><Ph>{c.email}</Ph></span></li>
          <li><Icon name="pin" /><span><small>نشانی</small><Ph>{c.address}</Ph></span></li>
          <li><Icon name="clock" /><span><small>ساعات کاری</small><Ph>{c.hours}</Ph></span></li>
        </ul>
      </div>
    </section>
  );
}

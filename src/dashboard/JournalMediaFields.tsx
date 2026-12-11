"use client";

import { useRef, useState } from "react";
import { journalHeadings } from "@/site/journalSections";

export function JournalMediaFields({ initialBody, images }: {
  initialBody: string;
  images: { src: string; alt: string; section: number }[];
}) {
  const [body, setBody] = useState(initialBody);
  const [sectionTitle, setSectionTitle] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const bodyInput = useRef<HTMLTextAreaElement>(null);
  const headings = journalHeadings(body);
  const originalHeadings = journalHeadings(initialBody);
  function location(name: string, initial = "") {
    return <label>جای تصویر<select name={name} defaultValue={initial}>
      <option value="">انتهای مقاله</option>
      {initial && !headings.includes(initial) && <option value={initial}>بخش قبلی دیگر وجود ندارد · انتقال به انتها</option>}
      {Array.from(new Set(headings)).map((heading) => <option key={heading} value={heading}>{heading}</option>)}
    </select></label>;
  }
  return <>
    <label>متن مطلب<textarea ref={bodyInput} name="body" value={body} onChange={(event) => setBody(event.target.value)} rows={7} maxLength={20000} /></label>
    <div className="journal-section-tool">
      <label>عنوان بخش جدید<input value={sectionTitle} onChange={(event) => setSectionTitle(event.target.value)} maxLength={110} onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} /></label>
      <button type="button" className="admin-primary" disabled={!sectionTitle.trim() || body.length + sectionTitle.length + 6 > 20000} onClick={() => {
        const next = [body.trimEnd(), "## " + sectionTitle.trim()].filter(Boolean).join("\n\n") + "\n";
        setBody(next);
        setSectionTitle("");
        requestAnimationFrame(() => {
          bodyInput.current?.focus();
          bodyInput.current?.setSelectionRange(next.length, next.length);
        });
      }}>افزودن بخش در انتهای متن</button>
    </div>
    <fieldset className="seo-product-section"><legend>تصاویر داخل متن</legend>
      <small>عنوان بخش‌های متن بلافاصله در فهرست جای تصویر ظاهر می‌شود.</small>
      {!!headings.length && <p className="journal-section-tool__detected"><strong>بخش‌های متن</strong> {headings.join(" · ")}</p>}
      <label>افزودن تصاویر<input name="gallery" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => setFiles(Array.from(event.target.files ?? []))} /><small>حداکثر ۶ تصویر در هر ذخیره، هر تصویر تا ۷۵۰ کیلوبایت.</small></label>
      <div className="editorial-media">
        {images.map(({ src, alt, section }, index) => <div key={src + index}>
          <img src={src} alt={alt} />
          {location("existingSection-" + index, originalHeadings[section - 1])}
          <label>متن جایگزین<input name={"existingAlt-" + index} defaultValue={alt} maxLength={180} /></label>
          <label className="editorial-media__remove"><input type="checkbox" name={"removeGallery-" + index} /> برداشتن از مقاله</label>
        </div>)}
        {files.slice(0, 6).map((file, index) => <div key={file.name + index}>
          <strong>{file.name}</strong>
          {location("newSection-" + index)}
          <label>متن جایگزین<input name={"newAlt-" + index} maxLength={180} /></label>
        </div>)}
      </div>
    </fieldset>
  </>;
}

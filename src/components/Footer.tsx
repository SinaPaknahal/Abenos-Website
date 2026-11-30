import { company, nav } from "@/content/site";
import { categories } from "@/content/products";
import { NavLink } from "@/lib/nav";
import { Logo, Ph } from "./ui";

export function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="stack" style={{ maxWidth: 380 }}>
            <Logo />
            <p style={{ color: "var(--c-deep-muted)", fontSize: "var(--fs-sm)" }}>{company.intro}</p>
          </div>
          <div>
            <h4>صفحات</h4>
            <ul>
              {nav.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to}>{n.label}</NavLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>محصولات</h4>
            <ul>
              {categories.map((c) => (
                <li key={c.id}>
                  <NavLink to={`/products?cat=${c.id}`}>{c.name}</NavLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>ارتباط</h4>
            <ul>
              <li><Ph>{company.contact.phone}</Ph></li>
              <li><Ph>{company.contact.email}</Ph></li>
              <li><Ph>{company.contact.address}</Ph></li>
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <span>© آبنوس. تمامی حقوق محفوظ است.</span>
          <span>نسخه پیش‌نمایش طراحی برای انتخاب قالب؛ متن‌های خط‌چین پس از دریافت اطلاعات رسمی شرکت تکمیل می‌شوند.</span>
        </div>
      </div>
    </footer>
  );
}

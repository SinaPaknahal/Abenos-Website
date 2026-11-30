import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container section">
      <h1 className="h-1">صفحه پیدا نشد</h1>
      <p className="lead">ممکن است نشانی تغییر کرده باشد.</p>
      <Link href="/" className="btn btn--primary" style={{ marginTop: 24 }}>
        بازگشت به خانه
      </Link>
    </div>
  );
}

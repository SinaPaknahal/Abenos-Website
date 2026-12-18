import "./loading.css";

export default function Loading() {
  return (
    <div className="abnoos-loader" role="status">
      <div className="abnoos-loader__water" aria-hidden="true">
        <i /><i /><i />
        <img src="/palayesh-mark.webp" alt="" width={45} height={60} />
      </div>
      <strong>آبنوس پالایش</strong>
      <span>در حال بارگذاری…</span>
    </div>
  );
}

import { Icon } from "@/components/ui";
import { faDigits } from "@/lib/format";
import { readStoreSettings } from "@/site/storeControl.server";
import { isOfficialHoliday, localTehranTime, salesOpen, upcomingOfficialHolidays } from "@/site/storeControl";
import { saveStoreSettings } from "./storeActions";
import { PersianTimePicker } from "./PersianTimePicker";
import { PersianHolidayPicker } from "./PersianHolidayPicker";

const days = [["Sat", "شنبه"], ["Sun", "یکشنبه"], ["Mon", "دوشنبه"], ["Tue", "سه‌شنبه"], ["Wed", "چهارشنبه"], ["Thu", "پنجشنبه"], ["Fri", "جمعه"]];
const holidayDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  dateStyle: "long", timeZone: "Asia/Tehran",
});

export async function StoreControl() {
  const settings = await readStoreSettings();
  const now = new Date();
  const local = localTehranTime(now);
  const open = salesOpen(settings, now);
  const confirmed = settings.confirmedDate === local.date;
  const officialToday = isOfficialHoliday(local.date);
  const upcoming = upcomingOfficialHolidays(local.date);

  return <form className="admin-editor admin-control" action={saveStoreSettings}>
    <header className="store-control-status">
      <div className="store-control-heading">
        <span className="store-control-icon"><Icon name="cart" aria-hidden="true" /></span>
        <div><h2>وضعیت فعلی فروش آنلاین</h2><p>{settings.suspended ? "توقف دستی فروش" : settings.forceOpen ? "فروش دستی باز است" : local.weekday === "Fri" ? "جمعه، تعطیلی ثابت فروشگاه" : officialToday ? "امروز تعطیل رسمی است" : settings.scheduled ? "طبق برنامهٔ کاری · به وقت تهران" : "برنامهٔ زمانی غیرفعال است"}</p></div>
      </div>
      <span className="store-control-badge" data-open={open}>{open ? "فروش باز است" : "فروش متوقف است"}</span>
    </header>
    <div className="store-control-layout">
      <fieldset id="sales-schedule" className="store-control-panel">
        <legend><Icon name="clock" aria-hidden="true" /> ساعات و روزهای کاری</legend>
        <label className="store-control-option">
          <span><strong>فروش طبق برنامه</strong><small>خرید و نمایش قیمت به روزها و ساعات انتخاب‌شده محدود می‌شوند.</small></span>
          <input name="scheduled" type="checkbox" defaultChecked={settings.scheduled} />
        </label>
        <div className="admin-fields store-control-times">
          <PersianTimePicker key={settings.opens} name="opens" label="آغاز فروش" value={settings.opens} />
          <PersianTimePicker key={settings.closes} name="closes" label="پایان فروش" value={settings.closes} />
        </div>
        <div className="store-control-week" role="group" aria-labelledby="store-control-week-label">
          <p id="store-control-week-label">روزهای کاری</p>
          <div className="admin-control-days">{days.map(([value, name]) =>
            <label key={value} className="store-control-day"><input name="days" type="checkbox" value={value} disabled={value === "Fri"} defaultChecked={value !== "Fri" && settings.days.includes(value)} />{value === "Fri" ? "جمعه (تعطیل)" : name}</label>
          )}</div>
        </div>
        <details className="store-official-holidays">
          <summary>تعطیلی‌های رسمی ایران <small>اعمال خودکار · ۱۴۰۵ و ۱۴۰۶</small></summary>
          {upcoming.length ? <ul>
            {upcoming.map((date) => <li key={date}><time dateTime={date}>{holidayDate.format(new Date(date))}</time></li>)}
          </ul> : <p>تقویم تعطیلی‌های رسمی سال بعد هنوز به سامانه اضافه نشده است.</p>}
        </details>
        <PersianHolidayPicker key={settings.holidays.join("\n")} initialDates={settings.holidays} />
      </fieldset>
      <fieldset id="sales-operation" className="store-control-panel">
        <legend><Icon name="shield" aria-hidden="true" /> کنترل فروش</legend>
        <div className="store-control-modes" role="group" aria-labelledby="sales-mode-title">
          <strong id="sales-mode-title">حالت فروش</strong>
          <div className="store-control-mode-list">
            <label className="store-control-option">
              <span><strong>طبق برنامه</strong><small>فروش تابع ساعت کاری، تعطیلی‌ها و تنظیمات تأیید قیمت است.</small></span>
              <input name="salesMode" type="radio" value="auto" defaultChecked={!settings.suspended && !settings.forceOpen} />
            </label>
            <label className="store-control-option">
              <span><strong>باز کردن دستی</strong><small>تا تغییر این حالت، محدودیت‌های برنامه و تأیید قیمت اعمال نمی‌شوند.</small></span>
              <input name="salesMode" type="radio" value="open" defaultChecked={!settings.suspended && !!settings.forceOpen} />
            </label>
            <label className="store-control-option">
              <span><strong>توقف دستی</strong><small>خرید آنلاین تا تغییر این حالت متوقف می‌شود.</small></span>
              <input name="salesMode" type="radio" value="closed" defaultChecked={settings.suspended} />
            </label>
          </div>
        </div>
        <label className="store-control-option">
          <span><strong>تأیید روزانهٔ قیمت‌ها</strong><small>آغاز فروش به تأیید قیمت‌های همان روز وابسته می‌شود.</small></span>
          <input name="requireConfirmation" type="checkbox" defaultChecked={settings.requireConfirmation} />
        </label>
        <div className="store-control-confirmation" data-confirmed={confirmed}>
          <Icon name={confirmed ? "check" : "clock"} aria-hidden="true" />
          <span>{confirmed ? "قیمت‌های امروز تأیید شده‌اند." : "قیمت‌های امروز هنوز تأیید نشده‌اند."}</span>
        </div>
      </fieldset>
    </div>
    <footer className="store-control-footer">
      <span>زمان بررسی وضعیت <bdi>{faDigits(local.time)}</bdi> به وقت تهران</span>
      <div className="store-control-actions">
        <button className="admin-primary">ذخیرهٔ تنظیمات</button>
        <button className="new-product-secondary" name="operation" value="confirm">ذخیره و تأیید قیمت‌های امروز</button>
      </div>
    </footer>
  </form>;
}

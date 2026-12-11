self.addEventListener("push", (event) => {
  const { id, test } = event.data?.json() ?? {};
  const url = new URL("/admin/?view=chat", self.location.origin);
  if (id) url.searchParams.set("chat", id);
  event.waitUntil(self.registration.showNotification(test ? "آزمون اعلان آبنوس" : "گفت‌وگوی جدید آبنوس", {
    body: test ? "اعلان پشتیبانی به این دستگاه رسید." : "یک بازدیدکننده منتظر پاسخ پشتیبان است.",
    icon: "/support-icon.svg",
    tag: test ? "abnoos-chat-test" : "abnoos-chat-" + id,
    data: { url: url.href },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const url = event.notification.data.url;
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existing = windows.find((client) => new URL(client.url).pathname.startsWith("/admin/"));
    if (existing) {
      const navigated = await existing.navigate(url).catch(() => null);
      if (navigated) {
        await navigated.focus();
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});

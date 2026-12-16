self.addEventListener('push', event => {
  let count;
  try { count = event.data?.json()?.count; } catch {}
  if (!Number.isSafeInteger(count) || count < 1) count = 1;
  const badge = self.navigator.setAppBadge?.(count);
  event.waitUntil(Promise.all([
    Promise.resolve(badge).catch(() => {}),
    self.registration.showNotification('신규 광고 DB 접수', {
      body: '통화 대기 중인 신규 DB '+count+'건이 있습니다.',
      tag: 'chart-sales-new-leads',
      icon: '/sales-icon-192.png',
    }),
  ]));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const app = windows.find(client=>new URL(client.url).origin===self.location.origin);
    if (app) {
      app.postMessage({type:'open-new-leads'});
      await app.focus();
    } else {
      await self.clients.openWindow('/?view=today');
    }
  })());
});

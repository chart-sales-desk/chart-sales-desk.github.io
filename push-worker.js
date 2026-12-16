const validLeadId = value => typeof value==='string' &&
  /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  let payload;
  try { payload = event.data?.json(); } catch {}
  const count = Number.isSafeInteger(payload?.count) && payload.count>0 ? payload.count : 1;
  const leadId = validLeadId(payload?.leadId) ? payload.leadId : '';
  const badge = self.navigator.setAppBadge?.(count);
  event.waitUntil(Promise.all([
    Promise.resolve(badge).catch(() => {}),
    self.registration.showNotification('신규 광고 DB 접수', {
      body: '통화 대기 중인 신규 DB '+count+'건이 있습니다.',
      tag: leadId ? 'chart-sales-lead-'+leadId : 'chart-sales-new-leads',
      icon: '/sales-icon-192.png',
      data: {leadId},
    }),
  ]));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const leadId = event.notification.data?.leadId;
  const valid = validLeadId(leadId);
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const app = windows.find(client=>new URL(client.url).origin===self.location.origin);
    if (app) {
      app.postMessage(valid ? {type:'open-notification-lead',leadId} : {type:'open-new-leads'});
      await app.focus();
    } else {
      await self.clients.openWindow(valid ? '/?lead='+encodeURIComponent(leadId) : '/?view=today');
    }
  })());
});

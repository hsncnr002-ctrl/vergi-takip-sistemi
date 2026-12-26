importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');
firebase.initializeApp({
 apiKey:'AIzaSyDe928lCA9LR2TMoABkRg-9ygTfkIwKSEU',
 authDomain:'vergi-takip-sistemi.firebaseapp.com',
 projectId:'vergi-takip-sistemi',
 storageBucket:'vergi-takip-sistemi.firebasestorage.app',
 messagingSenderId:'267745578119',
 appId:'1:267745578119:web:ee0dc78c4252671d567c22'
});
const messaging=firebase.messaging();
messaging.onBackgroundMessage(payload=>{
 const title=payload.notification?.title||payload.data?.title||'Vergi Takip Sistemi';
 const options={body:payload.notification?.body||payload.data?.body||'Yeni bildiriminiz var.',icon:'/icon.svg',data:{url:payload.data?.url||'/'},tag:'vergi-takip-notification'};
 self.registration.showNotification(title,options);
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  for(const client of list){if('focus' in client)return client.focus();}
  return clients.openWindow(event.notification.data?.url||'/');
 }));
});

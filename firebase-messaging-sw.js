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
 const options={body:payload.notification?.body||payload.data?.body||'',icon:'/icon.svg',data:{url:payload.data?.url||'/'}};
 self.registration.showNotification(title,options);
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(clients.openWindow(event.notification.data?.url||'/'));
});

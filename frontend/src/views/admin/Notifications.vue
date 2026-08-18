<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading"><h1 class="page-title">Notifications</h1><p class="page-subtitle">Your alerts and system messages.</p></div>
      <div class="page-actions"><button class="btn btn-outline"><i class="bi bi-check2-all"></i> Mark all read</button></div>
    </div>
    <div class="card">
      <div class="list">
        <div class="notif" v-for="n in notifications" :key="n.id" :class="{ unread: !n.read }">
          <div class="notif-icon" :class="n.type"><i :class="n.icon"></i></div>
          <div class="notif-body">
            <div class="notif-title">{{ n.title }}</div>
            <div class="notif-text">{{ n.text }}</div>
            <div class="notif-time"><i class="bi bi-clock"></i> {{ n.time }}</div>
          </div>
          <span v-if="!n.read" class="dot"></span>
        </div>
      </div>
      <div v-if="notifications.length === 0" class="empty-state"><i class="bi bi-bell"></i><h4>No notifications</h4></div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const notifications = ref([
  { id:1, type:'appointment', icon:'bi bi-calendar-check', title:'New appointment booked', text:'Sarah Johnson scheduled with Dr. John Doe at 09:30.', time:'10 min ago', read:false },
  { id:2, type:'lab', icon:'bi bi-flask', title:'Lab results ready', text:'CBC results for Emily Davis are available.', time:'1 hour ago', read:false },
  { id:3, type:'billing', icon:'bi bi-receipt', title:'Payment received', text:'Invoice #INV-1042 paid via Card ($320).', time:'2 hours ago', read:true },
  { id:4, type:'system', icon:'bi bi-gear', title:'System maintenance', text:'Scheduled downtime on Sunday 02:00–03:00 UTC.', time:'5 hours ago', read:true },
  { id:5, type:'message', icon:'bi bi-envelope', title:'New message', text:'Dr. Maria Garcia sent you a message.', time:'Yesterday', read:true },
])
</script>
<style scoped>
.list { display:flex; flex-direction:column; }
.notif { display:flex; align-items:flex-start; gap:1rem; padding:1rem 1.5rem; border-bottom:1px solid var(--border); position:relative; transition:background var(--transition); }
.notif:hover { background:var(--surface-2); }
.notif.unread { background:var(--primary-soft); }
.notif-icon { width:42px; height:42px; min-width:42px; border-radius:12px; display:flex; align-items:center; justify-content:center; color:#fff; font-size:1.2rem; }
.notif-icon.appointment { background:var(--primary); }
.notif-icon.lab { background:var(--purple); }
.notif-icon.billing { background:var(--success); }
.notif-icon.system { background:var(--gray-500); }
.notif-icon.message { background:var(--info); }
.notif-body { flex:1; min-width:0; }
.notif-title { font-weight:600; color:var(--text-strong); }
.notif-text { font-size:0.85rem; color:var(--text-muted); }
.notif-time { font-size:0.75rem; color:var(--gray-400); margin-top:0.25rem; }
.dot { width:10px; height:10px; border-radius:50%; background:var(--primary); position:absolute; top:1.2rem; right:1.2rem; }
</style>

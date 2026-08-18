<template>
  <div class="page">
    <div class="split-2">
      <!-- Profile card -->
      <div class="card card-pad">
        <div class="profile-head">
          <div class="avatar lg ring">JD</div>
          <div class="text-center" style="margin-top:1rem">
            <div class="strong" style="font-size:1.3rem">Dr. John Doe</div>
            <div class="muted">Administrator</div>
            <div class="mt-3"><span class="badge badge-success"><i class="bi bi-patch-check"></i> Verified</span></div>
          </div>
        </div>
        <hr class="divider" />
        <div class="info-row"><i class="bi bi-envelope"></i><span>john.doe@smarthospital.com</span></div>
        <div class="info-row"><i class="bi bi-telephone"></i><span>+1 555 0000</span></div>
        <div class="info-row"><i class="bi bi-geo-alt"></i><span>Medical City, Ward A</span></div>
        <div class="info-row"><i class="bi bi-calendar"></i><span>Joined Jan 2024</span></div>
        <hr class="divider" />
        <button class="btn btn-primary btn-block"><i class="bi bi-pencil-square"></i> Edit Profile</button>
      </div>

      <!-- Tabs / details -->
      <div class="card card-pad">
        <div class="tabs" style="margin-bottom:1.25rem">
          <button class="tab active"><i class="bi bi-person"></i> About</button>
          <button class="tab"><i class="bi bi-shield-lock"></i> Security</button>
          <button class="tab"><i class="bi bi-activity"></i> Activity</button>
        </div>
        <div class="form-group">
          <label class="form-label">Full Name</label>
          <input class="form-control" value="Dr. John Doe" />
        </div>
        <div class="form-group">
          <label class="form-label">Specialization</label>
          <input class="form-control" value="Hospital Administration" />
        </div>
        <div class="form-group">
          <label class="form-label">Bio</label>
          <textarea class="form-control" rows="3">Administrator overseeing daily operations, staff coordination and system configuration for Smart Hospital.</textarea>
        </div>
        <label class="toggle-row" style="border:none;padding-top:0">
          <div><div class="strong">Email Notifications</div><div class="muted" style="font-size:0.8rem">Receive account alerts via email</div></div>
          <label class="switch"><input type="checkbox" checked /><span class="slider"></span></label>
        </label>
        <button class="btn btn-outline btn-block mt-3"><i class="bi bi-check2"></i> Save Changes</button>
      </div>
    </div>
  </div>
</template>
<script setup></script>
<style scoped>
.profile-head { display:flex; flex-direction:column; align-items:center; }
.info-row { display:flex; align-items:center; gap:0.75rem; padding:0.5rem 0; color:var(--text-muted); font-size:0.88rem; }
.info-row i { color:var(--primary); font-size:1.05rem; }
.text-center { text-align:center; }
</style>

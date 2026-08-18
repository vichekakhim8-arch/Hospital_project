<template>
  <div class="page-dashboard">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">Dashboard</h1>
      <p class="page-subtitle">Welcome back, Admin! Here's your hospital overview.</p>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card" v-for="stat in stats" :key="stat.label">
        <div class="stat-icon" :style="{ background: stat.color }">
          <i :class="stat.icon"></i>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-label">{{ stat.label }}</span>
          <span class="stat-change" :class="stat.change > 0 ? 'positive' : 'negative'">
            <i :class="stat.change > 0 ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i>
            {{ Math.abs(stat.change) }}%
          </span>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="charts-row">
      <div class="chart-card">
        <div class="chart-header">
          <h3>Appointments Overview</h3>
          <span class="chart-period">This Week</span>
        </div>
        <div class="chart-placeholder">
          <div class="bar-chart">
            <div v-for="(day, index) in weekDays" :key="index" class="bar-wrapper">
              <div class="bar" :style="{ height: day.value + '%' }"></div>
              <span class="bar-label">{{ day.label }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="chart-card">
        <div class="chart-header">
          <h3>Department Workload</h3>
          <span class="chart-period">Today</span>
        </div>
        <div class="chart-placeholder">
          <div class="department-list">
            <div v-for="dept in departments" :key="dept.name" class="department-item">
              <span class="dept-name">{{ dept.name }}</span>
              <div class="dept-bar-track">
                <div class="dept-bar" :style="{ width: dept.load + '%', background: dept.color }"></div>
              </div>
              <span class="dept-value">{{ dept.load }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Activity Table -->
    <div class="table-card">
      <div class="table-header">
        <h3>Recent Activity</h3>
        <a href="#" class="view-all">View All</a>
      </div>
      <div class="table-responsive">
        <table class="activity-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Activity</th>
              <th>Department</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="activity in recentActivities" :key="activity.id">
              <td><span class="patient-name">{{ activity.patient }}</span></td>
              <td>{{ activity.activity }}</td>
              <td>{{ activity.department }}</td>
              <td>{{ activity.time }}</td>
              <td>
                <span class="status-badge" :class="activity.statusClass">
                  {{ activity.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Dashboard',
  data() {
    return {
      stats: [
        { label: 'Total Patients', value: '1,284', icon: 'bi bi-people-fill', color: '#2a7de1', change: 12 },
        { label: 'Today\'s Appointments', value: '18', icon: 'bi bi-calendar-check', color: '#10b981', change: 8 },
        { label: 'Doctors Active', value: '42', icon: 'bi bi-person-badge', color: '#8b5cf6', change: -3 },
        { label: 'Revenue', value: '$24,850', icon: 'bi bi-currency-dollar', color: '#f59e0b', change: 15 },
      ],
      weekDays: [
        { label: 'Mon', value: 65 },
        { label: 'Tue', value: 78 },
        { label: 'Wed', value: 55 },
        { label: 'Thu', value: 90 },
        { label: 'Fri', value: 70 },
        { label: 'Sat', value: 40 },
        { label: 'Sun', value: 30 },
      ],
      departments: [
        { name: 'Cardiology', load: 85, color: '#2a7de1' },
        { name: 'Neurology', load: 70, color: '#8b5cf6' },
        { name: 'Orthopedics', load: 60, color: '#10b981' },
        { name: 'Pediatrics', load: 45, color: '#f59e0b' },
        { name: 'Radiology', load: 55, color: '#ef4444' },
      ],
      recentActivities: [
        { id: 1, patient: 'Sarah Johnson', activity: 'Check-up completed', department: 'Cardiology', time: '10 min ago', status: 'Completed', statusClass: 'completed' },
        { id: 2, patient: 'Michael Chen', activity: 'Admitted to ward', department: 'Neurology', time: '25 min ago', status: 'Admitted', statusClass: 'admitted' },
        { id: 3, patient: 'Emily Davis', activity: 'Lab results ready', department: 'Laboratory', time: '1 hour ago', status: 'Pending', statusClass: 'pending' },
        { id: 4, patient: 'Robert Wilson', activity: 'Prescription refilled', department: 'Pharmacy', time: '2 hours ago', status: 'Completed', statusClass: 'completed' },
        { id: 5, patient: 'Amanda Lee', activity: 'Scheduled for surgery', department: 'Orthopedics', time: '3 hours ago', status: 'Scheduled', statusClass: 'scheduled' },
      ],
    }
  }
}
</script>

<style scoped>
.page-dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 0.25rem;
}

.page-subtitle {
  color: var(--gray-500);
  font-size: 0.95rem;
  margin: 0;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: #ffffff;
  border-radius: var(--radius);
  padding: 1.25rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--gray-200);
  transition: all var(--transition);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-card);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.3rem;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
  min-width: 0;
}

.stat-value {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--gray-900);
  line-height: 1.2;
}

.stat-label {
  display: block;
  font-size: 0.8rem;
  color: var(--gray-500);
  font-weight: 500;
}

.stat-change {
  font-size: 0.7rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  padding: 0.1rem 0.4rem;
  border-radius: 50px;
  margin-top: 0.15rem;
}

.stat-change.positive {
  color: #10b981;
  background: #ecfdf5;
}

.stat-change.negative {
  color: #ef4444;
  background: #fef2f2;
}

/* Charts Row */
.charts-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.chart-card {
  background: #ffffff;
  border-radius: var(--radius);
  padding: 1.25rem 1.5rem;
  border: 1px solid var(--gray-200);
  box-shadow: var(--shadow-sm);
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}

.chart-header h3 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--gray-800);
  margin: 0;
}

.chart-period {
  font-size: 0.7rem;
  color: var(--gray-400);
  font-weight: 500;
  background: var(--gray-100);
  padding: 0.15rem 0.6rem;
  border-radius: 50px;
}

.chart-placeholder {
  min-height: 150px;
}

/* Bar Chart */
.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 140px;
  gap: 0.5rem;
  padding: 0 0.25rem;
}

.bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  flex: 1;
}

.bar {
  width: 32px;
  border-radius: 4px 4px 0 0;
  background: var(--primary);
  min-height: 4px;
  transition: height 0.5s ease;
}

.bar-label {
  font-size: 0.65rem;
  color: var(--gray-400);
  font-weight: 500;
}

/* Department List */
.department-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.department-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.dept-name {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--gray-600);
  min-width: 90px;
}

.dept-bar-track {
  flex: 1;
  height: 6px;
  background: var(--gray-200);
  border-radius: 10px;
  overflow: hidden;
}

.dept-bar {
  height: 100%;
  border-radius: 10px;
  transition: width 0.6s ease;
}

.dept-value {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gray-600);
  min-width: 36px;
  text-align: right;
}

/* Table Card */
.table-card {
  background: #ffffff;
  border-radius: var(--radius);
  border: 1px solid var(--gray-200);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--gray-200);
}

.table-header h3 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--gray-800);
  margin: 0;
}

.view-all {
  font-size: 0.8rem;
  color: var(--primary);
  text-decoration: none;
  font-weight: 500;
  transition: color var(--transition);
}

.view-all:hover {
  color: var(--primary-dark);
  text-decoration: underline;
}

.activity-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.activity-table thead th {
  padding: 0.75rem 1.5rem;
  text-align: left;
  font-weight: 600;
  color: var(--gray-500);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid var(--gray-100);
  background: var(--gray-50);
}

.activity-table tbody td {
  padding: 0.75rem 1.5rem;
  border-bottom: 1px solid var(--gray-100);
  color: var(--gray-700);
}

.activity-table tbody tr:hover {
  background: var(--gray-50);
}

.patient-name {
  font-weight: 500;
  color: var(--gray-900);
}

.status-badge {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.2rem 0.6rem;
  border-radius: 50px;
  display: inline-block;
}

.status-badge.completed {
  background: #ecfdf5;
  color: #065f46;
}

.status-badge.admitted {
  background: #dbeafe;
  color: #1e40af;
}

.status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.scheduled {
  background: #e0e7ff;
  color: #3730a3;
}

/* Responsive */
@media (max-width: 991.98px) {
  .charts-row {
    grid-template-columns: 1fr;
  }
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 575.98px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .activity-table thead {
    display: none;
  }
  .activity-table tbody td {
    display: flex;
    justify-content: space-between;
    padding: 0.5rem 1rem;
    border-bottom: 1px solid var(--gray-100);
  }
  .activity-table tbody td:before {
    content: attr(data-label);
    font-weight: 600;
    color: var(--gray-500);
  }
}

/* Dark Mode */
@media (prefers-color-scheme: dark) {
  .stat-card, .chart-card, .table-card {
    background: #1e293b;
    border-color: #334155;
  }
  .page-title {
    color: #f1f5f9;
  }
  .page-subtitle {
    color: #94a3b8;
  }
  .stat-value {
    color: #f1f5f9;
  }
  .stat-change.positive {
    background: #1a2a22;
    color: #6ee7b7;
  }
  .stat-change.negative {
    background: #2a1a1a;
    color: #fca5a5;
  }
  .chart-header h3 {
    color: #f1f5f9;
  }
  .chart-period {
    background: #334155;
    color: #94a3b8;
  }
  .dept-name {
    color: #94a3b8;
  }
  .dept-value {
    color: #94a3b8;
  }
  .table-header h3 {
    color: #f1f5f9;
  }
  .activity-table thead th {
    background: #0f172a;
    color: #94a3b8;
  }
  .activity-table tbody td {
    color: #e2e8f0;
    border-bottom-color: #334155;
  }
  .activity-table tbody tr:hover {
    background: #334155;
  }
  .patient-name {
    color: #f1f5f9;
  }
  .bar {
    background: #60a5fa;
  }
  .dept-bar-track {
    background: #334155;
  }
}
</style>
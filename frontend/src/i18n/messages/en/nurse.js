export default {
  nurse: {
    placeholder: {
      toast: {
        availableSoon: '{title} module will be available here soon',
      },
      empty: {
        beingPrepared: '{title} module is being prepared',
        defaultMessage: 'This section will be populated once the module is connected to the system.',
      },
    },
    patients: {
      title: 'Patients',
      subtitle: 'Patients assigned to your ward.',
      action: 'Add Patient',
      message: 'Patients under your care will appear here.',
    },
    vitalSigns: {
      title: 'Vital Signs',
      subtitle: 'Record and monitor patient vital signs.',
      action: 'Record Vital Signs',
      message: 'Vital sign records will be available here.',
    },
    dashboard: {
      subtitle: 'Your nursing overview — {today}',
      toast: {
        vitalSigns: 'Vital signs module will be available here soon',
      },
      actions: {
        recordVitalSigns: 'Record Vital Signs',
      },
      empty: {
        title: 'Nursing dashboard is being prepared',
        message: 'Patient lists, vital signs and ward tasks will appear here once your module is connected.',
      },
      cards: {
        patientsInCare: 'Patients in Care',
        pendingTasks: 'Pending Tasks',
        vitalChecksToday: 'Vital Checks Today',
        bedOccupancy: 'Bed Occupancy',
      },
    },
  },
}
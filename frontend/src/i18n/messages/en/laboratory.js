export default {
  laboratory: {
    common: {
      export: 'Export',
      cancel: 'Cancel',
      clearFilters: 'Clear Filters',
      allStatuses: 'All Status',
      allDepartments: 'All Departments',
      allCategories: 'All Categories',
      adjustFilters: 'Try adjusting your search or filters.',
      newRequest: 'New Request',
    },
    table: {
      patient: 'Patient',
      test: 'Test',
      department: 'Department',
      requested: 'Requested',
      status: 'Status',
      priority: 'Priority',
      actions: 'Actions',
      doctor: 'Doctor',
      result: 'Result',
      updated: 'Updated',
    },
    statuses: {
      pending: 'Pending',
      inProgress: 'In progress',
      completed: 'Completed',
      reviewed: 'Reviewed',
      attention: 'Attention',
    },
    priorities: {
      critical: 'Critical',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    dashboard: {
      subtitle: 'Clinical analytics and workload overview — {today}',
      toast: {
        export: 'Lab workload export is being prepared…',
        newRequest: 'New lab request form is opening…',
      },
      cards: {
        newRequests: 'New requests',
        completedTests: 'Completed tests',
        pendingReview: 'Pending review',
        criticalAlerts: 'Critical alerts',
        newRequestsChange: '12% this week',
        completedTestsChange: '9% this week',
        pendingReviewChange: '4% this week',
        criticalAlertsChange: '2% this week',
      },
      sections: {
        sampleProcessing: 'Sample processing',
        currentWorkload: 'Current workload',
        urgentRequests: 'Urgent requests',
        priorityQueue: 'Priority queue',
        turnaroundTime: 'Turnaround time',
        averageByDay: 'Average by day',
        dailyChecklist: 'Daily checklist',
        labOperations: 'Lab operations',
      },
      processing: {
        samplesCount: '{count} samples',
      },
      days: {
        mon: 'Mon',
        tue: 'Tue',
        wed: 'Wed',
        thu: 'Thu',
        fri: 'Fri',
        sat: 'Sat',
        sun: 'Sun',
      },
    },
    requests: {
      page: {
        title: 'Sample Requests',
        subtitle: 'Track and process laboratory test requests.',
      },
      toolbar: {
        searchPlaceholder: 'Search patient or test…',
        searchLabel: 'Search requests',
        filterStatusAria: 'Filter by status',
        filterDepartmentAria: 'Filter by department',
      },
      row: {
        viewRequest: 'View request',
        markCompleted: 'Mark completed',
        processRequest: 'Process request',
      },
      empty: {
        noRequests: 'No requests found',
      },
      pagination: {
        showing: 'Showing {start}–{end} of {total} requests',
      },
      modal: {
        newTitle: 'New Lab Request',
        patientName: 'Patient name',
        patientPlaceholder: 'e.g. Sarah James',
        testPlaceholder: 'e.g. Complete blood count',
        addRequest: 'Add Request',
      },
      errors: {
        patientRequired: 'Patient name is required',
        testRequired: 'Test name is required',
      },
      toast: {
        added: 'Lab request added successfully',
        inProgress: 'Request #{id} is now in progress',
        completed: 'Request #{id} completed',
        export: 'Request export is being prepared…',
      },
      view: {
        title: 'Request #{id}',
      },
    },
    results: {
      page: {
        title: 'Result Review',
        subtitle: 'Review and validate laboratory test results.',
      },
      toolbar: {
        searchPlaceholder: 'Search patient, test or doctor…',
        searchLabel: 'Search results',
        filterStatusAria: 'Filter by status',
      },
      row: {
        viewResult: 'View result',
        editResult: 'Edit result',
      },
      empty: {
        noResults: 'No results found',
      },
      pagination: {
        showing: 'Showing {start}–{end} of {total} results',
      },
      modal: {
        editTitle: 'Edit Result',
        addTitle: 'Add Result',
        patientPlaceholder: 'e.g. Sarah James',
        testPlaceholder: 'e.g. CBC',
        doctorPlaceholder: 'e.g. Dr. Parker',
        resultPlaceholder: 'e.g. Normal profile',
        saveChanges: 'Save Changes',
        addResult: 'Add Result',
      },
      errors: {
        patientRequired: 'Patient name is required',
        testRequired: 'Test name is required',
      },
      toast: {
        updated: 'Result updated successfully',
        added: 'Result added successfully',
        export: 'Result export is being prepared…',
      },
      view: {
        title: 'Result #{id}',
      },
      cards: {
        needsAttention: 'Needs Attention',
        totalResults: 'Total Results',
      },
    },
    tests: {
      page: {
        title: 'Available Diagnostics',
        subtitle: 'Test catalog and pricing for the laboratory.',
      },
      toolbar: {
        searchPlaceholder: 'Search tests…',
        searchLabel: 'Search tests',
        filterCategoryAria: 'Filter by category',
      },
      actions: {
        manageTests: 'Manage Tests',
      },
      row: {
        editTest: 'Edit test',
        deleteTest: 'Delete test',
      },
      empty: {
        noTests: 'No tests found',
      },
      modal: {
        editTitle: 'Edit Test',
        addTitle: 'Add Test',
        name: 'Test name',
        namePlaceholder: 'e.g. Complete Blood Count',
        category: 'Category',
        description: 'Description',
        descriptionPlaceholder: 'What this test measures',
        turnaround: 'Turnaround',
        turnaroundPlaceholder: 'e.g. 2 hours',
        price: 'Price',
        pricePlaceholder: 'e.g. $35',
        saveChanges: 'Save Changes',
        addTest: 'Add Test',
      },
      errors: {
        nameRequired: 'Test name is required',
      },
      toast: {
        updated: 'Test updated successfully',
        added: 'Test added successfully',
        deleted: 'Test {name} deleted',
        manage: 'Test management options are opening…',
      },
      deleteDialog: {
        title: 'Delete test?',
        message: 'This will permanently remove {name} from the catalog. This action cannot be undone.',
        thisTest: 'this test',
        confirmText: 'Delete',
      },
    },
  },
}
export default {
  laboratory: {
    common: {
      export: 'នាំចេញ',
      cancel: 'បោះបង់',
      clearFilters: 'សម្អាតតម្រង',
      allStatuses: 'គ្រប់ស្ថានភាព',
      allDepartments: 'គ្រប់នាយកដ្ឋាន',
      allCategories: 'គ្រប់ប្រភេទ',
      adjustFilters: 'សូមព្យាយាមកែតម្រូវការស្វែងរក ឬតម្រងរបស់អ្នក។',
      newRequest: 'សំណើថ្មី',
    },
    table: {
      patient: 'អ្នកជំងឺ',
      test: 'ការធ្វើតេស្ត',
      department: 'នាយកដ្ឋាន',
      requested: 'បានស្នើសុំ',
      status: 'ស្ថានភាព',
      priority: 'អាទិភាព',
      actions: 'សកម្មភាព',
      doctor: 'គ្រូពេទ្យ',
      result: 'លទ្ធផល',
      updated: 'បានធ្វើបច្ចុប្បន្នភាព',
    },
    statuses: {
      pending: 'កំពុងរង់ចាំ',
      inProgress: 'កំពុងដំណើរការ',
      completed: 'បានបញ្ចប់',
      reviewed: 'បានពិនិត្យ',
      attention: 'ត្រូវការយកចិត្តទុកដាក់',
    },
    priorities: {
      critical: 'បន្ទាន់ខ្លាំង',
      high: 'ខ្ពស់',
      medium: 'មធ្យម',
      low: 'ទាប',
    },
    dashboard: {
      subtitle: 'ទិដ្ឋភាពគ្លីនិក និងបន្ទុកការងារ — {today}',
      toast: {
        export: 'ការនាំចេញបន្ទុកការងារមន្ទីរពិសោធន៍កំពុងត្រូវបានរៀបចំ…',
        newRequest: 'ទម្រង់សំណើមន្ទីរពិសោធន៍ថ្មីកំពុងបើក…',
      },
      cards: {
        newRequests: 'សំណើថ្មី',
        completedTests: 'ការធ្វើតេស្តបានបញ្ចប់',
        pendingReview: 'កំពុងរង់ចាំពិនិត្យ',
        criticalAlerts: 'ការជូនដំណឹងសំខាន់ៗ',
        newRequestsChange: '12% ក្នុងសប្តាហ៍នេះ',
        completedTestsChange: '9% ក្នុងសប្តាហ៍នេះ',
        pendingReviewChange: '4% ក្នុងសប្តាហ៍នេះ',
        criticalAlertsChange: '2% ក្នុងសប្តាហ៍នេះ',
      },
      sections: {
        sampleProcessing: 'ដំណើរការគំរូ',
        currentWorkload: 'បន្ទុកការងារបច្ចុប្បន្ន',
        urgentRequests: 'សំណើបន្ទាន់',
        priorityQueue: 'ជួរអាទិភាព',
        turnaroundTime: 'រយៈពេលបញ្ចប់ការធ្វើតេស្ត',
        averageByDay: 'មធ្យមតាមថ្ងៃ',
        dailyChecklist: 'បញ្ជីត្រួតពិនិត្យប្រចាំថ្ងៃ',
        labOperations: 'ប្រតិបត្តិការមន្ទីរពិសោធន៍',
      },
      processing: {
        samplesCount: 'គំរូចំនួន {count}',
      },
      days: {
        mon: 'ចន្ទ',
        tue: 'អង្គារ',
        wed: 'ពុធ',
        thu: 'ព្រហស្បតិ៍',
        fri: 'សុក្រ',
        sat: 'សៅរ៍',
        sun: 'អាទិត្យ',
      },
    },
    requests: {
      page: {
        title: 'សំណើគំរូ',
        subtitle: 'តាមដាន និងដំណើរការសំណើធ្វើតេស្តមន្ទីរពិសោធន៍។',
      },
      toolbar: {
        searchPlaceholder: 'ស្វែងរកអ្នកជំងឺ ឬការធ្វើតេស្ត…',
        searchLabel: 'ស្វែងរកសំណើ',
        filterStatusAria: 'តម្រងតាមស្ថានភាព',
        filterDepartmentAria: 'តម្រងតាមនាយកដ្ឋាន',
      },
      row: {
        viewRequest: 'មើលសំណើ',
        markCompleted: 'សម្គាល់ថាបានបញ្ចប់',
        processRequest: 'ដំណើរការសំណើ',
      },
      empty: {
        noRequests: 'រកមិនឃើញសំណើ',
      },
      pagination: {
        showing: 'បង្ហាញ {start}–{end} នៃ {total} សំណើ',
      },
      modal: {
        newTitle: 'សំណើមន្ទីរពិសោធន៍ថ្មី',
        patientName: 'ឈ្មោះអ្នកជំងឺ',
        patientPlaceholder: 'ឧ. សារ៉ា ជេមស៍',
        testPlaceholder: 'ឧ. ការរាប់កោសិកាឈាមពេញលេញ',
        addRequest: 'បន្ថែមសំណើ',
      },
      errors: {
        patientRequired: 'ត្រូវការឈ្មោះអ្នកជំងឺ',
        testRequired: 'ត្រូវការឈ្មោះការធ្វើតេស្ត',
      },
      toast: {
        added: 'បានបន្ថែមសំណើមន្ទីរពិសោធន៍ដោយជោគជ័យ',
        inProgress: 'សំណើ #{id} ឥឡូវកំពុងដំណើរការ',
        completed: 'សំណើ #{id} បានបញ្ចប់',
        export: 'ការនាំចេញសំណើកំពុងត្រូវបានរៀបចំ…',
      },
      view: {
        title: 'សំណើ #{id}',
      },
    },
    results: {
      page: {
        title: 'ការពិនិត្យលទ្ធផល',
        subtitle: 'ពិនិត្យ និងផ្ទៀងផ្ទាត់លទ្ធផលតេស្តមន្ទីរពិសោធន៍។',
      },
      toolbar: {
        searchPlaceholder: 'ស្វែងរកអ្នកជំងឺ ការធ្វើតេស្ត ឬគ្រូពេទ្យ…',
        searchLabel: 'ស្វែងរកលទ្ធផល',
        filterStatusAria: 'តម្រងតាមស្ថានភាព',
      },
      row: {
        viewResult: 'មើលលទ្ធផល',
        editResult: 'កែសម្រួលលទ្ធផល',
      },
      empty: {
        noResults: 'រកមិនឃើញលទ្ធផល',
      },
      pagination: {
        showing: 'បង្ហាញ {start}–{end} នៃ {total} លទ្ធផល',
      },
      modal: {
        editTitle: 'កែសម្រួលលទ្ធផល',
        addTitle: 'បន្ថែមលទ្ធផល',
        patientPlaceholder: 'ឧ. សារ៉ា ជេមស៍',
        testPlaceholder: 'ឧ. CBC',
        doctorPlaceholder: 'ឧ. បណ្ឌិត ផាកឃឺរ',
        resultPlaceholder: 'ឧ. ប្រូហ្វាលធម្មតា',
        saveChanges: 'រក្សាទុកការផ្លាស់ប្តូរ',
        addResult: 'បន្ថែមលទ្ធផល',
      },
      errors: {
        patientRequired: 'ត្រូវការឈ្មោះអ្នកជំងឺ',
        testRequired: 'ត្រូវការឈ្មោះការធ្វើតេស្ត',
      },
      toast: {
        updated: 'បានធ្វើបច្ចុប្បន្នភាពលទ្ធផលដោយជោគជ័យ',
        added: 'បានបន្ថែមលទ្ធផលដោយជោគជ័យ',
        export: 'ការនាំចេញលទ្ធផលកំពុងត្រូវបានរៀបចំ…',
      },
      view: {
        title: 'លទ្ធផល #{id}',
      },
      cards: {
        needsAttention: 'ត្រូវការយកចិត្តទុកដាក់',
        totalResults: 'លទ្ធផលសរុប',
      },
    },
    tests: {
      page: {
        title: 'ការធ្វើតេស្តដែលមាន',
        subtitle: 'បញ្ជីតេស្ត និងតម្លៃសម្រាប់មន្ទីរពិសោធន៍។',
      },
      toolbar: {
        searchPlaceholder: 'ស្វែងរកការធ្វើតេស្ត…',
        searchLabel: 'ស្វែងរកការធ្វើតេស្ត',
        filterCategoryAria: 'តម្រងតាមប្រភេទ',
      },
      actions: {
        manageTests: 'គ្រប់គ្រងការធ្វើតេស្ត',
      },
      row: {
        editTest: 'កែសម្រួលការធ្វើតេស្ត',
        deleteTest: 'លុបការធ្វើតេស្ត',
      },
      empty: {
        noTests: 'រកមិនឃើញការធ្វើតេស្ត',
      },
      modal: {
        editTitle: 'កែសម្រួលការធ្វើតេស្ត',
        addTitle: 'បន្ថែមការធ្វើតេស្ត',
        name: 'ឈ្មោះការធ្វើតេស្ត',
        namePlaceholder: 'ឧ. ការរាប់កោសិកាឈាមពេញលេញ',
        category: 'ប្រភេទ',
        description: 'ការពិពណ៌នា',
        descriptionPlaceholder: 'តើការធ្វើតេស្តនេះវាស់អ្វីខ្លះ',
        turnaround: 'រយៈពេលបញ្ចប់',
        turnaroundPlaceholder: 'ឧ. 2 ម៉ោង',
        price: 'តម្លៃ',
        pricePlaceholder: 'ឧ. $35',
        saveChanges: 'រក្សាទុកការផ្លាស់ប្តូរ',
        addTest: 'បន្ថែមការធ្វើតេស្ត',
      },
      errors: {
        nameRequired: 'ត្រូវការឈ្មោះការធ្វើតេស្ត',
      },
      toast: {
        updated: 'បានធ្វើបច្ចុប្បន្នភាពការធ្វើតេស្តដោយជោគជ័យ',
        added: 'បានបន្ថែមការធ្វើតេស្តដោយជោគជ័យ',
        deleted: 'បានលុបការធ្វើតេស្ត {name}',
        manage: 'ជម្រើសគ្រប់គ្រងការធ្វើតេស្តកំពុងបើក…',
      },
      deleteDialog: {
        title: 'លុបការធ្វើតេស្តនេះ?',
        message: 'វានឹងដកចេញ {name} ជាអចិន្ត្រៃយ៍ពីបញ្ជី។ សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។',
        thisTest: 'ការធ្វើតេស្តនេះ',
        confirmText: 'លុប',
      },
    },
  },
}
<?php

use App\Http\Controllers\Api\Admin\AuditLogController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\HospitalSettingController;
use App\Http\Controllers\Api\Admin\PermissionController;
use App\Http\Controllers\Api\Admin\RoleController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\Appointment\AppointmentController;
use App\Http\Controllers\Api\Appointment\AppointmentScheduleController;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\LoginController;
use App\Http\Controllers\Api\Auth\LogoutController;
use App\Http\Controllers\Api\Auth\RegisterController;
use App\Http\Controllers\Api\Billing\BillingReportController;
use App\Http\Controllers\Api\Billing\InvoiceController;
use App\Http\Controllers\Api\Billing\PaymentController;
use App\Http\Controllers\Api\Department\DepartmentController;
use App\Http\Controllers\Api\Doctor\DoctorController;
use App\Http\Controllers\Api\Doctor\DoctorDashboardController;
use App\Http\Controllers\Api\Doctor\DoctorScheduleController;
use App\Http\Controllers\Api\Laboratory\LabRequestController;
use App\Http\Controllers\Api\Laboratory\LabResultController;
use App\Http\Controllers\Api\Laboratory\LabTestController;
use App\Http\Controllers\Api\Medical\DiagnosisController;
use App\Http\Controllers\Api\Medical\MedicalRecordController;
use App\Http\Controllers\Api\Medical\PrescriptionController;
use App\Http\Controllers\Api\Medical\VitalSignController;
use App\Http\Controllers\Api\Notification\NotificationController;
use App\Http\Controllers\Api\Patient\PatientController;
use App\Http\Controllers\Api\Patient\PatientHistoryController;
use App\Http\Controllers\Api\Patient\PatientProfileController;
use App\Http\Controllers\Api\Pharmacy\CategoryController;
use App\Http\Controllers\Api\Pharmacy\MedicineController;
use App\Http\Controllers\Api\Pharmacy\PharmacyDashboardController;
use App\Http\Controllers\Api\Pharmacy\PharmacyPaymentController;
use App\Http\Controllers\Api\Pharmacy\PharmacySaleController;
use App\Http\Controllers\Api\Pharmacy\StockController;
use App\Http\Controllers\Api\Pharmacy\SupplierController;
use App\Http\Controllers\Api\Public\HomeController as PublicHomeController;
use App\Http\Controllers\Api\Public\DepartmentController as PublicDepartmentController;
use App\Http\Controllers\Api\Public\DoctorController as PublicDoctorController;
use App\Http\Controllers\Api\Queue\QueueController;
use App\Http\Controllers\Api\Queue\QueueDisplayController;
use App\Http\Controllers\Api\Queue\QueueSettingController;
use App\Http\Controllers\Api\Report\PatientReportController;
use App\Http\Controllers\Api\Report\ReportController;
use App\Http\Controllers\Api\Report\RevenueReportController;
use App\Http\Controllers\Api\Report\SalesReportController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API routes (no authentication)
|--------------------------------------------------------------------------
*/

Route::prefix('public')->group(function () {
    Route::get('/home', [PublicHomeController::class, 'index']);
    Route::get('/departments', [PublicDepartmentController::class, 'index']);
    Route::get('/departments/{department}', [PublicDepartmentController::class, 'show']);
    Route::get('/doctors', [PublicDoctorController::class, 'index']);
    Route::get('/doctors/{doctor}', [PublicDoctorController::class, 'show']);
    Route::get('/queue-display', [QueueDisplayController::class, 'display']);
});

/*
|--------------------------------------------------------------------------
| Authentication routes
|--------------------------------------------------------------------------
*/

Route::post('/login', [LoginController::class, 'login'])->middleware('throttle:10,1');
Route::post('/register', [RegisterController::class, 'register']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

/*
|--------------------------------------------------------------------------
| Authenticated routes
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/logout', [LogoutController::class, 'logout']);

    /*
    | Appointments
    */
    Route::get('/appointments/available-slots', [AppointmentScheduleController::class, 'availableSlots']);
    Route::get('/appointments/doctor-schedules', [AppointmentScheduleController::class, 'doctorSchedules']);
    Route::get('/appointments/doctors-by-department', [AppointmentScheduleController::class, 'doctorsByDepartment']);
    Route::post('/appointments', [AppointmentController::class, 'store']);
    Route::get('/appointments', [AppointmentController::class, 'index']);
    Route::get('/appointments/{appointment}', [AppointmentController::class, 'show']);
    Route::put('/appointments/{appointment}', [AppointmentController::class, 'update']);
    Route::post('/appointments/{appointment}/cancel', [AppointmentController::class, 'cancel']);
    Route::delete('/appointments/{appointment}', [AppointmentController::class, 'destroy']);

    /*
    | Queue
    */
    Route::get('/queue', [QueueController::class, 'index']);
    Route::post('/queue', [QueueController::class, 'store']);
    Route::get('/queue/next', [QueueController::class, 'next']);
    Route::put('/queue/{queue}/status', [QueueController::class, 'updateStatus']);

    /*
    | Medical records, diagnoses, prescriptions, vital signs
    */
    Route::get('/medical-records', [MedicalRecordController::class, 'index']);
    Route::post('/medical-records', [MedicalRecordController::class, 'store']);
    Route::get('/medical-records/{record}', [MedicalRecordController::class, 'show']);
    Route::put('/medical-records/{record}', [MedicalRecordController::class, 'update']);
    Route::delete('/medical-records/{record}', [MedicalRecordController::class, 'destroy']);

    Route::get('/diagnoses', [DiagnosisController::class, 'index']);
    Route::post('/diagnoses', [DiagnosisController::class, 'store']);
    Route::put('/diagnoses/{diagnosis}', [DiagnosisController::class, 'update']);
    Route::delete('/diagnoses/{diagnosis}', [DiagnosisController::class, 'destroy']);

    Route::get('/prescriptions', [PrescriptionController::class, 'index']);
    Route::post('/prescriptions', [PrescriptionController::class, 'store']);
    Route::get('/prescriptions/{prescription}', [PrescriptionController::class, 'show']);
    Route::put('/prescriptions/{prescription}', [PrescriptionController::class, 'update']);
    Route::delete('/prescriptions/{prescription}', [PrescriptionController::class, 'destroy']);

    Route::get('/vital-signs', [VitalSignController::class, 'index']);
    Route::post('/vital-signs', [VitalSignController::class, 'store']);
    Route::put('/vital-signs/{vital}', [VitalSignController::class, 'update']);
    Route::delete('/vital-signs/{vital}', [VitalSignController::class, 'destroy']);

    /*
    | Notifications
    */
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{notification}/read', [NotificationController::class, 'markRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy']);

    /*
    | Patient portal (authenticated patient only)
    */
    Route::middleware('role:patient')->prefix('patient')->group(function () {
        Route::get('/profile', [PatientProfileController::class, 'show']);
        Route::put('/profile', [PatientProfileController::class, 'update']);
        Route::get('/appointments', [PatientHistoryController::class, 'appointments']);
        Route::get('/history', [PatientHistoryController::class, 'medicalHistory']);
        Route::get('/prescriptions', [PatientHistoryController::class, 'prescriptions']);
        Route::get('/lab-results', [PatientHistoryController::class, 'labResults']);
        Route::get('/billing', [PatientHistoryController::class, 'billing']);
        Route::get('/queue', [PatientHistoryController::class, 'queue']);
    });

    /*
    | Doctor portal
    */
    Route::middleware('role:doctor')->prefix('doctor')->group(function () {
        Route::get('/dashboard', [DoctorDashboardController::class, 'index']);
        Route::get('/schedules', [DoctorScheduleController::class, 'index']);
        Route::post('/schedules', [DoctorScheduleController::class, 'store']);
        Route::put('/schedules/{schedule}', [DoctorScheduleController::class, 'update']);
        Route::delete('/schedules/{schedule}', [DoctorScheduleController::class, 'destroy']);
        Route::get('/patients', [PatientController::class, 'index']);
    });

    /*
    | Nurse portal
    */
    Route::middleware('role:nurse,admin')->prefix('nurse')->group(function () {
        Route::get('/patients', [PatientController::class, 'index']);
        Route::get('/patients/{patient}', [PatientController::class, 'show']);
        Route::get('/vital-signs', [VitalSignController::class, 'index']);
        Route::post('/vital-signs', [VitalSignController::class, 'store']);
        Route::put('/vital-signs/{vital}', [VitalSignController::class, 'update']);
        Route::delete('/vital-signs/{vital}', [VitalSignController::class, 'destroy']);
        Route::get('/medical-records', [MedicalRecordController::class, 'index']);
        Route::get('/medical-records/{record}', [MedicalRecordController::class, 'show']);
    });

    /*
    | Receptionist portal
    */
    Route::middleware('role:receptionist,admin')->prefix('receptionist')->group(function () {
        Route::get('/patients', [PatientController::class, 'index']);
        Route::post('/patients', [PatientController::class, 'store']);
        Route::get('/patients/{patient}', [PatientController::class, 'show']);
        Route::put('/patients/{patient}', [PatientController::class, 'update']);
        Route::get('/appointments', [AppointmentController::class, 'index']);
        Route::post('/appointments', [AppointmentController::class, 'store']);
        Route::get('/appointments/{appointment}', [AppointmentController::class, 'show']);
        Route::put('/appointments/{appointment}', [AppointmentController::class, 'update']);
        Route::post('/appointments/{appointment}/cancel', [AppointmentController::class, 'cancel']);
        Route::get('/queue', [QueueController::class, 'index']);
        Route::post('/queue', [QueueController::class, 'store']);
        Route::put('/queue/{queue}/status', [QueueController::class, 'updateStatus']);
        Route::get('/queue/next', [QueueController::class, 'next']);
    });

    /*
    | Pharmacy
    */
    Route::middleware('role:pharmacy,admin')->prefix('pharmacy')->group(function () {
        Route::get('/dashboard', [PharmacyDashboardController::class, 'index']);
        Route::get('/medicines', [MedicineController::class, 'index']);
        Route::post('/medicines', [MedicineController::class, 'store']);
        Route::get('/medicines/{medicine}', [MedicineController::class, 'show']);
        Route::put('/medicines/{medicine}', [MedicineController::class, 'update']);
        Route::delete('/medicines/{medicine}', [MedicineController::class, 'destroy']);
        Route::get('/categories', [CategoryController::class, 'index']);
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{category}', [CategoryController::class, 'update']);
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);
        Route::get('/suppliers', [SupplierController::class, 'index']);
        Route::post('/suppliers', [SupplierController::class, 'store']);
        Route::put('/suppliers/{supplier}', [SupplierController::class, 'update']);
        Route::delete('/suppliers/{supplier}', [SupplierController::class, 'destroy']);
        Route::get('/stock', [StockController::class, 'index']);
        Route::post('/stock', [StockController::class, 'store']);
        Route::get('/sales', [PharmacySaleController::class, 'index']);
        Route::post('/sales', [PharmacySaleController::class, 'store']);
        Route::get('/sales/{sale}', [PharmacySaleController::class, 'show']);
        Route::get('/payments', [PharmacyPaymentController::class, 'index']);
    });

    /*
    | Laboratory
    */
    Route::middleware('role:lab-technician,admin')->prefix('laboratory')->group(function () {
        Route::get('/patients', [PatientController::class, 'index']);
        Route::get('/tests', [LabTestController::class, 'index']);
        Route::post('/tests', [LabTestController::class, 'store']);
        Route::put('/tests/{test}', [LabTestController::class, 'update']);
        Route::delete('/tests/{test}', [LabTestController::class, 'destroy']);
        Route::get('/requests', [LabRequestController::class, 'index']);
        Route::post('/requests', [LabRequestController::class, 'store']);
        Route::get('/requests/{labRequest}', [LabRequestController::class, 'show']);
        Route::put('/requests/{labRequest}', [LabRequestController::class, 'update']);
        Route::delete('/requests/{labRequest}', [LabRequestController::class, 'destroy']);
        Route::get('/results', [LabResultController::class, 'index']);
        Route::post('/requests/{labRequest}/results', [LabResultController::class, 'submit']);
        Route::get('/results/{result}', [LabResultController::class, 'show']);
        Route::put('/results/{result}', [LabResultController::class, 'update']);
        Route::delete('/results/{result}', [LabResultController::class, 'destroy']);
    });

    /*
    | Billing
    */
    Route::middleware('role:billing,admin')->prefix('billing')->group(function () {
        Route::get('/invoices', [InvoiceController::class, 'index']);
        Route::post('/invoices', [InvoiceController::class, 'store']);
        Route::get('/invoices/{invoice}', [InvoiceController::class, 'show']);
        Route::put('/invoices/{invoice}', [InvoiceController::class, 'update']);
        Route::delete('/invoices/{invoice}', [InvoiceController::class, 'destroy']);
        Route::get('/payments', [PaymentController::class, 'index']);
        Route::post('/invoices/{invoice}/pay', [PaymentController::class, 'pay']);
        Route::get('/reports/revenue', [BillingReportController::class, 'revenue']);
    });

    /*
    | Reports
    */
    Route::middleware('role:admin')->prefix('reports')->group(function () {
        Route::get('/summary', [ReportController::class, 'summary']);
        Route::get('/patients', [PatientReportController::class, 'index']);
        Route::get('/revenue', [RevenueReportController::class, 'index']);
        Route::get('/sales', [SalesReportController::class, 'index']);
    });

    /*
    | Normal Admin: general management (Super Admin can also access)
    */
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::get('/users/{user}', [UserController::class, 'show']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
        Route::get('/departments', [DepartmentController::class, 'index']);
        Route::post('/departments', [DepartmentController::class, 'store']);
        Route::get('/departments/{department}', [DepartmentController::class, 'show']);
        Route::put('/departments/{department}', [DepartmentController::class, 'update']);
        Route::delete('/departments/{department}', [DepartmentController::class, 'destroy']);
        Route::get('/doctors', [DoctorController::class, 'index']);
        Route::post('/doctors', [DoctorController::class, 'store']);
        Route::get('/doctors/{doctor}', [DoctorController::class, 'show']);
        Route::put('/doctors/{doctor}', [DoctorController::class, 'update']);
        Route::delete('/doctors/{doctor}', [DoctorController::class, 'destroy']);
        Route::get('/patients', [PatientController::class, 'index']);
        Route::post('/patients', [PatientController::class, 'store']);
        Route::get('/patients/{patient}', [PatientController::class, 'show']);
        Route::put('/patients/{patient}', [PatientController::class, 'update']);
        Route::delete('/patients/{patient}', [PatientController::class, 'destroy']);
        Route::get('/settings', [HospitalSettingController::class, 'index']);
        Route::put('/settings', [HospitalSettingController::class, 'update']);
        Route::get('/roles', [RoleController::class, 'index']);
        Route::post('/roles', [RoleController::class, 'store']);
        Route::get('/roles/{role}', [RoleController::class, 'show']);
        Route::put('/roles/{role}', [RoleController::class, 'update']);
        Route::delete('/roles/{role}', [RoleController::class, 'destroy']);
        Route::get('/permissions', [PermissionController::class, 'index']);
        Route::post('/permissions', [PermissionController::class, 'store']);
        Route::put('/permissions/{permission}', [PermissionController::class, 'update']);
        Route::delete('/permissions/{permission}', [PermissionController::class, 'destroy']);
        Route::get('/queue-settings', [QueueSettingController::class, 'index']);
        Route::put('/queue-settings', [QueueSettingController::class, 'update']);
    });

    /*
    | Super Admin only
    */
    Route::middleware('role:super-admin')->prefix('super-admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::get('/users/{user}', [UserController::class, 'show']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
        Route::get('/audit-logs', [AuditLogController::class, 'index']);
        Route::get('/roles', [RoleController::class, 'index']);
        Route::post('/roles', [RoleController::class, 'store']);
        Route::get('/roles/{role}', [RoleController::class, 'show']);
        Route::put('/roles/{role}', [RoleController::class, 'update']);
        Route::delete('/roles/{role}', [RoleController::class, 'destroy']);
        Route::get('/permissions', [PermissionController::class, 'index']);
        Route::post('/permissions', [PermissionController::class, 'store']);
        Route::put('/permissions/{permission}', [PermissionController::class, 'update']);
        Route::delete('/permissions/{permission}', [PermissionController::class, 'destroy']);
        Route::get('/settings', [HospitalSettingController::class, 'index']);
        Route::put('/settings', [HospitalSettingController::class, 'update']);
    });
});
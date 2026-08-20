<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Invoice;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\PharmacySale;
use App\Models\Queue;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ReportService
{
    /**
     * Admin dashboard statistics.
     */
    public function adminDashboard(): array
    {
        $today = Carbon::today();

        return [
            'total_patients' => Patient::count(),
            'total_doctors' => Doctor::where('status', 'active')->count(),
            'total_users' => User::count(),
            'today_appointments' => Appointment::whereDate('appointment_date', $today)->count(),
            'pending_appointments' => Appointment::where('status', 'pending')->count(),
            'today_queues' => Queue::whereDate('created_at', $today)->count(),
            'revenue' => Invoice::whereNotIn('status', ['draft', 'cancelled'])->sum('amount_paid'),
            'recent_appointments' => Appointment::with(['patient', 'doctor'])
                ->orderByDesc('id')
                ->limit(6)
                ->get(),
            'recent_patients' => Patient::orderByDesc('id')->limit(6)->get(),
            'appointments_by_status' => Appointment::select('status', DB::raw('count(*) as total'))
                ->groupBy('status')
                ->pluck('total', 'status'),
            'appointments_last_7_days' => Appointment::whereBetween('appointment_date', [
                $today->copy()->subDays(6),
                $today,
            ])
                ->selectRaw('DATE(appointment_date) as date, count(*) as total')
                ->groupBy('date')
                ->orderBy('date')
                ->get(),
        ];
    }

    /**
     * Doctor dashboard statistics for the authenticated doctor.
     */
    public function doctorDashboard(Doctor $doctor): array
    {
        $today = Carbon::today();

        return [
            'today_appointments' => Appointment::where('doctor_id', $doctor->id)
                ->whereDate('appointment_date', $today)
                ->count(),
            'pending_appointments' => Appointment::where('doctor_id', $doctor->id)
                ->where('status', 'pending')
                ->count(),
            'completed_appointments' => Appointment::where('doctor_id', $doctor->id)
                ->where('status', 'completed')
                ->count(),
            'total_patients' => Appointment::where('doctor_id', $doctor->id)
                ->distinct('patient_id')
                ->count('patient_id'),
            'upcoming_appointments' => Appointment::with(['patient'])
                ->where('doctor_id', $doctor->id)
                ->whereDate('appointment_date', '>=', $today)
                ->whereIn('status', ['pending', 'confirmed'])
                ->orderBy('appointment_date')
                ->orderBy('appointment_time')
                ->limit(6)
                ->get(),
            'appointments_by_status' => Appointment::where('doctor_id', $doctor->id)
                ->select('status', DB::raw('count(*) as total'))
                ->groupBy('status')
                ->pluck('total', 'status'),
        ];
    }

    /**
     * Pharmacy dashboard statistics.
     */
    public function pharmacyDashboard(): array
    {
        $today = Carbon::today();

        return [
            'total_medicines' => Medicine::where('status', 'active')->count(),
            'low_stock_items' => Medicine::where('status', 'active')
                ->whereColumn('stock_quantity', '<=', 'reorder_level')
                ->count(),
            'today_sales' => PharmacySale::whereDate('created_at', $today)->count(),
            'today_revenue' => PharmacySale::whereDate('created_at', $today)->sum('total'),
            'total_revenue' => PharmacySale::sum('total'),
            'stock_value' => DB::table('medicines')
                ->where('status', 'active')
                ->sum(DB::raw('stock_quantity * price')),
            'low_stock_medicines' => Medicine::with('category')
                ->where('status', 'active')
                ->whereColumn('stock_quantity', '<=', 'reorder_level')
                ->orderBy('stock_quantity')
                ->limit(8)
                ->get(),
            'recent_sales' => PharmacySale::with(['items', 'cashier'])
                ->orderByDesc('id')
                ->limit(6)
                ->get(),
            'sales_last_7_days' => PharmacySale::whereBetween('created_at', [
                $today->copy()->subDays(6)->startOfDay(),
                $today->copy()->endOfDay(),
            ])
                ->selectRaw('DATE(created_at) as date, sum(total) as total, count(*) as count')
                ->groupBy('date')
                ->orderBy('date')
                ->get(),
        ];
    }

    /**
     * Revenue report between two dates.
     */
    public function revenueReport(?string $from = null, ?string $to = null): array
    {
        $from = $from ? Carbon::parse($from) : Carbon::today()->subDays(30);
        $to = $to ? Carbon::parse($to) : Carbon::today();

        $invoices = Invoice::with('patient')
            ->whereBetween('invoice_date', [$from, $to])
            ->whereNotIn('status', ['draft', 'cancelled'])
            ->orderBy('invoice_date')
            ->get();

        $sales = PharmacySale::whereBetween('created_at', [$from->startOfDay(), $to->endOfDay()])
            ->orderBy('created_at')
            ->get();

        return [
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'billing_revenue' => $invoices->sum('amount_paid'),
            'billing_total' => $invoices->sum('total'),
            'pharmacy_revenue' => $sales->sum('total'),
            'total_revenue' => $invoices->sum('amount_paid') + $sales->sum('total'),
            'invoice_count' => $invoices->count(),
            'sale_count' => $sales->count(),
            'invoices' => $invoices,
            'sales' => $sales,
        ];
    }

    /**
     * Patient report between two dates.
     */
    public function patientReport(?string $from = null, ?string $to = null): array
    {
        $from = $from ? Carbon::parse($from) : Carbon::today()->subDays(30);
        $to = $to ? Carbon::parse($to) : Carbon::today();

        return [
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'total_patients' => Patient::count(),
            'new_patients' => Patient::whereBetween('created_at', [$from->startOfDay(), $to->endOfDay()])->count(),
            'active_appointments' => Appointment::whereBetween('appointment_date', [$from, $to])
                ->whereIn('status', ['pending', 'confirmed'])
                ->count(),
            'patients' => Patient::withCount(['appointments', 'medicalRecords'])
                ->orderByDesc('id')
                ->limit(50)
                ->get(),
        ];
    }

    /**
     * Pharmacy sales report between two dates.
     */
    public function salesReport(?string $from = null, ?string $to = null): array
    {
        $from = $from ? Carbon::parse($from) : Carbon::today()->subDays(30);
        $to = $to ? Carbon::parse($to) : Carbon::today();

        return [
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'total_sales' => PharmacySale::whereBetween('created_at', [$from->startOfDay(), $to->endOfDay()])->count(),
            'total_revenue' => PharmacySale::whereBetween('created_at', [$from->startOfDay(), $to->endOfDay()])->sum('total'),
            'sales' => PharmacySale::with(['items.medicine', 'cashier'])
                ->whereBetween('created_at', [$from->startOfDay(), $to->endOfDay()])
                ->orderByDesc('created_at')
                ->get(),
        ];
    }
}
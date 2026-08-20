<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Services\ReportService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DoctorDashboardController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected ReportService $reportService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $doctor = $request->user()->doctor;

        if (! $doctor) {
            return $this->error('No doctor profile found for this account.', 404);
        }

        return $this->success($this->reportService->doctorDashboard($doctor), 'Dashboard retrieved successfully');
    }
}
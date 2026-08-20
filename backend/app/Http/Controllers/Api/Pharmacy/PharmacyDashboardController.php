<?php

namespace App\Http\Controllers\Api\Pharmacy;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;

class PharmacyDashboardController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected ReportService $reportService)
    {
    }

    public function index(): JsonResponse
    {
        return $this->success($this->reportService->pharmacyDashboard(), 'Dashboard retrieved successfully');
    }
}
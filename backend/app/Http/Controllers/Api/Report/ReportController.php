<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected ReportService $reportService)
    {
    }

    public function summary(Request $request): JsonResponse
    {
        return $this->success(
            $this->reportService->adminDashboard(),
            'Report summary retrieved successfully'
        );
    }
}
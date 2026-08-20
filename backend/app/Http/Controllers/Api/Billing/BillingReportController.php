<?php

namespace App\Http\Controllers\Api\Billing;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BillingReportController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected ReportService $reportService)
    {
    }

    public function revenue(Request $request): JsonResponse
    {
        return $this->success(
            $this->reportService->revenueReport($request->from, $request->to),
            'Revenue report retrieved successfully'
        );
    }
}
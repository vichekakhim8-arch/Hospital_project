<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientReportController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected ReportService $reportService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        return $this->success(
            $this->reportService->patientReport($request->from, $request->to),
            'Patient report retrieved successfully'
        );
    }
}
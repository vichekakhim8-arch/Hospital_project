<?php

namespace App\Http\Requests\Laboratory;

use Illuminate\Foundation\Http\FormRequest;

class SubmitLabResultRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'result_data' => ['required', 'array'],
            'result_date' => ['required', 'date'],
            'status' => ['sometimes', 'string', 'in:normal,abnormal,completed'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'attachment' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        return [
            'result_data.required' => 'The test result data is required.',
            'result_data.array' => 'The test result data must be an array.',
            'result_date.required' => 'The result date is required.',
            'result_date.date' => 'The result date must be a valid date.',
            'status.in' => 'The selected status is invalid.',
            'attachment.mimes' => 'The attachment must be a PDF, JPG, JPEG or PNG file.',
            'attachment.max' => 'The attachment must not exceed 10MB.',
        ];
    }
}